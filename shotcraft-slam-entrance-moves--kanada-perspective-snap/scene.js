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
  var FONT = {
    sans: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif',
    mono: '"SF Mono", "JetBrains Mono", Menlo, monospace'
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
  var clamp012 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var springAt = (frame, start, opts = {}) => spring({ frame: frame - start, fps: 30, config: { damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 170, mass: opts.mass ?? 1 } });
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
  var MARK_PATHS = {
    // 中性几何标志：圆环（外半径 48、内半径 26，反向绕行形成镂空）+ 右下一条斜条。
    // 斜条落在原斜切的显露区域内，cutProgress 的划入裁切仍然成立。
    frame: "M16 64a48 48 0 1 0 96 0a48 48 0 1 0 -96 0Z M38 64a26 26 0 1 1 52 0a26 26 0 1 1 -52 0Z",
    cut: "M96 48h20L84 84H64L96 48Z"
  };
  var ShotcraftMark = ({ size = 96, tone = "dark", frameColor, cutColor, frameProgress = 1, cutProgress = 1, style }) => {
    const id = React3.useId().replace(/[^a-zA-Z0-9]/g, "");
    const fp = Math.max(0, Math.min(1, frameProgress));
    const cp = Math.max(0, Math.min(1, cutProgress));
    return __hf3.h(
      "svg",
      { width: size, height: size, viewBox: "0 0 128 128", style: { display: "block", overflow: "visible", ...style } },
      __hf3.h(
        "defs",
        null,
        __hf3.h(
          "clipPath",
          { id: `f${id}` },
          __hf3.h("rect", { x: 16, y: 0, width: 96 * fp, height: 128 })
        ),
        __hf3.h(
          "clipPath",
          { id: `c${id}` },
          __hf3.h("polygon", { points: `56,84 ${56 + 36 * cp},${84 - 36 * cp} ${84 + 36 * cp},${84 - 36 * cp} 84,84` })
        )
      ),
      fp > 0 && __hf3.h("path", { d: MARK_PATHS.frame, fill: frameColor ?? (tone === "dark" ? BRAND.paper : BRAND.ink), clipPath: fp < 1 ? `url(#f${id})` : void 0 }),
      cp > 0 && __hf3.h("path", { d: MARK_PATHS.cut, fill: cutColor ?? BRAND.amber, clipPath: cp < 1 ? `url(#c${id})` : void 0 })
    );
  };

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var KANADA_PERSPECTIVE_SNAP_DURATION = 120;
  var L = LOOKS.aurora;
  var PINK = L.accent2;
  var T0 = 2;
  var SNAP = 20;
  var CW = 1e3;
  var CH = 580;
  var CX = (1920 - CW) / 2;
  var CY = 236;
  var rnd = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var progAt = (f) => ramp(f, T0, SNAP - T0, EASE.snappy);
  var TWIST = bezier(0.62, 0, 0.3, 1);
  var twistAt = (f) => ramp(f, T0, SNAP - T0 - 2, TWIST);
  var txAt = (f) => mix(-1350, 0, progAt(f));
  var tyAt = (f) => 120 * Math.sin((1 - progAt(f)) * Math.PI * 0.5) * (1 - progAt(f));
  var STREAKS = [-250, -170, -90, -20, 60, 140, 230].map((y, i) => ({ y, len: 0.7 + rnd(i + 3) * 0.6, w: 2 + rnd(i + 11) * 3 }));
  var FOCUS = Array.from({ length: 48 }, (_, i) => ({
    a: i / 48 * Math.PI * 2 + (rnd(i * 3.3) - 0.5) * 0.09,
    w: 6e-3 + rnd(i * 5.1) * 0.014,
    // 楔形角宽（弧度）
    r0: 560 + rnd(i * 7.7) * 220
    // 内端半径
  }));
  var TOWERS = Array.from({ length: 16 }, (_, i) => ({ x: i * 36 - 6, w: 30 + rnd(i * 2.1) * 18, h: 50 + rnd(i * 4.7) ** 1.4 * 150 }));
  var Artwork = () => __hf4.h(
    "svg",
    { width: 560, height: CH, viewBox: `0 0 560 ${CH}`, style: { position: "absolute", left: 0, top: 0 } },
    __hf4.h(
      "defs",
      null,
      __hf4.h(
        "linearGradient",
        { id: "kps-sky", x1: "0", x2: "0", y1: "0", y2: "1" },
        __hf4.h("stop", { offset: "0", stopColor: "#1d0b3d" }),
        __hf4.h("stop", { offset: "0.38", stopColor: "#5b1f78" }),
        __hf4.h("stop", { offset: "0.6", stopColor: "#ff5fa2" }),
        __hf4.h("stop", { offset: "0.7", stopColor: "#ffb36b" })
      ),
      __hf4.h(
        "linearGradient",
        { id: "kps-sun", x1: "0", x2: "0", y1: "0", y2: "1" },
        __hf4.h("stop", { offset: "0", stopColor: "#fff1a8" }),
        __hf4.h("stop", { offset: "0.55", stopColor: "#ffb15e" }),
        __hf4.h("stop", { offset: "1", stopColor: "#ff4f9a" })
      ),
      __hf4.h(
        "linearGradient",
        { id: "kps-water", x1: "0", x2: "0", y1: "0", y2: "1" },
        __hf4.h("stop", { offset: "0", stopColor: "#ff7aa8", stopOpacity: "0.55" }),
        __hf4.h("stop", { offset: "1", stopColor: "#14082a", stopOpacity: "1" })
      ),
      __hf4.h(
        "mask",
        { id: "kps-stripes" },
        __hf4.h("rect", { x: 0, y: 0, width: 560, height: CH, fill: "#fff" }),
        [0, 1, 2, 3, 4, 5].map((i) => __hf4.h("rect", { key: i, x: 0, y: 300 + i * 18 + i * i * 1.2, width: 560, height: 3 + i * 2.2, fill: "#000" }))
      )
    ),
    __hf4.h("rect", { x: 0, y: 0, width: 560, height: CH, fill: "url(#kps-sky)" }),
    Array.from({ length: 30 }, (_, i) => __hf4.h("circle", { key: i, cx: rnd(i * 9.1) * 560, cy: rnd(i * 3.7 + 1) * 180, r: 0.8 + rnd(i * 1.3) * 1.6, fill: "#fff", opacity: 0.4 + rnd(i * 6.2) * 0.5 })),
    __hf4.h("circle", { cx: 280, cy: 330, r: 150, fill: "url(#kps-sun)", mask: "url(#kps-stripes)" }),
    __hf4.h("circle", { cx: 280, cy: 330, r: 190, fill: "none", stroke: "#ffd3a1", strokeOpacity: 0.18, strokeWidth: 30 }),
    TOWERS.map((t, i) => __hf4.h(
      "g",
      { key: i },
      __hf4.h("rect", { x: t.x, y: 410 - t.h, width: t.w, height: t.h, fill: i % 3 === 0 ? "#2a0f45" : "#1b0a30" }),
      Array.from({ length: Math.floor(t.h / 26) }, (_, k) => rnd(i * 13 + k * 3.1) > 0.62 ? __hf4.h("rect", { key: k, x: t.x + 6 + k % 2 * 10, y: 410 - t.h + 10 + k * 24, width: 5, height: 8, fill: rnd(i + k) > 0.5 ? "#ff8fc0" : "#ffd27a", opacity: 0.85 }) : null)
    )),
    __hf4.h("rect", { x: 0, y: 410, width: 560, height: CH - 410, fill: "url(#kps-water)" }),
    Array.from({ length: 9 }, (_, i) => __hf4.h("rect", { key: i, x: 170 + rnd(i * 2.7) * 40 - i * 4, y: 424 + i * 15, width: 220 - i * 18 + rnd(i) * 30, height: 3, rx: 1.5, fill: "#ffd7a0", opacity: 0.55 - i * 0.05 }))
  );
  var KanadaPerspectiveSnap = () => {
    const frame = useCurrentFrame3();
    const p = progAt(frame);
    const tw = twistAt(frame);
    const persp = mix(260, 1800, tw);
    const angle3d = mix(62, 0, tw);
    const scale = mix(1.8, 1, mix(p, tw, 0.5));
    const tx = txAt(frame);
    const ty = tyAt(frame);
    const vx = frame < SNAP + 2 ? txAt(frame + 0.5) - txAt(frame - 0.5) : 0;
    const rotY = frame < SNAP ? 6 * ramp(frame, 15, 5, EASE.swift) : 6 * (1 - springAt(frame, SNAP, { damping: 16, stiffness: 260 }));
    const shakeAmp = frame >= SNAP && frame < SNAP + 3 ? 8 * (1 - (frame - SNAP) / 3) : 0;
    const shakeX = shakeAmp * (rnd(frame * 7 + 1) * 2 - 1);
    const shakeY = shakeAmp * (rnd(frame * 13 + 2) * 2 - 1);
    const air = 1 - ramp(frame, T0, SNAP - T0 + 4, EASE.out);
    const cardShadow = `0 ${(2 + air * 8).toFixed(1)}px ${(6 + air * 14).toFixed(1)}px ${alpha("#05010d", 0.5 - air * 0.2)}, ${(air * 90).toFixed(1)}px ${(40 + air * 50).toFixed(1)}px ${(90 + air * 40).toFixed(1)}px -20px ${alpha("#05010d", 0.75)}, 0 0 0 1px ${alpha("#d9c6ff", 0.14)}`;
    const streakA = ramp(Math.abs(vx), 5, 40, EASE.linear);
    const fT = (frame - SNAP) / 9;
    const focusOn = fT >= 0 && fT < 1;
    const follow = ramp(frame, SNAP + 3, 13, EASE.snappy);
    const skew = mix(-10, 0, follow);
    const bgX = -40 * ramp(frame, 0, 120, EASE.linear) - 60 * (1 - ramp(frame, 0, SNAP + 6, EASE.out));
    const push = 1 + 0.025 * ramp(frame, SNAP, 100, EASE.swift);
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden" } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: 0.18 }, fill: { x: 0.14, y: 0.92 }, horizon: 0.83 }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px) scale(${push.toFixed(5)})` } },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: -400,
            top: 28,
            transform: `translateX(${bgX.toFixed(1)}px)`,
            font: `900 168px ${FONT.sans}`,
            letterSpacing: "-0.035em",
            lineHeight: 1,
            color: alpha("#c9b6ff", 0.085),
            whiteSpace: "nowrap",
            opacity: ramp(frame, 0, 10, EASE.out)
          } },
          "BRAND LINE ",
          __hf4.h("span", { style: { color: alpha(PINK, 0.22) } }, "✦"),
          " YOUR LINE HERE ",
          __hf4.h("span", { style: { color: alpha(PINK, 0.22) } }, "✦"),
          " BRAND LINE"
        ),
        focusOn && __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", left: 0, top: 0, opacity: (1 - fT) * 0.9 } }, FOCUS.map((l, i) => {
          const r0 = l.r0 + EASE.out(fT) * 420;
          const r1 = 1500;
          const cx = 960;
          const cy = CY + CH / 2;
          const pts = [
            [cx + Math.cos(l.a - l.w) * r1, cy + Math.sin(l.a - l.w) * r1],
            [cx + Math.cos(l.a) * r0, cy + Math.sin(l.a) * r0],
            [cx + Math.cos(l.a + l.w) * r1, cy + Math.sin(l.a + l.w) * r1]
          ];
          return __hf4.h("polygon", { key: i, points: pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" "), fill: i % 4 === 0 ? PINK : "#f3ecff", opacity: i % 4 === 0 ? 0.75 : 0.5 });
        })),
        streakA > 1e-3 && STREAKS.map((s, i) => {
          const len = Math.min(1400, Math.abs(vx) * 9 * s.len);
          const x1 = CX + tx + 120;
          return __hf4.h("div", { key: i, style: {
            position: "absolute",
            left: x1 - len,
            top: CY + CH / 2 + ty + s.y * mix(1.5, 1, p) - s.w / 2,
            width: len,
            height: s.w,
            borderRadius: s.w,
            background: `linear-gradient(90deg, ${alpha(i % 3 === 0 ? PINK : "#f3ecff", 0)} 0%, ${alpha(i % 3 === 0 ? PINK : "#f3ecff", 0.7)} 100%)`,
            opacity: streakA
          } });
        }),
        __hf4.h(
          SpeedBlur,
          { vx, amount: 0.2, max: 26 },
          __hf4.h(
            "div",
            { style: { position: "absolute", left: CX, top: CY, width: CW, height: CH, perspective: `${persp.toFixed(1)}px`, perspectiveOrigin: "30% 50%" } },
            __hf4.h(
              "div",
              { style: {
                position: "absolute",
                inset: 0,
                transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(4)}) rotate3d(0.5, 1, 0.1, ${angle3d.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`,
                transformOrigin: "20% 50%"
              } },
              __hf4.h(
                "div",
                { style: { position: "absolute", inset: 0, borderRadius: 30, overflow: "hidden", background: "#170f2a", boxShadow: cardShadow } },
                __hf4.h(Artwork, null),
                __hf4.h("div", { style: { position: "absolute", left: 470, top: 0, width: 98, height: CH, background: `linear-gradient(90deg, ${alpha("#170f2a", 0)} 0%, #170f2a 100%)` } }),
                __hf4.h(
                  "div",
                  { style: {
                    position: "absolute",
                    left: 600,
                    top: 0,
                    width: 360,
                    height: CH,
                    fontFamily: FONT.sans,
                    color: L.ink,
                    transform: `translateX(${mix(-36, 0, follow).toFixed(2)}px)`,
                    opacity: mix(0.4, 1, follow)
                  } },
                  __hf4.h("div", { style: { position: "absolute", top: 76, left: 0, height: 44, padding: "0 16px", borderRadius: 10, background: PINK, color: "#1a0614", display: "flex", alignItems: "center", font: `800 22px ${FONT.mono}`, letterSpacing: "0.1em" } }, "PREMIERE"),
                  __hf4.h(ShotcraftMark, { size: 44, tone: "dark", style: { position: "absolute", top: 76, right: 0 } }),
                  __hf4.h(
                    "div",
                    { style: { position: "absolute", top: 150, left: -4, font: `880 92px ${FONT.sans}`, letterSpacing: "-0.05em", lineHeight: 0.92, transform: `skewX(${skew.toFixed(2)}deg)`, transformOrigin: "0 100%" } },
                    "Launch",
                    __hf4.h("br", null),
                    "Film"
                  ),
                  __hf4.h("div", { style: { position: "absolute", top: 338, left: 0, font: `600 30px ${FONT.sans}`, color: L.ink2, letterSpacing: "-0.01em", whiteSpace: "nowrap" } }, "Your product, on screen."),
                  __hf4.h("div", { style: { position: "absolute", top: 382, left: 0, font: `500 26px ${FONT.mono}`, color: L.ink3, letterSpacing: "0.04em" } }, "60 SEC · 16:9 · 1080P"),
                  __hf4.h(
                    "div",
                    { style: { position: "absolute", top: 452, left: 0, display: "flex", gap: 14 } },
                    __hf4.h(
                      "div",
                      { style: { height: 64, padding: "0 28px", borderRadius: 32, background: "#f7f2ff", color: "#140a24", display: "flex", alignItems: "center", gap: 12, font: `750 28px ${FONT.sans}`, letterSpacing: "-0.01em", boxShadow: `0 10px 30px -10px ${alpha(PINK, 0.7)}` } },
                      __hf4.h(
                        "svg",
                        { width: 20, height: 22, viewBox: "0 0 20 22" },
                        __hf4.h("path", { d: "M2 2 L18 11 L2 20 Z", fill: "#140a24" })
                      ),
                      "Watch now"
                    ),
                    __hf4.h("div", { style: { width: 64, height: 64, borderRadius: 32, border: `2px solid ${alpha("#f7f2ff", 0.3)}`, display: "flex", alignItems: "center", justifyContent: "center", font: `400 36px ${FONT.sans}`, color: L.ink } }, "+")
                  )
                ),
                __hf4.h("div", { style: { position: "absolute", inset: 0, borderRadius: 30, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)", pointerEvents: "none" } })
              )
            )
          )
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, right: 0, top: CY + CH + 64, textAlign: "center", font: `600 44px ${FONT.sans}`, letterSpacing: "-0.02em", color: L.ink } },
          __hf4.h(TextReveal, { text: "Premieres Friday", by: "word", variant: "rise", start: 34, each: 16, gap: 4 }),
          __hf4.h(
            "span",
            { style: { color: L.ink3 } },
            __hf4.h(TextReveal, { text: "  ·  shot with ", by: "word", variant: "rise", start: 40, each: 16, gap: 4 })
          ),
          __hf4.h(
            "span",
            { style: { color: PINK } },
            __hf4.h(TextReveal, { text: BRAND.name, by: "word", variant: "rise", start: 46, each: 16, gap: 4 })
          )
        )
      )
    );
  };

  window.HFScene = KanadaPerspectiveSnap;
})();
