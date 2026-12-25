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
  var INVISIBLE_CUT_DURATION = 110;
  var S = LOOKS.sand;
  var PAD = 120;
  var PRESS = 24;
  var SW_START = 32;
  var SW_END = 46;
  var CUT = 39;
  var SOFT = 340;
  var CORE = 2600;
  var OCC_W = CORE + SOFT * 2;
  var B_SHIFT = 40;
  var SWEEP_EASE = bezier(0.3, 0, 0.7, 1);
  var occX = (f) => mix(1940, -OCC_W - 20, ramp(f, SW_START, SW_END - SW_START, SWEEP_EASE));
  var Dunes = ({ w, h, f, id }) => {
    const breathe = 1 + 0.04 * Math.sin(f / 16);
    return __hf4.h(
      "svg",
      { width: w, height: h, viewBox: "0 0 860 760", preserveAspectRatio: "xMidYMid slice", style: { position: "absolute", inset: 0 } },
      __hf4.h(
        "defs",
        null,
        __hf4.h(
          "linearGradient",
          { id: `sky${id}`, x1: "0", y1: "0", x2: "0", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: "#d98a5c" }),
          __hf4.h("stop", { offset: "0.4", stopColor: "#eeae78" }),
          __hf4.h("stop", { offset: "0.6", stopColor: "#f8d2a0" })
        ),
        __hf4.h(
          "radialGradient",
          { id: `sun${id}`, cx: "0.5", cy: "0.5", r: "0.5" },
          __hf4.h("stop", { offset: "0", stopColor: "#ffe6bf", stopOpacity: 0.85 }),
          __hf4.h("stop", { offset: "0.4", stopColor: "#ffd9a6", stopOpacity: 0.45 }),
          __hf4.h("stop", { offset: "1", stopColor: "#ffd9a6", stopOpacity: 0 })
        ),
        __hf4.h(
          "linearGradient",
          { id: `d1${id}`, x1: "0", y1: "0", x2: "1", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: "#e09a63" }),
          __hf4.h("stop", { offset: "1", stopColor: "#c8743f" })
        ),
        __hf4.h(
          "linearGradient",
          { id: `d2${id}`, x1: "0", y1: "0", x2: "1", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: "#c76b38" }),
          __hf4.h("stop", { offset: "1", stopColor: "#9c4724" })
        ),
        __hf4.h(
          "linearGradient",
          { id: `d3${id}`, x1: "0", y1: "0", x2: "1", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: "#8f3f1f" }),
          __hf4.h("stop", { offset: "1", stopColor: "#5e2611" })
        ),
        __hf4.h(
          "linearGradient",
          { id: `sh${id}`, x1: "0", y1: "0", x2: "0", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: "#3a160a", stopOpacity: 0 }),
          __hf4.h("stop", { offset: "0.6", stopColor: "#3a160a", stopOpacity: 0 }),
          __hf4.h("stop", { offset: "1", stopColor: "#3a160a", stopOpacity: 0.35 })
        )
      ),
      __hf4.h("rect", { width: 860, height: 760, fill: `url(#sky${id})` }),
      __hf4.h("circle", { cx: 560, cy: 400, r: 190 * breathe, fill: `url(#sun${id})`, opacity: 0.95 }),
      __hf4.h("circle", { cx: 560, cy: 400, r: 56, fill: "#fffbf2" }),
      __hf4.h("path", { d: "M0 440 C 140 400 260 420 380 440 C 520 462 640 410 860 420 L860 760 L0 760 Z", fill: `url(#d1${id})` }),
      __hf4.h("path", { d: "M0 540 C 120 470 230 460 330 500 C 430 540 520 470 640 486 C 740 498 800 530 860 520 L860 760 L0 760 Z", fill: `url(#d2${id})` }),
      __hf4.h("path", { d: "M0 540 C 120 470 230 460 330 500 C 430 540 520 470 640 486", fill: "none", stroke: "#f3b27a", strokeWidth: 3, opacity: 0.55 }),
      __hf4.h("path", { d: "M0 650 C 160 590 300 600 430 640 C 560 680 700 600 860 620 L860 760 L0 760 Z", fill: `url(#d3${id})` }),
      [0, 1, 2].map((i) => __hf4.h(
        "g",
        { key: i, transform: `translate(${196 + i * 46} ${598 - i * 4})` },
        __hf4.h("path", { d: "M0 0 L 18 -26 L 36 0 Z", fill: "#3b1a0c" }),
        __hf4.h("circle", { cx: 18, cy: -6, r: 3.2, fill: "#ffd38a", opacity: 0.9 })
      )),
      __hf4.h("rect", { width: 860, height: 760, fill: `url(#sh${id})` })
    );
  };
  var PageA = ({ f }) => {
    const down = ramp(f, PRESS, 4, EASE.out) * (1 - ramp(f, PRESS + 5, 8, EASE.out));
    const reserving = f >= PRESS + 4;
    return __hf4.h(
      __hf4.Fragment,
      null,
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: PAD,
          top: 160,
          width: 860,
          height: 760,
          borderRadius: 36,
          overflow: "hidden",
          boxShadow: `0 2px 4px ${alpha(S.shadow, 0.12)}, 0 40px 90px -30px ${alpha(S.shadow, 0.45)}`
        } },
        __hf4.h(Dunes, { w: 860, h: 760, f, id: "a" }),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 32,
            top: 32,
            height: 60,
            padding: "0 24px",
            borderRadius: 30,
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "rgba(255,248,238,0.86)",
            boxShadow: `0 8px 24px -8px ${alpha(S.shadow, 0.4)}`,
            ...type(30, 650),
            color: S.ink
          } },
          __hf4.h(ShotcraftMark, { size: 34, tone: "light" }),
          " Shot 03 ",
          __hf4.h("span", { style: { color: S.ink2, fontWeight: 500 } }, "· Golden hour")
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 1064, top: 176, width: 736 } },
        __hf4.h("div", { style: { ...type(28, 700, { caps: true }), letterSpacing: "0.14em", color: S.accent } }, "Launch film · Final cut"),
        __hf4.h(
          "div",
          { style: { fontFamily: SERIF, fontSize: 92, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.025em", color: S.ink, marginTop: 26 } },
          "Start the work.",
          __hf4.h("br", null),
          "Let the ",
          __hf4.h("i", { style: { color: S.accent } }, "agent"),
          __hf4.h("br", null),
          "shoot it."
        ),
        __hf4.h("div", { style: { display: "flex", marginTop: 44, borderTop: `1.5px solid ${S.line}`, borderBottom: `1.5px solid ${S.line}` } }, [["Shots", "12 cuts"], ["Length", "0:45 · 30fps"]].map(([k, v], i) => __hf4.h(
          "div",
          { key: k, style: { flex: 1, padding: "22px 0", paddingLeft: i ? 32 : 0, borderLeft: i ? `1.5px solid ${S.line}` : void 0 } },
          __hf4.h("div", { style: { ...type(26, 600, { caps: true }), letterSpacing: "0.1em", color: S.ink3 } }, k),
          __hf4.h("div", { style: { ...type(40, 600), color: S.ink, marginTop: 6 } }, v)
        ))),
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "baseline", gap: 16, marginTop: 34 } },
          __hf4.h("span", { style: { ...type(76, 700), color: S.ink } }, "1080p"),
          __hf4.h("span", { style: { ...type(32, 500), color: S.ink2 } }, "h264 · beat-synced SFX")
        ),
        __hf4.h(
          "div",
          { style: {
            marginTop: 34,
            height: 116,
            borderRadius: 58,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            background: `linear-gradient(180deg, #d0643a 0%, ${S.accent} 100%)`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 ${mix(18, 6, down)}px ${mix(40, 16, down)}px -12px ${alpha("#8a3414", 0.55)}`,
            transform: `scale(${(1 - 0.04 * down).toFixed(4)})`,
            filter: down > 0.01 ? `brightness(${1 - 0.12 * down})` : void 0,
            ...type(42, 650),
            color: S.onAccent
          } },
          reserving && __hf4.h("span", { style: {
            width: 30,
            height: 30,
            borderRadius: 15,
            border: `4px solid ${alpha(S.onAccent, 0.35)}`,
            borderTopColor: S.onAccent,
            transform: `rotate(${(f - PRESS) * 24}deg)`,
            boxSizing: "border-box"
          } }),
          reserving ? "Rendering…" : "Render"
        )
      )
    );
  };
  var PageB = ({ f }) => {
    const seal = springAt(f, CUT + 7, { damping: 13, stiffness: 190 });
    const check = ramp(f, CUT + 12, 14, EASE.out);
    const rows = [0, 1, 2].map((i) => ramp(f, CUT + 6 + i * 5, 18, EASE.snappy));
    return __hf4.h(
      __hf4.Fragment,
      null,
      __hf4.h(
        "div",
        { style: { position: "absolute", left: PAD, top: 214, width: 900 } },
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 16, ...type(28, 700, { caps: true }), letterSpacing: "0.14em", color: S.accent } },
          __hf4.h("span", { style: { width: 14, height: 14, borderRadius: 7, background: S.accent } }),
          "Render complete"
        ),
        __hf4.h(
          "div",
          { style: { fontFamily: SERIF, fontSize: 168, fontWeight: 500, lineHeight: 0.94, letterSpacing: "-0.035em", color: S.ink, marginTop: 30 } },
          "That’s a",
          __hf4.h("br", null),
          __hf4.h("i", { style: { color: S.accent } }, "wrap.")
        ),
        __hf4.h(
          "div",
          { style: { ...type(42, 500), color: S.ink2, marginTop: 52, lineHeight: 1.35, opacity: rows[0], transform: `translateY(${(1 - rows[0]) * 22}px)` } },
          "Launch film · 12 shots, beat-synced,",
          __hf4.h("br", null),
          "crafted with ",
          BRAND.name
        ),
        __hf4.h("div", { style: { ...type(32, 500), color: S.ink3, marginTop: 30, opacity: rows[1], transform: `translateY(${(1 - rows[1]) * 22}px)` } }, "MP4 and editor project saved to your folder")
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: 1140,
          top: 150,
          width: 660,
          height: 780,
          borderRadius: 34,
          overflow: "hidden",
          background: S.surface,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.9), 0 2px 4px ${alpha(S.shadow, 0.1)}, 0 44px 90px -30px ${alpha(S.shadow, 0.42)}`
        } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, top: 0, width: 660, height: 330, overflow: "hidden" } },
          __hf4.h(Dunes, { w: 660, h: 330, f, id: "b" })
        ),
        __hf4.h("div", { style: { position: "absolute", left: 44, right: 44, top: 520, borderTop: `3px dashed ${alpha(S.ink3, 0.45)}` } }),
        [-26, 634].map((x) => __hf4.h("div", { key: x, style: { position: "absolute", left: x, top: 494, width: 52, height: 52, borderRadius: 26, background: S.bg[1], boxShadow: `inset 0 2px 6px ${alpha(S.shadow, 0.18)}` } })),
        __hf4.h("div", { style: { position: "absolute", left: 52, top: 362, display: "flex", justifyContent: "space-between", width: 556 } }, [["Shots", "12"], ["Length", "0:45"]].map(([k, v]) => __hf4.h(
          "div",
          { key: k },
          __hf4.h("div", { style: { ...type(24, 650, { caps: true }), letterSpacing: "0.12em", color: S.ink3 } }, k),
          __hf4.h("div", { style: { fontFamily: SERIF, fontSize: 64, fontWeight: 500, letterSpacing: "-0.02em", color: S.ink, marginTop: 4 } }, v)
        ))),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 52, top: 570, opacity: rows[2], transform: `translateY(${(1 - rows[2]) * 20}px)` } },
          __hf4.h("div", { style: { ...type(24, 650, { caps: true }), letterSpacing: "0.12em", color: S.ink3 } }, "Render"),
          __hf4.h("div", { style: { fontFamily: FONT.mono, fontSize: 64, fontWeight: 600, letterSpacing: "0.02em", color: S.ink, marginTop: 8 } }, "SC-4821"),
          __hf4.h("div", { style: { ...type(30, 500), color: S.ink2, marginTop: 14 } }, "12 shots · 0:45 · 1080p")
        )
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: 1640,
          top: 270,
          width: 150,
          height: 150,
          transform: `rotate(${mix(-30, -8, seal)}deg) scale(${mix(1.8, 1, seal).toFixed(4)})`,
          opacity: Math.min(1, seal * 3)
        } },
        __hf4.h(
          "svg",
          { width: 150, height: 150, viewBox: "0 0 150 150", style: { overflow: "visible", filter: `drop-shadow(0 14px 22px ${alpha("#7a2c10", 0.45)})` } },
          __hf4.h("circle", { cx: 75, cy: 75, r: 70, fill: S.accent }),
          __hf4.h("circle", { cx: 75, cy: 75, r: 58, fill: "none", stroke: alpha(S.onAccent, 0.5), strokeWidth: 2, strokeDasharray: "3 6" }),
          __hf4.h("path", { d: "M48 77 L 67 96 L 104 56", fill: "none", stroke: S.onAccent, strokeWidth: 11, strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: 90, strokeDashoffset: 90 * (1 - check) })
        )
      )
    );
  };
  var InvisibleCut = () => {
    const frame = useCurrentFrame3();
    const DUR = INVISIBLE_CUT_DURATION;
    const pan = 40 - 80 * ramp(frame, 0, DUR, EASE.smooth);
    const shove = frame < CUT ? -28 * ramp(frame, SW_START - 2, CUT - SW_START + 2, EASE.exit) : 28 * (1 - ramp(frame, CUT, 14, EASE.out));
    const x = occX(frame);
    const sweeping = frame >= SW_START && frame <= SW_END;
    const lead = x;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: S.bg[1], overflow: "hidden" } },
      __hf4.h(Stage, { look: S, keyLight: { x: 0.3, y: 0.05 }, fill: { x: 0.9, y: 0.95 }, vignette: 0.2, grain: 0.05 }),
      __hf4.h("div", { style: { position: "absolute", inset: 0, transform: `translateX(${(pan + shove).toFixed(2)}px)` } }, frame < CUT ? __hf4.h(PageA, { f: frame }) : __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, left: B_SHIFT } },
        __hf4.h(PageB, { f: frame })
      )),
      sweeping && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("div", { style: {
          position: "absolute",
          top: 0,
          bottom: 0,
          left: lead - 640,
          width: 640 + SOFT,
          background: `linear-gradient(90deg, ${alpha("#2a170c", 0)} 0px, ${alpha("#2a170c", 0.38)} 640px, ${alpha("#2a170c", 0.5)} ${640 + SOFT}px)`
        } }),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            top: -40,
            bottom: -40,
            left: x,
            width: OCC_W,
            background: `linear-gradient(90deg, rgba(43,26,16,0) 0px, rgba(43,26,16,0.85) ${SOFT * 0.6}px, #2b1a10 ${SOFT}px, #24150c ${SOFT + CORE}px, rgba(36,21,12,0.8) ${SOFT + CORE + SOFT * 0.4}px, rgba(36,21,12,0) ${OCC_W}px)`
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            top: 0,
            bottom: 0,
            left: SOFT * 0.35,
            width: 260,
            background: `linear-gradient(90deg, ${alpha("#e0703f", 0)} 0%, ${alpha("#e0703f", 0.42)} 45%, ${alpha("#e0703f", 0)} 100%)`
          } }),
          __hf4.h("div", { style: {
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(255,210,170,0.08) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.25) 100%)",
            // 只作用在实心区，软边处渐隐（否则在透明软边上画出一道硬边）
            WebkitMaskImage: `linear-gradient(90deg, transparent 0px, #000 ${SOFT}px, #000 ${SOFT + CORE}px, transparent ${OCC_W}px)`,
            maskImage: `linear-gradient(90deg, transparent 0px, #000 ${SOFT}px, #000 ${SOFT + CORE}px, transparent ${OCC_W}px)`
          } })
        )
      )
    );
  };

  window.HFScene = InvisibleCut;
})();
