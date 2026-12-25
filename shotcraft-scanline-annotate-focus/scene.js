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
  var rgb = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var r1 = (x) => Math.round(x * 10) / 10;
  var softShadow = (elevation, opts = {}) => {
    const e = Math.max(0, elevation);
    const c = rgb(opts.color ?? "#10121a");
    const s = opts.strength ?? 1;
    const contactA = 0.12 * s / (1 + e / 24);
    const ambientA = (0.08 + Math.min(e, 64) / 64 * 0.22) * s;
    return `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), 0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`;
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
  var SCANLINE_ANNOTATE_FOCUS_DURATION = 150;
  var L = LOOKS.sand;
  var MACHINE = "#2b4fd8";
  var TERRA = L.accent;
  var MONO = FONT.mono;
  var WX = 180;
  var WY = 168;
  var WW = 1560;
  var WH = 840;
  var CHROME = 52;
  var SCAN0 = 6;
  var SCAN1 = 80;
  var Y0 = -20;
  var Y1 = 860;
  var scanY = (f) => Y0 + (Y1 - Y0) * Math.min(1, Math.max(0, (f - SCAN0) / (SCAN1 - SCAN0)));
  var frameAtY = (y) => SCAN0 + (y - Y0) / (Y1 - Y0) * (SCAN1 - SCAN0);
  var TARGETS = (() => {
    const ts = [
      { key: "logo", x: 48, y: 64, w: 344, h: 66, head: "LOGO", detail: "Brand", tag: "right", ft: 0 },
      { key: "nav", x: 1e3, y: 64, w: 512, h: 66, head: "NAV", detail: "4 items", tag: "belowRight", ft: 0 },
      { key: "h1", x: 48, y: 222, w: 722, h: 262, head: "H1", detail: "Grotesk 850 · −4%", tag: "above", ft: 0 },
      { key: "cta", x: 48, y: 632, w: 408, h: 88, head: "CTA", detail: "#C4552D", tag: "right", ft: 0 },
      { key: "hero", x: 892, y: 216, w: 620, h: 532, head: "HERO", detail: "Sample film", tag: "below", ft: 0 },
      { key: "palette", x: 48, y: 756, w: 220, h: 66, head: "PALETTE", detail: "4 swatches", tag: "right", ft: 0 }
    ];
    let prev = -99;
    for (const t of [...ts].sort((a, b) => a.y + a.h - (b.y + b.h))) {
      t.ft = Math.max(frameAtY(t.y + t.h), prev + 4);
      prev = t.ft;
    }
    return ts;
  })();
  var LAST_FIRE = Math.max(...TARGETS.map((t) => t.ft));
  var Vase = () => __hf4.h(
    "svg",
    { width: 620, height: 580, viewBox: "0 0 620 580", style: { position: "absolute", left: 0, top: 0 } },
    __hf4.h(
      "defs",
      null,
      __hf4.h(
        "linearGradient",
        { id: "haf-vase", x1: "0", x2: "1", y1: "0", y2: "0" },
        __hf4.h("stop", { offset: "0", stopColor: "#7d3418" }),
        __hf4.h("stop", { offset: "0.3", stopColor: "#c45a31" }),
        __hf4.h("stop", { offset: "0.46", stopColor: "#e9925f" }),
        __hf4.h("stop", { offset: "0.62", stopColor: "#c2552c" }),
        __hf4.h("stop", { offset: "1", stopColor: "#6e2c13" })
      ),
      __hf4.h(
        "linearGradient",
        { id: "haf-bowl", x1: "0", x2: "1", y1: "0", y2: "0" },
        __hf4.h("stop", { offset: "0", stopColor: "#a99a83" }),
        __hf4.h("stop", { offset: "0.4", stopColor: "#f3ece1" }),
        __hf4.h("stop", { offset: "0.7", stopColor: "#ddd1bf" }),
        __hf4.h("stop", { offset: "1", stopColor: "#8f8069" })
      ),
      __hf4.h(
        "radialGradient",
        { id: "haf-shadow", cx: "0.5", cy: "0.5", r: "0.5" },
        __hf4.h("stop", { offset: "0", stopColor: "#5a3a1c", stopOpacity: "0.38" }),
        __hf4.h("stop", { offset: "1", stopColor: "#5a3a1c", stopOpacity: "0" })
      ),
      __hf4.h(
        "clipPath",
        { id: "haf-clip" },
        __hf4.h("path", { d: "M228 118 C226 150 214 168 196 196 C150 262 142 336 168 398 C186 444 214 466 268 468 C322 466 350 444 368 398 C394 336 386 262 340 196 C322 168 310 150 308 118 Z" })
      ),
      __hf4.h(
        "linearGradient",
        { id: "haf-glaze", x1: "0", x2: "0", y1: "0", y2: "1" },
        __hf4.h("stop", { offset: "0", stopColor: "#fff", stopOpacity: "0.18" }),
        __hf4.h("stop", { offset: "0.25", stopColor: "#fff", stopOpacity: "0" })
      )
    ),
    __hf4.h("ellipse", { cx: 268, cy: 470, rx: 150, ry: 22, fill: "url(#haf-shadow)" }),
    __hf4.h("ellipse", { cx: 452, cy: 478, rx: 98, ry: 15, fill: "url(#haf-shadow)" }),
    __hf4.h("path", { d: "M228 118 C226 150 214 168 196 196 C150 262 142 336 168 398 C186 444 214 466 268 468 C322 466 350 444 368 398 C394 336 386 262 340 196 C322 168 310 150 308 118 Z", fill: "url(#haf-vase)" }),
    __hf4.h("path", { d: "M228 118 C226 150 214 168 196 196 C150 262 142 336 168 398 C186 444 214 466 268 468 C322 466 350 444 368 398 C394 336 386 262 340 196 C322 168 310 150 308 118 Z", fill: "url(#haf-glaze)" }),
    __hf4.h("ellipse", { cx: 268, cy: 118, rx: 40, ry: 9, fill: "#5e260f" }),
    __hf4.h("ellipse", { cx: 268, cy: 116, rx: 40, ry: 8, fill: "none", stroke: "#e7a073", strokeWidth: 2, opacity: 0.7 }),
    __hf4.h("g", { clipPath: "url(#haf-clip)" }, [176, 222, 270, 320, 370, 420].map((y, i) => __hf4.h("path", { key: i, d: `M60 ${y} Q268 ${y + 14} 476 ${y}`, fill: "none", stroke: "#3e1608", strokeWidth: 1.6, opacity: 0.09 }))),
    __hf4.h("path", { d: "M232 210 C214 262 206 330 222 400", fill: "none", stroke: "#ffd2b0", strokeWidth: 6, strokeLinecap: "round", opacity: 0.28 }),
    __hf4.h("path", { d: "M362 402 C366 452 404 478 452 478 C500 478 538 452 542 402 Z", fill: "url(#haf-bowl)" }),
    __hf4.h("ellipse", { cx: 452, cy: 402, rx: 90, ry: 14, fill: "#efe6d8" }),
    __hf4.h("ellipse", { cx: 452, cy: 404, rx: 78, ry: 9, fill: "#cdbfa9" })
  );
  var Page = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "#f8f2e9", fontFamily: FONT.sans, color: L.ink } },
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 0, top: 0, width: WW, height: CHROME, background: "#efe7db", borderBottom: `1px solid ${L.line}` } },
      [0, 1, 2].map((i) => __hf4.h("div", { key: i, style: { position: "absolute", left: 24 + i * 22, top: 20, width: 12, height: 12, borderRadius: 6, background: alpha(L.ink, 0.16) } })),
      __hf4.h("div", { style: { position: "absolute", left: WW / 2 - 260, top: 11, width: 520, height: 30, borderRadius: 8, background: alpha("#ffffff", 0.7), border: `1px solid ${L.line}`, font: `500 18px ${MONO}`, color: L.ink3, display: "flex", alignItems: "center", justifyContent: "center" } }, BRAND.repo)
    ),
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 57, top: 70, display: "flex", alignItems: "center", gap: 12 } },
      __hf4.h(ShotcraftMark, { size: 56, tone: "light" }),
      __hf4.h("div", { style: { font: `700 34px ${BRAND.font}`, letterSpacing: "0.01em", color: BRAND.ink, whiteSpace: "nowrap" } }, BRAND.name)
    ),
    __hf4.h(
      "div",
      { style: { position: "absolute", right: 64, top: 84, display: "flex", gap: 46, font: `550 28px ${FONT.sans}`, color: L.ink2, letterSpacing: "-0.01em" } },
      __hf4.h("span", null, "Recipes"),
      __hf4.h("span", null, "Gallery"),
      __hf4.h("span", null, "Docs"),
      __hf4.h("span", { style: { color: L.ink } }, "Source")
    ),
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 60, top: 236, font: `850 120px ${FONT.sans}`, letterSpacing: "-0.045em", lineHeight: 1, whiteSpace: "nowrap" } },
      "Your product,",
      __hf4.h("br", null),
      "in ",
      __hf4.h("span", { style: { color: TERRA } }, "motion.")
    ),
    __hf4.h("div", { style: { position: "absolute", left: 64, top: 512, width: 700, font: `450 34px ${FONT.sans}`, lineHeight: 1.36, color: L.ink2, letterSpacing: "-0.012em" } }, "Placeholder product copy, written for a brand. From idea to launch."),
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 64, top: 644, height: 64, padding: "0 34px", borderRadius: 32, background: TERRA, color: L.onAccent, display: "flex", alignItems: "center", gap: 14, font: `650 30px ${FONT.sans}`, letterSpacing: "-0.01em", boxShadow: `0 10px 24px -10px ${alpha("#7a2a10", 0.55)}, inset 0 1px 0 rgba(255,255,255,0.25)` } },
      "Render a launch film ",
      __hf4.h("span", { style: { fontWeight: 500 } }, "→")
    ),
    __hf4.h("div", { style: { position: "absolute", left: 64, top: 768, display: "flex", alignItems: "center", gap: 12 } }, ["#ebe5da", "#5d6c4f", TERRA, "#d6c3a5"].map((c, i) => __hf4.h("div", { key: i, style: { width: 42, height: 42, borderRadius: 21, background: `radial-gradient(circle at 35% 30%, ${alpha("#ffffff", 0.45)}, ${alpha("#ffffff", 0)} 55%), ${c}`, boxShadow: `inset 0 0 0 1px ${alpha(L.ink, 0.12)}` } }))),
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 900, top: 224, width: 604, height: 516, borderRadius: 22, overflow: "hidden", background: "linear-gradient(180deg, #ecdcc7 0%, #e2cbae 62%, #d4b896 62.2%, #cdb08c 100%)" } },
      __hf4.h("div", { style: { position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 55% at 70% 18%, rgba(255,248,236,0.75) 0%, rgba(255,248,236,0) 70%)" } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: -8, top: -24 } },
        __hf4.h(Vase, null)
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 28, bottom: 26, padding: "10px 18px", borderRadius: 14, background: alpha("#fbf6ef", 0.86), font: `600 24px ${FONT.sans}`, color: L.ink, letterSpacing: "-0.01em" } },
        "▶ Tide Vase launch film ",
        __hf4.h("span", { style: { color: L.ink3, fontWeight: 500 } }, "· 0:30")
      )
    )
  );
  var Bracket = ({ t, frame }) => {
    const f = frame - t.ft;
    if (f < 0)
      return null;
    const s = springAt(frame, t.ft, { damping: 15, stiffness: 210 });
    const pad = 76 * (1 - s);
    const op = Math.min(1, f / 3);
    const arm = 40 - 14 * ramp(frame, t.ft + 3, 12, EASE.out);
    const flash = ramp(frame, t.ft + 3, 3, EASE.out) * (1 - ramp(frame, t.ft + 6, 12, EASE.out));
    const x = t.x - pad;
    const y = t.y - pad;
    const w = t.w + pad * 2;
    const h = t.h + pad * 2;
    const d = [
      `M${x} ${y + arm}V${y}H${x + arm}`,
      `M${x + w - arm} ${y}H${x + w}V${y + arm}`,
      `M${x + w} ${y + h - arm}V${y + h}H${x + w - arm}`,
      `M${x + arm} ${y + h}H${x}V${y + h - arm}`
    ].join("");
    return __hf4.h(
      __hf4.Fragment,
      null,
      __hf4.h("div", { style: { position: "absolute", left: t.x, top: t.y, width: t.w, height: t.h, borderRadius: 6, background: alpha(MACHINE, 0.075 * flash), boxShadow: `inset 0 0 0 2px ${alpha(MACHINE, 0.4 * flash)}` } }),
      __hf4.h(
        "svg",
        { width: WW, height: WH, style: { position: "absolute", left: 0, top: 0, overflow: "visible", opacity: op } },
        __hf4.h("path", { d, fill: "none", stroke: MACHINE, strokeWidth: 3.5, strokeLinecap: "round", strokeLinejoin: "round" })
      )
    );
  };
  var TAG_H = 50;
  var CHAR_W = 0.6 * 32;
  var tagWidth = (t) => Math.round((t.head.length + 3 + t.detail.length) * CHAR_W + 34);
  var Label = ({ t, frame }) => {
    const s0 = t.ft + 5;
    if (frame < s0)
      return null;
    const rise = ramp(frame, s0, 12, EASE.out);
    const pop = ramp(frame, s0, 4, EASE.out);
    const full = `${t.head} · ${t.detail}`;
    const typedF = Math.min(full.length, (frame - s0) * 2.2 + 1);
    const typed = Math.floor(typedF);
    const w = tagWidth(t);
    const wNow = Math.min(w, typedF * CHAR_W + 34);
    const typing = typed < full.length;
    let x = t.x;
    let y = t.y;
    if (t.tag === "right") {
      x = t.x + t.w + 16;
      y = t.y + (t.h - TAG_H) / 2;
    }
    if (t.tag === "above") {
      x = t.x;
      y = t.y - TAG_H - 10;
    }
    if (t.tag === "below") {
      x = t.x;
      y = t.y + t.h + 12;
    }
    if (t.tag === "belowRight") {
      x = t.x + t.w - w;
      y = t.y + t.h + 10;
    }
    const head = full.slice(0, Math.min(typed, t.head.length));
    const rest = typed > t.head.length ? full.slice(t.head.length, typed) : "";
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        left: t.tag === "belowRight" ? x + w - wNow : x,
        top: y,
        width: wNow,
        height: TAG_H,
        borderRadius: 10,
        background: MACHINE,
        boxShadow: `0 10px 22px -10px ${alpha("#0c1a5a", 0.55)}, inset 0 1px 0 rgba(255,255,255,0.22)`,
        opacity: pop,
        overflow: "hidden",
        transform: `translateY(${((1 - rise) * 8).toFixed(2)}px)`,
        display: "flex",
        alignItems: "center",
        paddingLeft: 17,
        boxSizing: "border-box",
        font: `600 32px ${MONO}`,
        letterSpacing: 0,
        whiteSpace: "pre",
        color: "#ffffff"
      } },
      __hf4.h("span", { style: { fontWeight: 750 } }, head),
      __hf4.h("span", { style: { color: "rgba(255,255,255,0.78)", fontWeight: 500 } }, rest),
      typing && __hf4.h("span", { style: { display: "inline-block", width: 14, height: 30, marginLeft: 2, background: "rgba(255,255,255,0.85)" } })
    );
  };
  var ScanlineAnnotateFocus = () => {
    const frame = useCurrentFrame3();
    const ly = scanY(frame);
    const lineOn = ramp(frame, SCAN0 - 4, 5, EASE.out) * (1 - ramp(frame, SCAN1, 8, EASE.exit));
    const fired = TARGETS.filter((t) => frame >= t.ft).length;
    const done = ramp(frame, LAST_FIRE + 8, 8, EASE.out);
    const push = 1 + 0.035 * ramp(frame, 0, SCANLINE_ANNOTATE_FOCUS_DURATION, EASE.swift);
    const statusIn = ramp(frame, 0, 10, EASE.out);
    const scanProg = Math.min(1, Math.max(0, (frame - SCAN0) / (SCAN1 - SCAN0)));
    return __hf4.h(
      AbsoluteFill,
      null,
      __hf4.h(Stage, { look: L, keyLight: { x: 0.3, y: 0.05 }, fill: { x: 0.9, y: 0.95 }, vignette: 0.2 }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: "50% 54%" } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: WX, top: 84, width: WW, height: 48, opacity: statusIn, font: `600 30px ${MONO}`, color: L.ink, display: "flex", alignItems: "center" } },
          __hf4.h("div", { style: { width: 14, height: 14, borderRadius: 7, marginRight: 16, background: done > 0.5 ? MACHINE : alpha(MACHINE, 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame / 3))), boxShadow: `0 0 0 6px ${alpha(MACHINE, 0.12)}` } }),
          __hf4.h("span", { style: { color: done > 0.5 ? MACHINE : L.ink, letterSpacing: "0.06em" } }, done > 0.5 ? "BRAND READ" : "READING"),
          __hf4.h("span", { style: { color: L.ink3, marginLeft: 18, fontWeight: 500 } }, BRAND.name),
          __hf4.h(
            "div",
            { style: { marginLeft: "auto", display: "flex", alignItems: "center", gap: 20 } },
            __hf4.h(
              "div",
              { style: { width: 220, height: 6, borderRadius: 3, background: alpha(L.ink, 0.1), overflow: "hidden" } },
              __hf4.h("div", { style: { width: `${(scanProg * 100).toFixed(2)}%`, height: "100%", background: MACHINE, borderRadius: 3 } })
            ),
            __hf4.h(
              "span",
              { style: { fontVariantNumeric: "tabular-nums", letterSpacing: "0.04em" } },
              __hf4.h("span", { style: { color: L.ink3, fontWeight: 500 } }, "SIGNALS "),
              __hf4.h("span", { style: { color: fired === TARGETS.length ? MACHINE : L.ink } }, String(fired).padStart(2, "0")),
              __hf4.h(
                "span",
                { style: { color: L.ink3 } },
                " / ",
                String(TARGETS.length).padStart(2, "0")
              )
            )
          )
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: WX, top: WY, width: WW, height: WH, borderRadius: 20, overflow: "hidden", boxShadow: `${softShadow(30, { color: L.shadow, strength: 1.1 })}, 0 0 0 1px ${alpha(L.ink, 0.08)}` } },
          __hf4.h(Page, null),
          lineOn > 0.01 && __hf4.h(
            __hf4.Fragment,
            null,
            __hf4.h("div", { style: {
              position: "absolute",
              left: 0,
              width: WW,
              top: ly - 140,
              height: 140,
              opacity: lineOn,
              background: `linear-gradient(180deg, ${alpha(MACHINE, 0)} 0%, ${alpha(MACHINE, 0.05)} 60%, ${alpha(MACHINE, 0.13)} 100%)`
            } }),
            __hf4.h("div", { style: {
              position: "absolute",
              left: 0,
              width: WW,
              top: ly - 90,
              height: 90,
              opacity: lineOn * 0.8,
              backgroundImage: `radial-gradient(circle, ${alpha(MACHINE, 0.55)} 1.3px, transparent 1.9px)`,
              backgroundSize: "18px 18px",
              backgroundPosition: "0 0",
              WebkitMaskImage: "linear-gradient(180deg, transparent, #000)",
              maskImage: "linear-gradient(180deg, transparent, #000)"
            } }),
            __hf4.h("div", { style: {
              position: "absolute",
              left: 0,
              width: WW,
              top: ly - 1.5,
              height: 3,
              opacity: lineOn,
              background: MACHINE,
              boxShadow: `0 0 10px ${alpha(MACHINE, 0.55)}, 0 0 28px ${alpha(MACHINE, 0.3)}`
            } })
          )
        ),
        lineOn > 0.01 && __hf4.h(
          "div",
          { style: { opacity: lineOn } },
          __hf4.h(
            "svg",
            { width: 22, height: 26, viewBox: "0 0 22 26", style: { position: "absolute", left: WX - 30, top: WY + ly - 13 } },
            __hf4.h("path", { d: "M2 2 L20 13 L2 24 Z", fill: MACHINE })
          ),
          __hf4.h(
            "svg",
            { width: 22, height: 26, viewBox: "0 0 22 26", style: { position: "absolute", left: WX + WW + 8, top: WY + ly - 13 } },
            __hf4.h("path", { d: "M20 2 L2 13 L20 24 Z", fill: MACHINE })
          ),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: WX - 150, top: WY + ly - 14, width: 112, textAlign: "right", font: `600 22px ${MONO}`, color: MACHINE, fontVariantNumeric: "tabular-nums" } },
            "Y ",
            String(Math.max(0, Math.round(ly))).padStart(4, "0")
          )
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: WX, top: WY, width: WW, height: WH } },
          TARGETS.map((t) => __hf4.h(Bracket, { key: t.key, t, frame })),
          TARGETS.map((t) => __hf4.h(Label, { key: t.key, t, frame }))
        )
      )
    );
  };

  window.HFScene = ScanlineAnnotateFocus;
})();
