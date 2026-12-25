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
  var BASIC_3D_SCENE_DURATION = 225;
  var L = LOOKS.graphite;
  var GOLD = L.accent2;
  var CW = 1240;
  var CH = 700;
  var PERSP = 2600;
  var POSES = [
    { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 },
    { x: 1690, y: -260, z: -650, rx: 0, ry: -38, rz: 0, s: 1 },
    { x: 2590, y: 830, z: -850, rx: 0, ry: 0, rz: 90, s: 1 },
    { x: 594, y: 480, z: -400, rx: 0, ry: 0, rz: 0, s: 2.7 }
  ];
  var CHAPTERS = [
    { no: "01", kicker: "Frame", title: "Frame.", body: "Real page captures, staged for the camera." },
    { no: "02", kicker: "Craft", title: "Craft.", body: "Shot recipe cards turn moves into code." },
    { no: "03", kicker: "Ship", title: "Ship.", body: "One line for your product here." }
  ];
  var FLIGHTS = [[36, 64], [96, 128], [158, 190]];
  var ARRIVE = [0, 64, 128, 190];
  var HOLD_END = [36, 96, 158, 225];
  var FLY_EASE = bezier(0.62, 0, 0.16, 1);
  var HOP = 0.3;
  var camAt = (f) => {
    const cam = { ...POSES[0] };
    cam.s = mix(1.06, 1, ramp(f, 0, 30, EASE.snappy));
    let af = 0;
    let hop = 0;
    FLIGHTS.forEach(([a, b], i) => {
      const u = ramp(f, a, b - a, FLY_EASE);
      af += u;
      const p = POSES[i + 1];
      Object.keys(cam).forEach((k) => {
        cam[k] = mix(cam[k], p[k], u);
      });
      if (i < 2 && u > 0 && u < 1)
        hop = HOP * Math.sin(Math.PI * u);
    });
    cam.s *= 1 + hop;
    let creep = 0;
    for (let i = 0; i < 3; i++) {
      creep += ramp(f, ARRIVE[i] + 4, HOLD_END[i] - ARRIVE[i], EASE.smooth) * (1 - ramp(f, FLIGHTS[i][0], 14, EASE.smooth));
    }
    cam.s *= 1 - 0.015 * creep;
    cam.s *= 1 - 0.015 * ramp(f, 196, 29, EASE.smooth);
    return { cam, af };
  };
  var camTransform = (c) => `scale(${(1 / c.s).toFixed(5)}) rotateZ(${(-c.rz).toFixed(4)}deg) rotateY(${(-c.ry).toFixed(4)}deg) rotateX(${(-c.rx).toFixed(4)}deg) translate3d(${(-c.x).toFixed(3)}px,${(-c.y).toFixed(3)}px,${(-c.z).toFixed(3)}px)`;
  var poseTransform = (p) => `translate3d(${p.x}px,${p.y}px,${p.z}px) rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg) scale(${p.s})`;
  var hash2 = (n) => {
    const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
    return x - Math.floor(x);
  };
  var MOTES = Array.from({ length: 70 }, (_, i) => ({
    x: -2600 + hash2(i * 3.1) * 6800,
    y: -2e3 + hash2(i * 5.7 + 1) * 4800,
    z: -3200 + hash2(i * 7.3 + 2) * 3600,
    r: 3 + hash2(i * 11.9 + 3) * 7,
    a: 0.25 + hash2(i * 13.1 + 4) * 0.55
  }));
  var ChapterCard = ({ i, frame, focus }) => {
    const c = CHAPTERS[i];
    const arrive = ARRIVE[i];
    const reveal = arrive - (i === 0 ? -2 : 8);
    const hold = ramp(frame, arrive, HOLD_END[i] - arrive, EASE.smooth);
    const numIn = ramp(frame, reveal - 4, 26, EASE.out);
    const bodyIn = ramp(frame, reveal + 8, 18, EASE.out);
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, padding: "74px 84px", boxSizing: "border-box", fontFamily: FONT.sans } },
      __hf4.h("div", { style: {
        position: "absolute",
        right: -36,
        bottom: -118,
        ...type(560, 200),
        letterSpacing: "-0.06em",
        color: "transparent",
        backgroundImage: `linear-gradient(170deg, ${alpha("#ffffff", 0.16)} 10%, ${alpha("#ffffff", 0.02)} 70%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        transform: `translateY(${((1 - numIn) * 60).toFixed(1)}px)`,
        opacity: numIn
      } }, c.no),
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 18, ...type(26, 600, { mono: true }), letterSpacing: "0.14em", color: L.ink3, textTransform: "uppercase" } },
        __hf4.h("span", { style: { color: GOLD } }, c.no),
        __hf4.h("span", { style: { width: 44, height: 1, background: alpha(GOLD, 0.6) } }),
        __hf4.h(
          "span",
          null,
          "Chapter · ",
          c.kicker
        ),
        __hf4.h(
          "span",
          { style: { marginLeft: "auto", display: "flex", alignItems: "center", gap: 12, textTransform: "none", fontFamily: BRAND.font, fontSize: 28, fontWeight: 700, letterSpacing: "0.03em", color: L.ink2 } },
          __hf4.h(ShotcraftMark, { size: 32, tone: "dark" }),
          BRAND.name
        )
      ),
      __hf4.h(
        "div",
        { style: { marginTop: 150, ...type(156, 760), color: L.ink } },
        __hf4.h(TextReveal, { text: c.title, by: "char", variant: "rise", start: reveal, each: 20, gap: 1.8 })
      ),
      __hf4.h("div", { style: {
        marginTop: 34,
        maxWidth: 820,
        ...type(44, 420),
        lineHeight: 1.3,
        color: L.ink2,
        textWrap: "balance",
        opacity: bodyIn,
        transform: `translateY(${((1 - bodyIn) * 18).toFixed(1)}px)`
      } }, c.body),
      __hf4.h("div", { style: { position: "absolute", left: 84, right: 84, bottom: 70, display: "flex", gap: 14 } }, [0, 1, 2].map((k) => __hf4.h(
        "div",
        { key: k, style: { flex: 1, height: 3, borderRadius: 2, background: alpha("#ffffff", 0.1), overflow: "hidden" } },
        __hf4.h("div", { style: {
          height: "100%",
          width: `${(k < i ? 1 : k === i ? hold : 0) * 100}%`,
          background: k === i ? `linear-gradient(90deg, ${alpha(GOLD, 0.7)}, ${GOLD})` : alpha("#ffffff", 0.45),
          boxShadow: k === i ? `0 0 ${10 * focus}px ${alpha(GOLD, 0.6)}` : void 0
        } })
      )))
    );
  };
  var OverviewPlate = ({ frame }) => {
    const st = 184;
    const kick = ramp(frame, st, 22, EASE.snappy);
    const sub = ramp(frame, st + 20, 18, EASE.out);
    return __hf4.h(
      "div",
      { style: { position: "absolute", left: -960, top: -540, width: 1920, height: 1080, pointerEvents: "none" } },
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 120, bottom: 128 } },
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 16, ...type(24, 600, { mono: true }), letterSpacing: `${mix(0.6, 0.16, kick).toFixed(3)}em`, color: GOLD, opacity: kick, textTransform: "uppercase" } },
          __hf4.h(ShotcraftMark, { size: 40, tone: "dark" }),
          __hf4.h("span", { style: { textTransform: "none", fontFamily: BRAND.font, fontSize: 30, fontWeight: 700, letterSpacing: "0.03em", color: L.ink } }, BRAND.name),
          __hf4.h("span", null, "· Three chapters, one film")
        ),
        __hf4.h(
          "div",
          { style: { marginTop: 26, ...type(150, 400, { serif: true }), letterSpacing: "-0.035em", color: L.ink } },
          __hf4.h(TextReveal, { text: "Your line here.", by: "word", variant: "rise", start: st + 6, each: 22, gap: 5 })
        ),
        __hf4.h("div", { style: { marginTop: 22, ...type(38, 420), color: L.ink2, opacity: sub, transform: `translateY(${((1 - sub) * 14).toFixed(1)}px)` } }, "Sample copy for a product film.")
      )
    );
  };
  var World = ({ f, frame }) => {
    const { cam, af } = camAt(f);
    const over = ramp(f, FLIGHTS[2][0], FLIGHTS[2][1] - FLIGHTS[2][0], EASE.smooth);
    const plateOn = ramp(frame, 176, 16, EASE.out);
    return __hf4.h(
      "div",
      { style: { position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transformStyle: "preserve-3d", transform: camTransform(cam) } },
      MOTES.map((m, k) => __hf4.h("div", { key: k, style: {
        position: "absolute",
        left: -m.r,
        top: -m.r,
        width: m.r * 2,
        height: m.r * 2,
        borderRadius: "50%",
        transform: `translate3d(${m.x}px,${m.y}px,${m.z}px)`,
        background: `radial-gradient(circle, ${alpha("#f4efe4", m.a)} 0%, ${alpha("#f4efe4", 0)} 70%)`
      } })),
      CHAPTERS.map((_, i) => {
        const p = POSES[i];
        const d = Math.min(1, Math.abs(af - i));
        const focus = Math.max(1 - d, over * 0.85);
        const lift = (1 - d) * 18;
        return __hf4.h(
          "div",
          { key: i, style: {
            position: "absolute",
            left: -CW / 2,
            top: -CH / 2,
            width: CW,
            height: CH,
            borderRadius: 34,
            overflow: "hidden",
            transform: `${poseTransform(p)} translateZ(${lift.toFixed(2)}px)`,
            background: `radial-gradient(ellipse 80% 90% at 18% 0%, ${alpha("#ffffff", 0.07)} 0%, ${alpha("#ffffff", 0)} 60%), linear-gradient(165deg, #202226 0%, #16171a 55%, #111214 100%)`,
            border: `1.5px solid ${alpha("#ffffff", 0.08 + 0.08 * focus)}`,
            boxShadow: `inset 0 1.5px 0 ${alpha("#ffffff", 0.12)}, 0 30px 80px -10px rgba(0,0,0,0.7), 0 6px 18px rgba(0,0,0,0.5)`,
            opacity: 0.22 + 0.78 * focus,
            filter: focus < 0.985 ? `blur(${((1 - focus) * 7).toFixed(2)}px)` : void 0
          } },
          __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 0, height: 2, background: `linear-gradient(90deg, transparent, ${alpha("#ffffff", 0.35 * (0.4 + 0.6 * focus))}, transparent)` } }),
          __hf4.h(ChapterCard, { i, frame, focus })
        );
      }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 0, top: 0, transform: poseTransform(POSES[3]), opacity: plateOn } },
        __hf4.h(OverviewPlate, { frame })
      )
    );
  };
  var SHUTTER = 0.5;
  var samplesAt = (f) => {
    const a = camAt(f).cam, b = camAt(f - SHUTTER).cam;
    const disp = Math.hypot(a.x - b.x, a.y - b.y) / a.s + Math.abs(a.z - b.z) * 0.4 + (Math.abs(a.ry - b.ry) + Math.abs(a.rz - b.rz)) * 14 + Math.abs(Math.log(a.s / b.s)) * 1400;
    return Math.max(1, Math.min(8, Math.ceil(disp / 5)));
  };
  var Basic3DScene = () => {
    const frame = useCurrentFrame3();
    const flying = FLIGHTS.some(([a, b]) => frame > a && frame < b);
    const n = flying ? samplesAt(frame) : 1;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[2] } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: -0.08 }, fill: { x: 0.85, y: 1.05 }, breathe: 0.6, intensity: 0.55 }),
      __hf4.h(AbsoluteFill, { style: { overflow: "hidden" } }, Array.from({ length: n }, (_, i) => __hf4.h(
        AbsoluteFill,
        { key: i, style: { perspective: `${PERSP}px`, opacity: 1 / (i + 1) } },
        __hf4.h(World, { f: n > 1 ? frame - SHUTTER * i / (n - 1) : frame, frame })
      )))
    );
  };

  window.HFScene = Basic3DScene;
})();
