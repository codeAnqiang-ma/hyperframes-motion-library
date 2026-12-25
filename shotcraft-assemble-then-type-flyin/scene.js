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
  var useCurrentFrame3 = __hf4.getFrame;
  var ASSEMBLE_THEN_TYPE_FLYIN_DURATION = 168;
  var L = LOOKS.graphite;
  var GOLD = L.accent2;
  var rand = (seed) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var SHELL_DUR = 16;
  var SH = {
    nav: { from: [0, -180], rot: 0, at: 6 },
    card: { from: [420, 40], rot: 6, at: 10 },
    logo: { from: [-220, -80], rot: -7, at: 15 },
    wheels: { from: [260, 220], rot: 5, at: 19 },
    divider: { from: [-320, 0], rot: 0, at: 23 },
    cta: { from: [-160, 200], rot: -5, at: 27 },
    ghost: { from: [120, 220], rot: 4, at: 31 },
    stat1: { from: [-240, 260], rot: -6, at: 35 },
    stat2: { from: [0, 300], rot: 3, at: 39 },
    stat3: { from: [220, 280], rot: 6, at: 44 }
  };
  var MONO = FONT.mono;
  var BLOCKS = [
    { x: 120, y: 298, start: 58, style: { fontFamily: SERIF, fontSize: 112, fontWeight: 400, letterSpacing: "-0.025em", color: L.ink, lineHeight: 1 }, segs: [{ s: "Brand line." }] },
    { x: 120, y: 424, start: 66, style: { fontFamily: SERIF, fontSize: 112, fontWeight: 400, letterSpacing: "-0.025em", color: L.ink, lineHeight: 1, fontStyle: "italic" }, segs: [{ s: "Your line " }, { s: "here.", color: GOLD }] },
    { x: 196, y: 82, start: 76, style: { ...type(34, 700), fontFamily: BRAND.font, letterSpacing: "0.03em", color: L.ink }, segs: [{ s: BRAND.name }] },
    { x: 1104, y: 86, start: 79, style: { ...type(28, 500), color: L.ink2 }, segs: [{ s: "Shots" }] },
    { x: 1224, y: 86, start: 80, style: { ...type(28, 500), color: L.ink2 }, segs: [{ s: "Workbench" }] },
    { x: 1414, y: 86, start: 81, style: { ...type(28, 500), color: L.ink2 }, segs: [{ s: "Gallery" }] },
    { x: 1574, y: 86, w: 202, align: "center", start: 84, style: { ...type(28, 650), color: L.ink }, segs: [{ s: "Install" }] },
    { x: 120, y: 246, start: 86, style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, letterSpacing: "0.12em", color: GOLD }, segs: [{ s: "AGENT SKILL · BUILT FOR MOTION" }] },
    { x: 120, y: 604, start: 88, style: { ...type(36, 400), color: L.ink2 }, segs: [{ s: "Placeholder product copy, written for a brand." }] },
    { x: 120, y: 719, w: 320, align: "center", start: 92, style: { ...type(32, 650), color: "#16120a" }, segs: [{ s: "Make a promo" }] },
    { x: 466, y: 719, w: 320, align: "center", start: 95, style: { ...type(32, 550), color: L.ink }, segs: [{ s: "Watch the reel" }] },
    { x: 150, y: 862, start: 96, style: { ...type(56, 750), color: L.ink }, segs: [{ s: "1 prompt" }] },
    { x: 488, y: 862, start: 99, style: { ...type(56, 750), color: L.ink }, segs: [{ s: "2.5D" }] },
    { x: 826, y: 862, start: 102, style: { ...type(56, 750), color: L.ink }, segs: [{ s: "30 fps" }] },
    { x: 150, y: 934, start: 104, style: { fontFamily: MONO, fontSize: 22, letterSpacing: "0.12em", color: L.ink3 }, segs: [{ s: "TO A FULL PROMO" }] },
    { x: 488, y: 934, start: 106, style: { fontFamily: MONO, fontSize: 22, letterSpacing: "0.12em", color: L.ink3 }, segs: [{ s: "CAMERA MOVES" }] },
    { x: 826, y: 934, start: 108, style: { fontFamily: MONO, fontSize: 22, letterSpacing: "0.12em", color: L.ink3 }, segs: [{ s: "BEAT-SYNCED CUTS" }] },
    { x: 1196, y: 252, start: 110, style: { fontFamily: MONO, fontSize: 22, letterSpacing: "0.1em", color: alpha("#ffffff", 0.85) }, segs: [{ s: "SHOT 04 · DOLLY IN" }] },
    { x: 1160, y: 908, w: 213, align: "center", start: 112, style: { fontFamily: MONO, fontSize: 22, letterSpacing: "0.14em", color: L.ink2 }, segs: [{ s: "LIFT" }] },
    { x: 1373, y: 908, w: 214, align: "center", start: 113, style: { fontFamily: MONO, fontSize: 22, letterSpacing: "0.14em", color: L.ink2 }, segs: [{ s: "GAMMA" }] },
    { x: 1587, y: 908, w: 213, align: "center", start: 114, style: { fontFamily: MONO, fontSize: 22, letterSpacing: "0.14em", color: L.ink2 }, segs: [{ s: "GAIN" }] }
  ];
  var TEXT_END = 128;
  var CHAR_DUR = 16;
  var seedK = 0;
  var CHAR_PARAMS = BLOCKS.map((b) => b.segs.map((sg) => Array.from(sg.s, () => {
    const k = seedK++;
    return {
      dx: (rand(k) - 0.5) * 520,
      dy: (rand(k + 50) - 0.5) * 400,
      dz: -200 - rand(k + 99) * 560,
      rx: (rand(k + 7) - 0.5) * 340,
      ry: (rand(k + 13) - 0.5) * 380,
      rz: (rand(k + 23) - 0.5) * 240
    };
  })));
  var FlyBlock = ({ b, bi, frame }) => {
    const n = CHAR_PARAMS[bi].reduce((a, s) => a + s.length, 0);
    const step = Math.min(1.6, Math.max(0.35, (TEXT_END - b.start - CHAR_DUR) / n));
    let ci = 0;
    return __hf4.h("div", { style: {
      position: "absolute",
      left: b.x,
      top: b.y,
      width: b.w,
      textAlign: b.align,
      whiteSpace: "nowrap",
      ...b.style
    } }, b.segs.map((sg, si) => __hf4.h("span", { key: si, style: { color: sg.color, fontStyle: sg.italic ? "italic" : void 0 } }, Array.from(sg.s, (ch, k) => {
      const c = CHAR_PARAMS[bi][si][k];
      const ft = b.start + ci++ * step;
      const a = ramp(frame, ft, CHAR_DUR, EASE.snappy);
      const far = (1 - a) * (1 - a);
      const blur = far * (1 + -c.dz / 760 * 7);
      const glyph = ch === " " ? " " : ch;
      return __hf4.h("span", { key: k, style: {
        display: "inline-block",
        opacity: a > 0 ? Math.min(1, a * 1.8) : 0,
        filter: a > 0 && a < 1 && blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : void 0,
        transform: a >= 1 ? "none" : `perspective(900px) translate3d(${((1 - a) * c.dx).toFixed(1)}px,${((1 - a) * c.dy).toFixed(1)}px,${((1 - a) * c.dz).toFixed(1)}px) rotateX(${((1 - a) * c.rx).toFixed(1)}deg) rotateY(${((1 - a) * c.ry).toFixed(1)}deg) rotateZ(${((1 - a) * c.rz).toFixed(1)}deg)`
      } }, glyph);
    }))));
  };
  var PANEL = {
    background: "linear-gradient(180deg, #1d1e22 0%, #16171a 100%)",
    border: "1px solid rgba(255,255,255,0.09)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07), 0 2px 4px rgba(0,0,0,0.5), 0 30px 60px -24px rgba(0,0,0,0.85)"
  };
  var FilmStill = ({ graded }) => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      inset: 0,
      filter: graded ? "saturate(1.15) contrast(1.08)" : "saturate(0.12) contrast(0.62) brightness(1.18)",
      background: "linear-gradient(180deg, #1c2a3a 0%, #6b5a5a 38%, #e09a52 60%, #f2c27a 66%, #3a2a22 67%, #1a1410 100%)"
    } },
    __hf4.h("div", { style: { position: "absolute", left: 300, top: 196, width: 120, height: 120, borderRadius: 60, background: "radial-gradient(circle, #fff1cf 0%, #ffd58a 45%, rgba(255,190,110,0) 72%)" } }),
    __hf4.h(
      "svg",
      { width: 640, height: 500, viewBox: "0 0 640 500", style: { position: "absolute", left: 0, top: 0 } },
      __hf4.h("path", { d: "M0 300 L80 262 L150 284 L240 236 L330 276 L420 244 L520 280 L640 250 L640 340 L0 340 Z", fill: "#7a5040", opacity: 0.7 }),
      __hf4.h("path", { d: "M0 322 L110 292 L210 314 L300 286 L400 318 L500 296 L640 318 L640 340 L0 340 Z", fill: "#4a3028" }),
      __hf4.h("rect", { x: 0, y: 334, width: 640, height: 166, fill: `url(#water${graded ? "g" : "l"})` }),
      __hf4.h(
        "defs",
        null,
        __hf4.h(
          "linearGradient",
          { id: `water${graded ? "g" : "l"}`, x1: "0", y1: "0", x2: "0", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: "#c47a3c" }),
          __hf4.h("stop", { offset: "0.25", stopColor: "#4a3226" }),
          __hf4.h("stop", { offset: "1", stopColor: "#120d0a" })
        )
      ),
      Array.from({ length: 7 }, (_, i) => __hf4.h("rect", { key: i, x: 338 - i * 6, y: 346 + i * 18, width: 44 + i * 12, height: 3, rx: 1.5, fill: "#ffd9a0", opacity: 0.55 - i * 0.07 }))
    )
  );
  var Wheel = ({ cx, hue, dot, k }) => __hf4.h(
    "div",
    { style: { position: "absolute", left: cx - 74, top: 0, width: 148, height: 148 } },
    __hf4.h("div", { style: {
      position: "absolute",
      inset: 0,
      borderRadius: "50%",
      background: `conic-gradient(from 90deg, #c95a5a, #c9b25a, #5ac97a, #5ab2c9, #6a5ac9, #c95ab2, #c95a5a)`,
      opacity: 0.55,
      WebkitMaskImage: "radial-gradient(circle, transparent 54%, #000 56%, #000 70%, transparent 71%)",
      maskImage: "radial-gradient(circle, transparent 54%, #000 56%, #000 70%, transparent 71%)"
    } }),
    __hf4.h("div", { style: { position: "absolute", inset: 26, borderRadius: "50%", background: "radial-gradient(circle, #2a2b30 0%, #1a1b1f 100%)", border: "1px solid rgba(255,255,255,0.08)" } }),
    __hf4.h("div", { style: { position: "absolute", left: 74 + dot[0] * k - 9, top: 74 + dot[1] * k - 9, width: 18, height: 18, borderRadius: 9, background: hue, boxShadow: `0 0 0 3px rgba(0,0,0,0.5), 0 0 12px ${hue}` } })
  );
  var AssembleThenTypeFlyin = () => {
    const frame = useCurrentFrame3();
    const shellAt = (s, f) => {
      const a = ramp(f, s.at, SHELL_DUR, EASE.overshoot);
      return { x: (1 - a) * s.from[0], y: (1 - a) * s.from[1], r: (1 - ramp(f, s.at, SHELL_DUR + 4, EASE.snappy)) * s.rot };
    };
    const shelled = (s, style, children) => {
      if (frame < s.at)
        return null;
      const p = shellAt(s, frame);
      const p0 = shellAt(s, frame - 0.5);
      const p1 = shellAt(s, frame + 0.5);
      const op = Math.min(1, ramp(frame, s.at, 6, EASE.out) * 1.2);
      return __hf4.h(
        SpeedBlur,
        { vx: p1.x - p0.x, vy: p1.y - p0.y, amount: 0.32, max: 18 },
        __hf4.h("div", { style: { position: "absolute", opacity: op, transform: `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${p.r.toFixed(2)}deg)`, ...style } }, children)
      );
    };
    const guides = 1 - 0.75 * ramp(frame, 48, 14, EASE.out);
    const ctaOn = ramp(frame, 118, 14, EASE.out);
    const wipe = ramp(frame, 124, 22, EASE.swift);
    const push = 1 + 0.015 * ramp(frame, 120, 48, EASE.smooth);
    return __hf4.h(
      "div",
      { style: { width: 1920, height: 1080, position: "relative", overflow: "hidden", fontFamily: FONT.sans, background: L.bg[2] } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.3, y: 0.05 }, fill: { x: 0.85, y: 0.55 }, intensity: 0.75, breathe: 0.3 },
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, opacity: guides } },
          Array.from({ length: 13 }, (_, i) => __hf4.h("div", { key: i, style: { position: "absolute", left: 120 + i * 140, top: 0, width: 1, height: 1080, background: "rgba(255,255,255,0.045)" } })),
          [64, 220, 600, 840, 990].map((y) => __hf4.h("div", { key: y, style: { position: "absolute", left: 0, top: y, width: 1920, height: 1, background: "rgba(255,255,255,0.04)" } }))
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: "50% 50%" } },
        shelled(SH.nav, { ...PANEL, left: 120, top: 64, width: 1680, height: 80, borderRadius: 24, background: "linear-gradient(180deg, rgba(40,41,46,0.75), rgba(26,27,30,0.75))" }, __hf4.h("div", { style: {
          position: "absolute",
          right: 12,
          top: 12,
          width: 202,
          height: 56,
          borderRadius: 16,
          boxSizing: "border-box",
          border: "1px solid rgba(255,255,255,0.14)",
          background: "rgba(255,255,255,0.05)"
        } })),
        shelled(
          SH.logo,
          { left: 140, top: 84, width: 40, height: 40 },
          // 品牌标志（镜刻）：作为一件无字骨架件飞入，暗底反白版
          __hf4.h(ShotcraftMark, { size: 40, tone: "dark" })
        ),
        shelled(SH.card, { ...PANEL, left: 1160, top: 220, width: 640, height: 760, borderRadius: 30, overflow: "hidden" }, __hf4.h(
          __hf4.Fragment,
          null,
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 0, top: 0, width: 640, height: 500, overflow: "hidden" } },
            __hf4.h(FilmStill, { graded: false }),
            __hf4.h(
              "div",
              { style: { position: "absolute", inset: 0, clipPath: `inset(0 ${((1 - wipe) * 100).toFixed(2)}% 0 0)` } },
              __hf4.h(FilmStill, { graded: true })
            ),
            wipe > 0 && wipe < 1 && __hf4.h("div", { style: { position: "absolute", top: 0, bottom: 0, left: wipe * 640 - 1, width: 2, background: GOLD, boxShadow: `0 0 18px ${alpha(GOLD, 0.9)}` } }),
            __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0))" } })
          ),
          __hf4.h("div", { style: { position: "absolute", left: 0, top: 500, width: 640, height: 1, background: "rgba(255,255,255,0.08)" } })
        )),
        shelled(SH.wheels, { left: 1160, top: 744, width: 640, height: 150 }, __hf4.h(
          __hf4.Fragment,
          null,
          __hf4.h(Wheel, { cx: 106, hue: "#7fb2ff", dot: [-16, 22], k: wipe }),
          __hf4.h(Wheel, { cx: 320, hue: "#f2d9a8", dot: [12, -10], k: wipe }),
          __hf4.h(Wheel, { cx: 534, hue: GOLD, dot: [24, -20], k: wipe })
        )),
        shelled(SH.divider, { left: 120, top: 572, width: 980, height: 1, background: `linear-gradient(90deg, rgba(255,255,255,0.22), rgba(255,255,255,0))` }),
        shelled(SH.cta, {
          left: 120,
          top: 700,
          width: 320,
          height: 80,
          borderRadius: 40,
          boxSizing: "border-box",
          border: `1.5px solid ${alpha(GOLD, 0.5 + 0.5 * ctaOn)}`,
          background: `linear-gradient(180deg, ${alpha("#f0d6a2", 0.06 + 0.94 * ctaOn)}, ${alpha(GOLD, 0.04 + 0.96 * ctaOn)})`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,${(0.1 + 0.35 * ctaOn).toFixed(2)}), 0 16px 40px -14px ${alpha(GOLD, 0.55 * ctaOn)}`
        }),
        shelled(SH.ghost, { left: 466, top: 700, width: 320, height: 80, borderRadius: 40, boxSizing: "border-box", border: "1.5px solid rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.03)" }),
        ["stat1", "stat2", "stat3"].map((k, i) => __hf4.h(React4.Fragment, { key: k }, shelled(SH[k], { ...PANEL, left: 120 + i * 338, top: 836, width: 314, height: 144, borderRadius: 22 }))),
        BLOCKS.map((b, bi) => {
          const text = bi === 9 ? { ...b, style: { ...b.style, color: ctaOn > 0.5 ? "#16120a" : "#f0d6a2" } } : b;
          return __hf4.h(FlyBlock, { key: bi, b: text, bi, frame });
        })
      )
    );
  };

  window.HFScene = AssembleThenTypeFlyin;
})();
