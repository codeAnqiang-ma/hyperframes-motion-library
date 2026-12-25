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
    const h2 = hex.replace("#", "");
    const f = h2.length === 3 ? h2.split("").map((c) => c + c).join("") : h2.slice(0, 6);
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
    const h2 = hex.replace("#", "");
    const f = h2.length === 3 ? h2.split("").map((c) => c + c).join("") : h2.slice(0, 6);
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
  var LIGHT_LEAK_BURN_DURATION = 130;
  var L = LOOKS.ember;
  var W = 1920;
  var H = 1080;
  var PAD = 120;
  var LEAK_IN = 24;
  var PEAK = 52;
  var LEAK_OUT = 95;
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var RIDGE_FAR = "M0 640 C 180 600 300 560 420 580 C 560 604 640 520 780 500 C 900 484 1000 560 1120 570 C 1260 582 1380 500 1520 490 C 1680 480 1800 560 1920 548 L1920 1080 L0 1080 Z";
  var RIDGE_MID = "M0 760 C 160 700 300 690 440 720 C 600 756 720 650 880 640 C 1040 630 1140 720 1300 730 C 1460 740 1600 660 1760 670 C 1840 676 1890 700 1920 706 L1920 1080 L0 1080 Z";
  var RIDGE_NEAR = "M0 880 C 220 820 420 830 600 860 C 800 892 980 800 1180 812 C 1380 824 1560 900 1760 880 C 1840 872 1890 864 1920 862 L1920 1080 L0 1080 Z";
  var STARS = Array.from({ length: 70 }, (_, i) => ({
    x: h(i * 3.1 + 1) * W,
    y: h(i * 5.7 + 2) * 520,
    r: 0.8 + h(i * 7.3) * 1.8,
    p: h(i * 11.1) * 6.28
  }));
  var Night = ({ f }) => __hf4.h(
    "svg",
    { width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: { position: "absolute", inset: 0 } },
    __hf4.h(
      "defs",
      null,
      __hf4.h(
        "linearGradient",
        { id: "nsky", x1: "0", y1: "0", x2: "0", y2: "1" },
        __hf4.h("stop", { offset: "0", stopColor: "#080a12" }),
        __hf4.h("stop", { offset: "0.45", stopColor: "#111523" }),
        __hf4.h("stop", { offset: "0.62", stopColor: "#1f1d2a" })
      ),
      __hf4.h(
        "radialGradient",
        { id: "nmoon", cx: "0.5", cy: "0.5", r: "0.5" },
        __hf4.h("stop", { offset: "0", stopColor: "#e9e2d2", stopOpacity: 0.35 }),
        __hf4.h("stop", { offset: "1", stopColor: "#e9e2d2", stopOpacity: 0 })
      ),
      __hf4.h(
        "mask",
        { id: "ncres" },
        __hf4.h("rect", { width: W, height: H, fill: "#000" }),
        __hf4.h("circle", { cx: 1450, cy: 250, r: 46, fill: "#fff" }),
        __hf4.h("circle", { cx: 1470, cy: 238, r: 42, fill: "#000" })
      )
    ),
    __hf4.h("rect", { width: W, height: H, fill: "url(#nsky)" }),
    STARS.map((s, i) => __hf4.h("circle", { key: i, cx: s.x, cy: s.y, r: s.r, fill: "#f2ecff", opacity: 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(f / 7 + s.p)) })),
    __hf4.h("circle", { cx: 1450, cy: 250, r: 170, fill: "url(#nmoon)" }),
    __hf4.h("rect", { width: W, height: H, fill: "#efe8d8", mask: "url(#ncres)" }),
    __hf4.h("path", { d: RIDGE_FAR, fill: "#1a1c28" }),
    __hf4.h("path", { d: RIDGE_MID, fill: "#11121b" }),
    __hf4.h("path", { d: RIDGE_NEAR, fill: "#07070b" }),
    __hf4.h("circle", { cx: 1606, cy: 898, r: 28, fill: alpha(L.accent2, 0.2) }),
    __hf4.h("rect", { x: 1600, y: 890, width: 12, height: 10, rx: 2, fill: L.accent2 })
  );
  var Golden = ({ f }) => {
    const b = 1 + 0.03 * Math.sin(f / 18);
    return __hf4.h(
      "svg",
      { width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: { position: "absolute", inset: 0 } },
      __hf4.h(
        "defs",
        null,
        __hf4.h(
          "linearGradient",
          { id: "gsky", x1: "0", y1: "0", x2: "0", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: "#2a110b" }),
          __hf4.h("stop", { offset: "0.3", stopColor: "#8a3218" }),
          __hf4.h("stop", { offset: "0.5", stopColor: "#e0702e" }),
          __hf4.h("stop", { offset: "0.62", stopColor: "#ffb661" })
        ),
        __hf4.h(
          "radialGradient",
          { id: "gsun", cx: "0.5", cy: "0.5", r: "0.5" },
          __hf4.h("stop", { offset: "0", stopColor: "#fff4d8", stopOpacity: 0.95 }),
          __hf4.h("stop", { offset: "0.25", stopColor: "#ffd590", stopOpacity: 0.55 }),
          __hf4.h("stop", { offset: "1", stopColor: "#ff9a4a", stopOpacity: 0 })
        ),
        __hf4.h(
          "linearGradient",
          { id: "ghaze", x1: "0", y1: "0", x2: "0", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: "#ffb661", stopOpacity: 0 }),
          __hf4.h("stop", { offset: "0.5", stopColor: "#ffb661", stopOpacity: 0.35 }),
          __hf4.h("stop", { offset: "1", stopColor: "#ffb661", stopOpacity: 0 })
        )
      ),
      __hf4.h("rect", { width: W, height: H, fill: "url(#gsky)" }),
      __hf4.h("circle", { cx: 1300, cy: 600, r: 420 * b, fill: "url(#gsun)" }),
      __hf4.h("circle", { cx: 1300, cy: 600, r: 96, fill: "#fff6e2" }),
      __hf4.h("path", { d: RIDGE_FAR, fill: "#b04a24" }),
      __hf4.h("rect", { x: 0, y: 520, width: W, height: 160, fill: "url(#ghaze)" }),
      __hf4.h("path", { d: RIDGE_MID, fill: "#6a2412" }),
      __hf4.h("path", { d: RIDGE_NEAR, fill: "#2a0d06" })
    );
  };
  var MOTTO_A = "Brand line.";
  var MOTTO_B = "Your line here.";
  var MODES = ["NIGHT", "GOLDEN HOUR", "PORTRAIT"];
  var MODE_X = [0, 220, 532];
  var MODE_W = [172, 272, 228];
  var Viewfinder = ({ golden, slide }) => {
    const corner = (x, y, sx, sy) => __hf4.h("div", { style: {
      position: "absolute",
      left: x,
      top: y,
      width: 56,
      height: 56,
      borderTop: sy > 0 ? `3px solid ${alpha(L.ink, 0.8)}` : void 0,
      borderBottom: sy < 0 ? `3px solid ${alpha(L.ink, 0.8)}` : void 0,
      borderLeft: sx > 0 ? `3px solid ${alpha(L.ink, 0.8)}` : void 0,
      borderRight: sx < 0 ? `3px solid ${alpha(L.ink, 0.8)}` : void 0
    } });
    const hx = mix(MODE_X[0], MODE_X[1], slide);
    const hw = mix(MODE_W[0], MODE_W[1], slide);
    return __hf4.h(
      __hf4.Fragment,
      null,
      corner(72, 72, 1, 1),
      corner(W - 128, 72, -1, 1),
      corner(72, H - 128, 1, -1),
      corner(W - 128, H - 128, -1, -1),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: PAD + 36,
          right: PAD + 36,
          top: 96,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: FONT.mono,
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: "0.08em",
          color: alpha(L.ink, 0.82)
        } },
        __hf4.h(
          "span",
          { style: { display: "flex", alignItems: "center", gap: 14 } },
          __hf4.h("span", { style: { color: L.accent } }, "●"),
          __hf4.h(ShotcraftMark, { size: 36, tone: "dark" }),
          __hf4.h("span", { style: { letterSpacing: "0.02em" } }, BRAND.name)
        ),
        __hf4.h("span", null, golden ? "ISO 100 · 1/500 · ƒ2.8" : "ISO 3200 · 1/8 · ƒ1.6"),
        __hf4.h("span", null, golden ? "4K · 24" : "RAW · 24")
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: (W - 760) / 2, top: H - 156, width: 760, height: 64 } },
        __hf4.h("div", { style: {
          position: "absolute",
          left: hx,
          top: 0,
          width: hw,
          height: 64,
          borderRadius: 32,
          background: alpha("#140805", 0.55),
          border: `1.5px solid ${alpha(L.accent2, 0.55)}`,
          boxShadow: `0 0 24px ${alpha(L.accent2, 0.25)}`
        } }),
        MODES.map((m, i) => {
          const on = i === 0 ? 1 - slide : i === 1 ? slide : 0;
          return __hf4.h("div", { key: m, style: {
            position: "absolute",
            left: MODE_X[i],
            width: MODE_W[i],
            top: 0,
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT.sans,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: on > 0.5 ? L.accent2 : alpha(L.ink, 0.62)
          } }, m);
        })
      )
    );
  };
  var LightLeakBurn = () => {
    const frame = useCurrentFrame3();
    const golden = frame > PEAK;
    const intensity = frame <= PEAK ? ramp(frame, LEAK_IN, PEAK - LEAK_IN, (t) => t * t) : 1 - ramp(frame, PEAK, LEAK_OUT - PEAK, EASE.out);
    const sweep = ramp(frame, LEAK_IN, LEAK_OUT - LEAK_IN, (t) => 1 - Math.pow(1 - t, 1.2));
    const cx = mix(2250, -500, sweep);
    const cy = mix(-380, 1400, sweep);
    const zoom = golden ? 1 + 0.04 * (1 - ramp(frame, PEAK, 44, EASE.out)) : 1 + 0.02 * ramp(frame, 0, PEAK, EASE.smooth);
    const burn = `brightness(${(1 + intensity * 0.85).toFixed(3)}) contrast(${(1 - intensity * 0.5).toFixed(3)}) saturate(${(1 - intensity * 0.25).toFixed(3)})`;
    const aWash = golden ? 1 : 1 - 0.75 * Math.pow(intensity, 1.6);
    const slide = ramp(frame, PEAK + 2, 14, EASE.swift);
    const blobs = [
      { d: 3e3, c: "#c2311a", a: 0.6, o: 360 },
      { d: 2300, c: "#ff5a1f", a: 0.8, o: 160 },
      { d: 1700, c: "#ffb347", a: 0.95, o: 0 }
    ];
    const core = Math.pow(intensity, 3);
    const cutFlash = frame === PEAK || frame === PEAK + 1 ? 0.25 : 0;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[2], overflow: "hidden" } },
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, filter: intensity > 0.01 ? burn : void 0 } },
        __hf4.h("div", { style: { position: "absolute", inset: 0, transform: `scale(${zoom.toFixed(5)})` } }, golden ? __hf4.h(Golden, { f: frame }) : __hf4.h(Night, { f: frame })),
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(180deg, ${alpha("#000000", 0.25)} 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, ${alpha("#0a0402", 0.72)} 100%)` } }),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: PAD + 36, top: 596, opacity: aWash } },
          __hf4.h("div", { style: { ...type(28, 700, { caps: true }), letterSpacing: "0.2em", color: golden ? L.accent2 : alpha(L.ink, 0.7), marginBottom: 22 } }, golden ? "02 — Golden hour" : "01 — Night"),
          __hf4.h("div", { style: { ...type(140, 760), color: L.ink } }, golden ? __hf4.h(TextReveal, { key: "b", text: MOTTO_B, by: "word", variant: "rise", start: PEAK + 10, each: 20, gap: 4 }) : __hf4.h(TextReveal, { key: "a", text: MOTTO_A, by: "word", variant: "rise", start: 2, each: 20, gap: 4 }))
        ),
        __hf4.h(Viewfinder, { golden, slide })
      ),
      intensity > 3e-3 && __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, pointerEvents: "none" } },
        __hf4.h("div", { style: {
          position: "absolute",
          inset: 0,
          mixBlendMode: "screen",
          opacity: intensity,
          background: `linear-gradient(250deg, ${alpha("#ffb347", 0.9)} 0%, ${alpha("#ff5a1f", 0.55)} 14%, ${alpha("#c2311a", 0.2)} 30%, rgba(0,0,0,0) 46%)`
        } }),
        blobs.map((b, i) => __hf4.h("div", { key: i, style: {
          position: "absolute",
          left: cx - b.d / 2 + b.o * 0.8,
          top: cy - b.d / 2.7 - b.o * 0.6,
          width: b.d,
          height: b.d / 1.35,
          borderRadius: "50%",
          transform: "rotate(-34deg)",
          mixBlendMode: "screen",
          opacity: b.a * intensity,
          background: `radial-gradient(closest-side, ${alpha(b.c, 1)} 0%, ${alpha(b.c, 0.65)} 35%, ${alpha(b.c, 0)} 100%)`
        } })),
        __hf4.h("div", { style: {
          position: "absolute",
          left: cx - 1100,
          top: cy - 700,
          width: 2200,
          height: 1400,
          borderRadius: "50%",
          transform: "rotate(-34deg)",
          mixBlendMode: "screen",
          opacity: core,
          background: "radial-gradient(closest-side, #fff6e6 0%, rgba(255,236,200,0.9) 40%, rgba(255,200,130,0) 100%)"
        } }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: "#ff9a4a", mixBlendMode: "screen", opacity: 0.4 * intensity * intensity + cutFlash } })
      ),
      __hf4.h(Vignette, { strength: 0.5 * (1 - 0.6 * intensity), color: L.shadow, inner: 0.48 }),
      __hf4.h(Grain, { opacity: 0.08 + 0.08 * intensity, step: 2, blend: "soft-light" })
    );
  };

  window.HFScene = LightLeakBurn;
})();
