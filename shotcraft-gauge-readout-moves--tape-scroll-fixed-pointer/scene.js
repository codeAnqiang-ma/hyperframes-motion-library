(() => {
  var __hf = window.HFNative;
  var React = __hf.React;
  var useCurrentFrame = __hf.getFrame;
  var clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var bezier = (x1, y1, x2, y2) => {
    if (x1 === y1 && x2 === y2)
      return (t) => clamp01(t);
    const ax = 1 - 3 * x2 + 3 * x1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
    const ay = 1 - 3 * y2 + 3 * y1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
    const sx = (u) => ((ax * u + bx) * u + cx) * u;
    const sy = (u) => ((ay * u + by) * u + cy) * u;
    const dx = (u) => (3 * ax * u + 2 * bx) * u + cx;
    const solve = (x) => {
      let u = x;
      for (let i = 0; i < 8; i++) {
        const err = sx(u) - x;
        if (Math.abs(err) < 1e-7)
          return u;
        const d = dx(u);
        if (Math.abs(d) < 1e-6)
          break;
        u -= err / d;
      }
      let lo = 0, hi = 1;
      u = x;
      for (let i = 0; i < 40; i++) {
        const v = sx(u);
        if (Math.abs(v - x) < 1e-7)
          break;
        if (v < x)
          lo = u;
        else
          hi = u;
        u = (lo + hi) / 2;
      }
      return u;
    };
    return (t) => t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t));
  };
  var EASE = {
    snappy: bezier(0.16, 1, 0.3, 1),
    // 强 ease-out（≈ expo-out）：入场、急推落定
    out: bezier(0.22, 1, 0.36, 1),
    // 柔一点的 ease-out（≈ quint-out）：次要元素入场、跟随
    smooth: bezier(0.65, 0, 0.35, 1),
    // 对称 in-out：换位、相机平移
    swift: bezier(0.4, 0, 0.2, 1),
    // 不对称 in-out（起步稍快、落点很软）：通用位移
    exit: bezier(0.7, 0, 0.84, 0),
    // 强 ease-in（≈ quart-in）：出场、甩出画外
    anticip: bezier(0.5, -0.32, 0.25, 1),
    // 先反向回拉 ~5% 再冲出：大动作前的预备
    overshoot: bezier(0.34, 1.45, 0.64, 1),
    // 冲过头 ~8% 再回落：弹出、落座
    linear: (t) => clamp01(t)
  };
  var ramp = (frame, start, dur, ease = EASE.snappy) => ease(clamp01((frame - start) / Math.max(1e-6, dur)));
  var mix = (a, b, t) => a + (b - a) * t;
  var velocity = (f, frame) => f(frame + 0.5) - f(frame - 0.5);
  var FONT = {
    sans: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif',
    mono: '"SF Mono", "JetBrains Mono", Menlo, monospace'
  };
  var tracking = (size, caps = false) => {
    const base = size >= 96 ? -0.04 : size >= 56 ? -0.03 : size >= 28 ? -0.02 : size >= 16 ? -8e-3 : 0.01;
    return `${(base + (caps ? 0.03 : 0)).toFixed(3)}em`;
  };
  var rgb = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var grainCache = /* @__PURE__ */ new Map();
  var grainTile = (variant, tile, freq) => {
    const key = `${variant}|${tile}|${freq}`;
    const hit = grainCache.get(key);
    if (hit)
      return hit;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${variant * 17 + 3}' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1'/><feComponentTransfer><feFuncR type='linear' slope='2.4' intercept='-0.7'/><feFuncG type='linear' slope='2.4' intercept='-0.7'/><feFuncB type='linear' slope='2.4' intercept='-0.7'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`;
    const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
    grainCache.set(key, url);
    return url;
  };
  var Grain = ({ opacity = 0.06, step = 2, scale = 1, freq = 0.85, blend = "overlay", style }) => {
    const frame = useCurrentFrame();
    const k = Math.floor(frame / Math.max(1, step));
    const tile = 256;
    const ox = Math.floor(hash(k * 3 + 1) * tile);
    const oy = Math.floor(hash(k * 7 + 2) * tile);
    return __hf.h("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      opacity,
      mixBlendMode: blend,
      backgroundImage: grainTile(k % 6, tile, freq),
      backgroundSize: `${tile * scale}px ${tile * scale}px`,
      backgroundPosition: `${ox}px ${oy}px`,
      ...style
    } });
  };
  var Vignette = ({ strength = 0.35, inner = 0.5, color = "#0b0c12", cx = 0.5, cy = 0.46, style }) => {
    const c = rgb(color);
    const mid = inner + (1 - inner) * 0.55;
    return __hf.h("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: `radial-gradient(ellipse 72% 72% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) ${inner * 100}%, rgba(${c},${(strength * 0.32).toFixed(3)}) ${(mid * 100).toFixed(1)}%, rgba(${c},${strength.toFixed(3)}) 100%), radial-gradient(ellipse 100% 100% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) 60%, rgba(${c},${(strength * 0.6).toFixed(3)}) 100%)`,
      ...style
    } });
  };
  var SpeedBlur = ({ vx, vy = 0, amount = 0.45, max = 36, children, style }) => {
    const rid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
    const speed = Math.hypot(vx, vy);
    const sd = Math.min(max, speed * amount);
    const fill = { position: "absolute", inset: 0 };
    if (sd < 0.35)
      return __hf.h("div", { style: { ...fill, ...style } }, children);
    const deg = Math.atan2(vy, vx) * 180 / Math.PI;
    const id = `speedblur-${rid}`;
    return __hf.h(
      "div",
      { style: { ...fill, ...style } },
      __hf.h(
        "svg",
        { width: 0, height: 0, style: { position: "absolute" }, "aria-hidden": true },
        __hf.h(
          "filter",
          { id, x: "-50%", y: "-50%", width: "200%", height: "200%", colorInterpolationFilters: "sRGB" },
          __hf.h("feGaussianBlur", { stdDeviation: `${sd.toFixed(2)} 0`, edgeMode: "none" })
        )
      ),
      __hf.h(
        "div",
        { style: { ...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})` } },
        __hf.h("div", { style: { ...fill, transform: `rotate(${-deg}deg)` } }, children)
      )
    );
  };

  var __hf2 = window.HFNative;
  var React2 = __hf2.React;
  var spring = window.HFFrameMath.spring;
  var useCurrentFrame2 = __hf2.getFrame;
  var LOOKS = {
    // 深蓝夜：科技产品、AI、数据——冷静、电光蓝
    midnight: {
      name: "midnight",
      dark: true,
      bg: ["#0d1426", "#090d1a", "#05070e"],
      light: "#3d63ff",
      surface: "#111827",
      surface2: "#172036",
      line: "rgba(160,190,255,0.12)",
      ink: "#f2f5ff",
      ink2: "#a9b4d0",
      ink3: "#5d6883",
      accent: "#5b8cff",
      accent2: "#3ee6d0",
      onAccent: "#050816",
      shadow: "#000208"
    },
    // 极光：发布、品牌、魔法感——紫粉渐变光
    aurora: {
      name: "aurora",
      dark: true,
      bg: ["#140d24", "#0b0816", "#06040c"],
      light: "#8b5cf6",
      surface: "#151024",
      surface2: "#1e1733",
      line: "rgba(200,170,255,0.13)",
      ink: "#f7f2ff",
      ink2: "#b9acd6",
      ink3: "#6a5f86",
      accent: "#a78bfa",
      accent2: "#f472b6",
      onAccent: "#0b0616",
      shadow: "#030108"
    },
    // 余烬：冲击、速度、能量——暖黑 + 橙
    ember: {
      name: "ember",
      dark: true,
      bg: ["#1c100a", "#100906", "#070403"],
      light: "#ff6a2a",
      surface: "#1a120e",
      surface2: "#251913",
      line: "rgba(255,190,150,0.12)",
      ink: "#fff5ee",
      ink2: "#d4b6a4",
      ink3: "#7d6455",
      accent: "#ff6b2c",
      accent2: "#ffc24b",
      onAccent: "#140802",
      shadow: "#050100"
    },
    // 石墨：电影感、克制、高级——近单色暗场，白为强调
    graphite: {
      name: "graphite",
      dark: true,
      bg: ["#17181b", "#0e0f11", "#08080a"],
      light: "#c8ccd6",
      surface: "#16171a",
      surface2: "#1e2024",
      line: "rgba(255,255,255,0.09)",
      ink: "#f4f4f2",
      ink2: "#a3a5ab",
      ink3: "#5c5f66",
      accent: "#ffffff",
      accent2: "#e4c58a",
      onAccent: "#0a0a0b",
      shadow: "#000000"
    },
    // 酸柠：运动、数据冲击、节奏——石墨底 + 荧光黄绿
    lime: {
      name: "lime",
      dark: true,
      bg: ["#141612", "#0c0d0b", "#070806"],
      light: "#b8ff3a",
      surface: "#141611",
      surface2: "#1c1f18",
      line: "rgba(220,255,170,0.11)",
      ink: "#f6f8f0",
      ink2: "#aab09e",
      ink3: "#5f6556",
      accent: "#c6f432",
      accent2: "#ffffff",
      onAccent: "#0b0d06",
      shadow: "#000000"
    },
    // 纸：编辑排版、文字、人文——暖白纸 + 墨 + 朱红
    paper: {
      name: "paper",
      dark: false,
      bg: ["#f6f2ea", "#f0ebe1", "#e7e0d3"],
      light: "#fffaf0",
      surface: "#fffdf8",
      surface2: "#f4efe5",
      line: "rgba(40,30,20,0.12)",
      ink: "#17130f",
      ink2: "#5e554b",
      ink3: "#9b9184",
      accent: "#e5432d",
      accent2: "#1f5c4a",
      onAccent: "#fffaf3",
      shadow: "#2a1d10"
    },
    // 瓷白：SaaS 产品界面、交互演示——冷白 + 钴蓝
    porcelain: {
      name: "porcelain",
      dark: false,
      bg: ["#f7f9fc", "#eef2f8", "#e3e9f2"],
      light: "#ffffff",
      surface: "#ffffff",
      surface2: "#f3f6fb",
      line: "rgba(15,30,60,0.10)",
      ink: "#0d1324",
      ink2: "#4c566e",
      ink3: "#8d96ab",
      accent: "#2f5bff",
      accent2: "#00b39a",
      onAccent: "#ffffff",
      shadow: "#0c1a3a"
    },
    // 沙：温暖、生活方式、柔和——米色 + 赤陶
    sand: {
      name: "sand",
      dark: false,
      bg: ["#efe6da", "#e8ddce", "#ddd0bd"],
      light: "#fff6e8",
      surface: "#fbf6ef",
      surface2: "#f1e9de",
      line: "rgba(70,45,20,0.12)",
      ink: "#221a12",
      ink2: "#6d5d4c",
      ink3: "#a4927d",
      accent: "#c4552d",
      accent2: "#3d5a80",
      onAccent: "#fff8f0",
      shadow: "#3a2410"
    }
  };
  var rgbOf = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var alpha = (hex, a) => `rgba(${rgbOf(hex)},${a})`;
  var SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Songti SC", Georgia, serif';
  var type = (size, weight = 650, opts = {}) => ({
    fontFamily: opts.mono ? FONT.mono : opts.serif ? SERIF : FONT.sans,
    fontSize: size,
    fontWeight: weight,
    letterSpacing: opts.mono ? "0em" : tracking(size, opts.caps),
    lineHeight: size >= 90 ? 0.94 : size >= 50 ? 1.05 : 1.3,
    textTransform: opts.caps ? "uppercase" : void 0,
    fontVariantNumeric: "tabular-nums"
  });
  var clamp012 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var Stage = ({ look, keyLight = { x: 0.5, y: 0.08 }, fill = { x: 0.85, y: 0.9 }, horizon, intensity = 1, breathe = 0, grain, vignette, children, style }) => {
    const frame = useCurrentFrame2();
    const b = 1 + breathe * 0.12 * Math.sin(frame / 38);
    const [t, m, btm] = look.bg;
    const k = look.dark ? 0.55 * intensity * b : 0.9 * intensity;
    const f = look.dark ? 0.22 * intensity : 0.1 * intensity;
    return __hf2.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden", background: `linear-gradient(180deg, ${t} 0%, ${m} 52%, ${btm} 100%)`, ...style } },
      __hf2.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse 58% 62% at ${keyLight.x * 100}% ${keyLight.y * 100}%, ${alpha(look.light, Math.min(1, k))} 0%, ${alpha(look.light, 0)} 70%)` + (fill ? `, radial-gradient(ellipse 50% 46% at ${fill.x * 100}% ${fill.y * 100}%, ${alpha(look.accent2, f)} 0%, ${alpha(look.accent2, 0)} 72%)` : ""),
        mixBlendMode: look.dark ? "screen" : "normal"
      } }),
      horizon !== void 0 && __hf2.h("div", { style: {
        position: "absolute",
        left: "-10%",
        right: "-10%",
        top: `${horizon * 100 - 9}%`,
        height: "18%",
        background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(look.light, look.dark ? 0.28 * intensity : 0.5)} 0%, ${alpha(look.light, 0)} 70%)`,
        filter: "blur(10px)"
      } }),
      children,
      __hf2.h(Vignette, { strength: vignette ?? (look.dark ? 0.55 : 0.16), color: look.shadow, inner: 0.42 }),
      (grain ?? (look.dark ? 0.09 : 0.05)) > 0 && __hf2.h(Grain, { opacity: grain ?? (look.dark ? 0.09 : 0.05), blend: look.dark ? "soft-light" : "overlay" })
    );
  };
  var TextReveal = ({ text, start = 0, by = "char", variant = "rise", each = 18, gap, ease = EASE.snappy, style, unitStyle, out }) => {
    const frame = useCurrentFrame2();
    const units = by === "line" ? text.split("\n") : by === "word" ? text.split(/(\s+)/) : Array.from(text);
    const g = gap ?? (by === "char" ? 1.6 : by === "word" ? 4 : 7);
    let k = 0;
    const outT = out ? clamp012((frame - out.start) / (out.dur ?? 12)) : 0;
    const outE = EASE.exit(outT);
    return __hf2.h("span", { style: { display: by === "line" ? "block" : "inline", whiteSpace: "pre", ...style } }, units.map((u, i) => {
      if (by !== "line" && /^\s+$/.test(u))
        return __hf2.h("span", { key: i }, u);
      const idx = k++;
      const p = ease(clamp012((frame - start - idx * g) / each));
      const inner = { display: "inline-block", willChange: "transform" };
      if (variant === "rise") {
        inner.transform = `translateY(calc(${((1 - p) * 105 - outE * 105).toFixed(2)}% + ${((1 - p) * 0.3 - outE * 0.3).toFixed(3)}em))`;
      } else if (variant === "blur") {
        inner.opacity = p * (1 - outE);
        inner.filter = `blur(${((1 - p) * 14 + outE * 10).toFixed(2)}px)`;
        inner.transform = `translateY(${((1 - p) * 0.25 - outE * 0.15).toFixed(3)}em)`;
      } else if (variant === "drop") {
        const s = clamp012((frame - start - idx * g) / each);
        inner.opacity = clamp012(s * 3) * (1 - outE);
        inner.transform = `translateY(${((1 - EASE.overshoot(s)) * -0.6).toFixed(3)}em)`;
      } else if (variant === "scale") {
        inner.opacity = clamp012(p * 2) * (1 - outE);
        inner.transform = `scale(${(1 + (1 - p) * 0.6 + outE * 0.2).toFixed(3)})`;
        inner.filter = p < 1 ? `blur(${((1 - p) * 8).toFixed(2)}px)` : void 0;
      } else {
        inner.opacity = p * (1 - outE);
        inner.marginRight = `${((1 - p) * 0.5).toFixed(3)}em`;
      }
      const clip = variant === "rise";
      const body = __hf2.h("span", { style: { ...inner, ...unitStyle ? unitStyle(idx) : null } }, u);
      return clip ? __hf2.h("span", { key: i, style: { display: by === "line" ? "block" : "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0.06em 0.02em 0.22em", margin: "-0.06em -0.02em -0.22em" } }, body) : __hf2.h(React2.Fragment, { key: i }, body);
    }));
  };

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var BRAND = {
    name: "Brand",
    // 占位字标
    short: "Brand",
    repo: "brand.example.com",
    amber: "#D3923C",
    ink: "#171714",
    paper: "#F5F3EE",
    slate: "#B5B0A5",
    font: '"Avenir Next", Avenir, Inter, "Helvetica Neue", "PingFang SC", Arial, sans-serif'
  };

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var spring2 = window.HFFrameMath.spring;
  var useCurrentFrame3 = __hf4.getFrame;
  var TAPE_SCROLL_FIXED_POINTER_DURATION = 150;
  var L = LOOKS.porcelain;
  var PXU = 5;
  var CY = 540;
  var TAPE_X = 1e3;
  var TAPE_W = 520;
  var TICK_R = TAPE_X + TAPE_W - 40;
  var NUM_R = TAPE_X + 310;
  var WIN_X = TAPE_X - 30;
  var WIN_W = 400;
  var WIN_H = 150;
  var OLD_LIMIT = 140;
  var NEW_LIMIT = 420;
  var SPRINT = bezier(0.55, 0, 0.25, 1);
  var SET_STIFF = 140;
  var SET_DAMP = (() => {
    const lp = Math.log(4 / 24);
    return 2 * (-lp / Math.sqrt(Math.PI * Math.PI + lp * lp)) * Math.sqrt(SET_STIFF);
  })();
  var valueAt = (f) => {
    if (f <= 10)
      return 60;
    if (f <= 48)
      return mix(60, 122, ramp(f, 10, 38, EASE.swift));
    if (f <= 56)
      return 122;
    if (f <= 61)
      return mix(122, 117, ramp(f, 56, 5, EASE.smooth));
    if (f <= 83)
      return mix(117, 444, SPRINT((f - 61) / 22));
    if (f >= 110)
      return NEW_LIMIT;
    return mix(444, NEW_LIMIT, spring2({ frame: f - 83, fps: 30, config: { stiffness: SET_STIFF, damping: SET_DAMP, mass: 1 } }));
  };
  var TapeScrollFixedPointer = () => {
    const frame = useCurrentFrame3();
    const v = valueAt(frame);
    const vy = velocity((f) => valueAt(f) * PXU, frame);
    const speed = Math.abs(vy);
    const yOf = (u) => CY + (v - u) * PXU;
    const ticks = [];
    const uMin = Math.floor((v - 130) / 10) * 10;
    for (let u = Math.max(0, uMin); u <= v + 130; u += 10) {
      const y = yOf(u);
      const major = u % 50 === 0;
      ticks.push(__hf4.h("div", { key: `t${u}`, style: {
        position: "absolute",
        left: TICK_R - (major ? 150 : 70),
        top: y - (major ? 2 : 1),
        width: major ? 150 : 70,
        height: major ? 4 : 2,
        borderRadius: 2,
        background: major ? L.ink : alpha(L.ink, 0.32)
      } }));
      if (major) {
        const near = Math.min(1, Math.max(0, (Math.abs(y - CY) - WIN_H / 2 - 36) / 30));
        ticks.push(__hf4.h("div", { key: `n${u}`, style: {
          opacity: near,
          position: "absolute",
          left: NUM_R - 260,
          width: 260,
          top: y - 40,
          height: 80,
          lineHeight: "80px",
          textAlign: "right",
          ...type(64, 600),
          letterSpacing: "-0.03em",
          color: alpha(L.ink, 0.82)
        } }, u));
      }
    }
    const brk = ramp(frame, 52, 14, EASE.out);
    const oldY = yOf(OLD_LIMIT);
    const newY = yOf(NEW_LIMIT);
    const locked = ramp(frame, 104, 10, EASE.out);
    const head = ramp(frame, 0, 20, EASE.snappy);
    const push = 1 + 0.025 * ramp(frame, 90, 60, EASE.smooth);
    const readBlur = Math.min(6, speed * 0.06);
    const chip = ramp(frame, 108, 14, EASE.overshoot);
    const recap = ramp(frame, 114, 16, EASE.out);
    const glowK = Math.min(1, speed / 60);
    return __hf4.h(
      AbsoluteFill,
      { style: { fontFamily: FONT.sans, overflow: "hidden" } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.68, y: 0.3 }, fill: null }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${push.toFixed(4)})`, transformOrigin: "62% 50%" } },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: TAPE_X,
            top: 0,
            width: TAPE_W,
            height: 1080,
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)",
            maskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)"
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            inset: 0,
            background: `linear-gradient(90deg, ${alpha("#ffffff", 0.35)} 0%, ${alpha("#ffffff", 0.85)} 60%, ${alpha("#ffffff", 0.6)} 100%)`,
            borderLeft: `1px solid ${L.line}`,
            borderRight: `1px solid ${L.line}`
          } })
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            inset: 0,
            WebkitMaskImage: "linear-gradient(180deg, transparent 2%, #000 24%, #000 76%, transparent 98%)",
            maskImage: "linear-gradient(180deg, transparent 2%, #000 24%, #000 76%, transparent 98%)"
          } },
          __hf4.h(
            SpeedBlur,
            { vx: 0, vy, amount: 0.12, max: 12 },
            ticks,
            brk < 1 && oldY > -40 && oldY < 1120 && __hf4.h(
              __hf4.Fragment,
              null,
              __hf4.h("div", { style: {
                position: "absolute",
                left: TAPE_X - 10 - brk * 80,
                top: oldY - 1.5,
                width: TAPE_W / 2 + 10,
                height: 3,
                opacity: 1 - brk,
                backgroundImage: `repeating-linear-gradient(90deg, ${L.ink2} 0 14px, transparent 14px 24px)`
              } }),
              __hf4.h("div", { style: {
                position: "absolute",
                left: TAPE_X + TAPE_W / 2 + brk * 80,
                top: oldY - 1.5,
                width: TAPE_W / 2 - 16,
                height: 3,
                opacity: 1 - brk,
                backgroundImage: `repeating-linear-gradient(90deg, ${L.ink2} 0 14px, transparent 14px 24px)`
              } }),
              __hf4.h("div", { style: {
                position: "absolute",
                left: TAPE_X + TAPE_W + 28,
                top: oldY - 22,
                opacity: 1 - brk,
                whiteSpace: "nowrap",
                ...type(32, 600, { caps: true }),
                letterSpacing: "0.1em",
                color: L.ink2
              } }, "Old limit")
            ),
            newY > -60 && newY < 1140 && __hf4.h(
              __hf4.Fragment,
              null,
              __hf4.h(
                "svg",
                { width: 44, height: 56, style: { position: "absolute", left: TICK_R + 6, top: newY - 28, overflow: "visible" } },
                __hf4.h("path", { d: "M 4 28 L 40 6 L 40 50 Z", fill: L.accent, stroke: L.accent, strokeWidth: 6, strokeLinejoin: "round" })
              ),
              __hf4.h("div", { style: {
                position: "absolute",
                left: TAPE_X + TAPE_W + 28,
                top: newY - 22,
                whiteSpace: "nowrap",
                ...type(32, 700, { caps: true }),
                letterSpacing: "0.1em",
                color: L.accent,
                opacity: 0.55 + 0.45 * locked
              } }, "New limit")
            )
          )
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: WIN_X,
            top: CY - WIN_H / 2,
            width: WIN_W,
            height: WIN_H,
            borderRadius: 26,
            background: `linear-gradient(180deg, ${L.accent} 0%, #2448d8 100%)`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 24px 50px -16px ${alpha(L.shadow, 0.45)}, 0 4px 10px ${alpha(L.shadow, 0.16)}, 0 0 ${(30 + 50 * glowK).toFixed(1)}px ${alpha(L.accent, 0.18 + 0.32 * glowK)}`,
            overflow: "hidden",
            opacity: head
          } },
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              display: "flex",
              alignItems: "baseline",
              justifyContent: "flex-end",
              paddingRight: 48,
              paddingTop: 10,
              boxSizing: "border-box",
              color: L.onAccent,
              whiteSpace: "nowrap"
            } },
            __hf4.h("span", { style: { ...type(128, 700), letterSpacing: "-0.04em", lineHeight: "140px", filter: readBlur > 0.4 ? `blur(${readBlur.toFixed(2)}px)` : void 0 } }, Math.round(v)),
            __hf4.h("span", { style: { ...type(48, 600), marginLeft: 10, opacity: 0.75 } }, "k")
          ),
          __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 0, height: "45%", background: "linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0))" } })
        ),
        __hf4.h("div", { style: { position: "absolute", left: WIN_X + WIN_W - 2, top: CY - 2, width: TICK_R - (WIN_X + WIN_W) + 2, height: 4, background: L.accent, opacity: head, borderRadius: 2 } }),
        __hf4.h(
          "svg",
          { width: 40, height: 44, style: { position: "absolute", left: WIN_X + WIN_W - 6, top: CY - 22, overflow: "visible", opacity: head } },
          __hf4.h("path", { d: "M 2 4 L 30 22 L 2 40 Z", fill: L.accent, stroke: L.accent, strokeWidth: 4, strokeLinejoin: "round" })
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 150, top: 300, width: 760 } },
        __hf4.h(
          "div",
          { style: { ...type(26, 650, { caps: true }), letterSpacing: "0.24em", color: L.accent, opacity: head, display: "flex", alignItems: "center", gap: 16 } },
          __hf4.h("span", { style: { width: 36, height: 3, background: L.accent, borderRadius: 2 } }),
          __hf4.h(
            "span",
            null,
            __hf4.h("span", { style: { fontFamily: BRAND.font, fontWeight: 700, textTransform: "none", letterSpacing: "0.03em" } }, BRAND.name),
            " · frames / hour"
          )
        ),
        __hf4.h(
          "div",
          { style: { marginTop: 34, ...type(124, 750), color: L.ink } },
          __hf4.h(TextReveal, { text: "Throughput", by: "word", variant: "rise", start: 2, each: 18, gap: 5 })
        ),
        __hf4.h(
          "div",
          { style: { ...type(124, 750), color: L.accent, height: 130 } },
          __hf4.h(TextReveal, { text: "tripled.", by: "char", variant: "rise", start: 98, each: 14, gap: 1.6 })
        ),
        __hf4.h(
          "div",
          { style: { marginTop: 40, height: 60, display: "flex", alignItems: "center", gap: 24 } },
          __hf4.h("div", { style: {
            height: 60,
            padding: "0 24px",
            borderRadius: 30,
            display: "flex",
            alignItems: "center",
            background: alpha(L.accent2, 0.12),
            border: `1px solid ${alpha(L.accent2, 0.35)}`,
            color: "#00866f",
            ...type(34, 700),
            whiteSpace: "nowrap",
            opacity: Math.min(1, chip * 1.5),
            transform: `scale(${mix(0.6, 1, chip).toFixed(4)})`,
            transformOrigin: "0% 50%"
          } }, "▲ 200%"),
          __hf4.h("div", { style: { ...type(36, 500, { mono: true }), color: L.ink2, opacity: recap, transform: `translateX(${mix(-16, 0, recap).toFixed(2)}px)`, whiteSpace: "nowrap" } }, "140k → 420k")
        )
      )
    );
  };

  window.HFScene = TapeScrollFixedPointer;
})();
