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
  var glow = (color, strength = 0.6) => `0 0 ${(6 * strength).toFixed(1)}px ${alpha(color, 0.55 * strength)}, 0 0 ${(24 * strength).toFixed(1)}px ${alpha(color, 0.45 * strength)}, 0 0 ${(70 * strength).toFixed(1)}px ${alpha(color, 0.3 * strength)}`;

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
  var GLITCH_DISPLACE_DURATION = 135;
  var M = LOOKS.midnight;
  var W = 1920;
  var H = 1080;
  var PAD = 120;
  var STRIPS = 16;
  var AMP = 70;
  var GHOST = 12;
  var PRE = [30, 31];
  var TEAR_IN = 44;
  var CUT = 54;
  var TEAR_OUT = 60;
  var CELLS = 18;
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var BANDS = (() => {
    const w = Array.from({ length: STRIPS }, (_, i) => 0.45 + h(i * 13 + 5) * 0.9);
    const sum = w.reduce((a, b) => a + b, 0);
    let top = 0;
    return w.map((wi, i) => {
      const hh = i === STRIPS - 1 ? H - top : Math.round(wi / sum * H);
      const band = { top, h: hh };
      top += hh;
      return band;
    });
  })();
  var ENERGY = BANDS.map((_, i) => {
    const r = h(i * 7 + 101);
    return r < 0.2 ? 0 : r > 0.68 ? 1 : 0.18 + r * 0.35;
  });
  var toneOf = (tint) => tint ? { bg: false, ink: tint, ink2: tint, ink3: tint, accent: tint, teal: tint, line: tint, cell: "transparent" } : { bg: true, ink: M.ink, ink2: M.ink2, ink3: M.ink3, accent: M.accent, teal: M.accent2, line: M.line, cell: M.surface2 };
  var LOGS = [
    { mark: "✓", region: "eu-west-2", state: "healthy", ms: "38 ms" },
    { mark: "✓", region: "ap-south-1", state: "healthy", ms: "44 ms" },
    { mark: "◌", region: "us-east-1", state: "draining traffic…", ms: "" }
  ];
  var STATS = [
    { v: "99.99%", l: "uptime during rollout" },
    { v: "0", l: "failed requests" },
    { v: "2m 14s", l: "global propagation" }
  ];
  var TRAFFIC = [0.02, 0.03, 0.05, 0.08, 0.14, 0.22, 0.33, 0.45, 0.58, 0.7, 0.8, 0.88, 0.93, 0.96, 0.98];
  var LATENCY = [0.92, 0.9, 0.86, 0.88, 0.8, 0.72, 0.66, 0.56, 0.5, 0.42, 0.36, 0.3, 0.27, 0.25, 0.24];
  var CH = { x: 820, y: 318, w: 560, h: 220 };
  var linePath = (v) => v.map((y, i) => `${i ? "L" : "M"} ${(i / (v.length - 1) * CH.w).toFixed(1)} ${((1 - y) * CH.h).toFixed(1)}`).join(" ");
  var Chart = ({ live, f, prog, T }) => {
    const id = React4.useId().replace(/[^a-zA-Z0-9]/g, "");
    const v = live ? LATENCY : TRAFFIC;
    const c = live ? T.teal : T.accent;
    const drawn = live ? 0.35 + 0.65 * ramp(f, CUT + 2, 24, EASE.out) : 0.25 + 0.75 * ((prog - 0.86) / 0.13);
    const d = linePath(v);
    const n = v.length - 1;
    const xi = drawn * n;
    const i0 = Math.min(n - 1, Math.floor(xi));
    const yEnd = v[i0] + (v[i0 + 1] - v[i0]) * (xi - i0);
    const ex = drawn * CH.w;
    const ey = (1 - yEnd) * CH.h;
    return __hf4.h(
      "svg",
      { width: CH.w + 40, height: CH.h + 40, viewBox: `-20 -20 ${CH.w + 40} ${CH.h + 40}`, style: { position: "absolute", left: CH.x - 20, top: CH.y - 20, overflow: "visible" } },
      __hf4.h(
        "defs",
        null,
        __hf4.h(
          "linearGradient",
          { id: `ga${id}`, x1: "0", y1: "0", x2: "0", y2: "1" },
          __hf4.h("stop", { offset: "0", stopColor: c, stopOpacity: T.bg ? 0.32 : 0 }),
          __hf4.h("stop", { offset: "1", stopColor: c, stopOpacity: 0 })
        ),
        __hf4.h(
          "clipPath",
          { id: `gc${id}` },
          __hf4.h("rect", { x: -20, y: -20, width: ex + 20, height: CH.h + 40 })
        )
      ),
      [0, 0.5, 1].map((g) => __hf4.h("line", { key: g, x1: 0, x2: CH.w, y1: g * CH.h, y2: g * CH.h, stroke: T.bg ? alpha(M.ink2, 0.14) : T.line, strokeWidth: 1.5, strokeDasharray: "4 8" })),
      __hf4.h(
        "g",
        { clipPath: `url(#gc${id})` },
        __hf4.h("path", { d: `${d} L ${CH.w} ${CH.h} L 0 ${CH.h} Z`, fill: `url(#ga${id})` }),
        __hf4.h("path", { d, fill: "none", stroke: c, strokeWidth: 4.5, strokeLinejoin: "round", strokeLinecap: "round" })
      ),
      __hf4.h("circle", { cx: ex, cy: ey, r: 9, fill: T.bg ? M.ink : c, stroke: c, strokeWidth: 4 }),
      T.bg && __hf4.h("circle", { cx: ex, cy: ey, r: 22, fill: alpha(c, 0.18) })
    );
  };
  var Page = ({ s, f, tint }) => {
    const T = toneOf(tint);
    const live = s === "B";
    const prog = 0.86 + 0.13 * ramp(f, 0, 40, EASE.out);
    const lit = live ? CELLS : Math.min(CELLS - 1, Math.floor(prog * CELLS + 0.4));
    const p95 = Math.round(58 - 17 * ramp(f, CUT + 4, 30, EASE.out));
    const ping = live ? (f - CUT) % 40 / 40 : 0;
    const markC = live ? T.teal : T.accent;
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden" } },
      T.bg && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(180deg, ${M.bg[0]} 0%, ${M.bg[1]} 55%, ${M.bg[2]} 100%)` } }),
        __hf4.h("div", { style: {
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 62% 70% at 22% 18%, ${alpha(live ? M.light : "#3a4a72", live ? 0.42 : 0.3)} 0%, ${alpha(M.light, 0)} 70%), radial-gradient(ellipse 60% 34% at 70% 104%, ${alpha(live ? M.accent2 : "#2a3a60", live ? 0.2 : 0.14)} 0%, rgba(0,0,0,0) 72%)`
        } }),
        __hf4.h("div", { style: {
          position: "absolute",
          inset: 0,
          opacity: 0.55,
          backgroundImage: `radial-gradient(circle, ${alpha(M.ink2, 0.16)} 1.4px, rgba(0,0,0,0) 1.8px)`,
          backgroundSize: "40px 40px",
          backgroundPosition: "20px 20px"
        } })
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: PAD, top: 76, display: "flex", alignItems: "center", gap: 20 } },
        __hf4.h(ShotcraftMark, { size: 48, tone: "dark", frameColor: tint, cutColor: tint }),
        __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 38, fontWeight: 700, letterSpacing: "0.03em", color: T.ink } }, BRAND.name),
        __hf4.h("span", { style: { ...type(34, 450), color: T.ink3 } }, "/"),
        __hf4.h("span", { style: { ...type(34, 500), color: T.ink2 } }, "Releases")
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          right: PAD,
          top: 70,
          height: 58,
          padding: "0 26px",
          borderRadius: 29,
          display: "flex",
          alignItems: "center",
          border: `1.5px solid ${T.bg ? alpha(markC, 0.45) : T.line}`,
          background: T.bg ? alpha(markC, 0.1) : "transparent",
          fontFamily: FONT.mono,
          fontSize: 30,
          fontWeight: 600,
          color: markC,
          gap: 18
        } },
        __hf4.h(
          "span",
          { style: { position: "relative", width: 14, height: 14 } },
          __hf4.h("span", { style: { position: "absolute", inset: 0, borderRadius: 7, background: markC } }),
          live && T.bg && __hf4.h("span", { style: {
            position: "absolute",
            inset: 0,
            borderRadius: 7,
            border: `2px solid ${markC}`,
            transform: `scale(${1 + ping * 1.5})`,
            opacity: (1 - ping) * 0.8
          } })
        ),
        live ? "LIVE · prod" : "DEPLOYING · prod"
      ),
      __hf4.h("div", { style: { position: "absolute", left: PAD, top: 248, fontFamily: FONT.mono, fontSize: 30, fontWeight: 600, letterSpacing: "0.06em", color: markC } }, live ? "RELEASE 4.0.0 · 18 OF 18 REGIONS" : "RELEASE 4.0.0 · BUILD 2047"),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: PAD - 6, top: 298, ...type(132, 720), color: T.ink } },
        live ? "Brand" : "Rolling out",
        __hf4.h("br", null),
        __hf4.h("span", { style: { color: live ? T.ink : T.ink2 } }, live ? __hf4.h(
          __hf4.Fragment,
          null,
          "is ",
          __hf4.h("span", { style: { color: T.teal, textShadow: T.bg ? glow(M.accent2, 0.5) : void 0 } }, "live.")
        ) : "Brand")
      ),
      __hf4.h(Chart, { live, f, prog, T }),
      __hf4.h(
        "div",
        { style: { position: "absolute", right: PAD, top: 300, textAlign: "right" } },
        __hf4.h("div", { style: { fontFamily: FONT.mono, fontSize: 196, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, color: T.ink, fontVariantNumeric: "tabular-nums" } }, live ? __hf4.h(
          __hf4.Fragment,
          null,
          p95,
          __hf4.h("span", { style: { fontSize: 84, color: T.ink2, letterSpacing: "-0.02em" } }, "ms")
        ) : __hf4.h(
          __hf4.Fragment,
          null,
          Math.floor(prog * 100),
          __hf4.h("span", { style: { fontSize: 84, color: T.ink2 } }, "%")
        )),
        __hf4.h("div", { style: { ...type(34, 500), color: T.ink2, marginTop: 14 } }, live ? "p95 latency, global" : "traffic shifted")
      ),
      __hf4.h("div", { style: { position: "absolute", left: PAD, right: PAD, top: 628, display: "flex", gap: 12 } }, Array.from({ length: CELLS }, (_, i) => {
        const on = i < lit;
        const waiting = !live && i === lit;
        const wave = live ? ramp(f, CUT + 6 + i * 1.3, 6, EASE.out) * (1 - ramp(f, CUT + 12 + i * 1.3, 16, EASE.out)) : 0;
        const c = live ? T.teal : T.accent;
        const blink = waiting ? 0.35 + 0.35 * Math.sin(f / 3.2) : 0;
        return __hf4.h("div", { key: i, style: {
          flex: 1,
          height: 84,
          borderRadius: 12,
          boxSizing: "border-box",
          background: T.bg ? on ? `linear-gradient(180deg, ${alpha(c, 0.95)} 0%, ${alpha(c, 0.72)} 100%)` : T.cell : on ? c : "transparent",
          border: on ? "none" : `1.5px solid ${T.bg ? alpha(M.accent, 0.18 + blink) : T.line}`,
          boxShadow: T.bg && on ? `inset 0 1px 0 rgba(255,255,255,0.35), 0 0 ${18 + wave * 40}px ${alpha(c, 0.25 + wave * 0.5)}` : void 0,
          filter: wave > 0.01 ? `brightness(${1 + wave * 0.6})` : void 0
        } });
      })),
      !live ? __hf4.h("div", { style: { position: "absolute", left: PAD, right: PAD, top: 772 } }, LOGS.map((l, i) => {
        const k = ramp(f, 4 + i * 9, 14, EASE.snappy);
        return __hf4.h(
          "div",
          { key: i, style: {
            display: "flex",
            gap: 28,
            height: 52,
            alignItems: "center",
            fontFamily: FONT.mono,
            fontSize: 32,
            fontWeight: 500,
            color: T.ink2,
            opacity: k,
            transform: `translateY(${(1 - k) * 18}px)`
          } },
          __hf4.h("span", { style: { width: 30, color: l.mark === "✓" ? T.accent : T.ink3 } }, l.mark),
          __hf4.h("span", { style: { width: 300, color: T.ink } }, l.region),
          __hf4.h("span", { style: { flex: 1, color: l.ms ? T.ink2 : T.ink3 } }, l.state),
          __hf4.h("span", { style: { color: T.ink3 } }, l.ms)
        );
      })) : __hf4.h("div", { style: { position: "absolute", left: PAD, right: PAD, top: 790, display: "flex", gap: 48 } }, STATS.map((st, i) => {
        const k = ramp(f, CUT + 10 + i * 5, 20, EASE.snappy);
        return __hf4.h(
          "div",
          { key: i, style: { flex: 1, borderTop: `2px solid ${T.bg ? alpha(M.accent2, 0.5) : T.line}`, paddingTop: 22, opacity: k, transform: `translateY(${(1 - k) * 26}px)` } },
          __hf4.h("div", { style: { fontFamily: FONT.mono, fontSize: 72, fontWeight: 600, letterSpacing: "-0.04em", color: T.ink, lineHeight: 1 } }, st.v),
          __hf4.h("div", { style: { ...type(32, 500), color: T.ink2, marginTop: 12 } }, st.l)
        );
      })),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: PAD,
          right: PAD,
          bottom: 64,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: FONT.mono,
          fontSize: 22,
          letterSpacing: "0.08em",
          color: T.ink3,
          opacity: 0.8
        } },
        __hf4.h(
          "span",
          null,
          BRAND.name,
          " 4.0.0 · SHA 9F3C2E1"
        ),
        __hf4.h("span", null, live ? "ROLLOUT COMPLETE" : "CANARY → GLOBAL")
      )
    );
  };
  var GlitchDisplace = () => {
    const frame = useCurrentFrame3();
    const s = frame >= CUT ? "B" : "A";
    const precursor = PRE.includes(frame);
    const tearing = frame >= TEAR_IN && frame < TEAR_OUT;
    const push = 1 + 0.018 * ramp(frame, 0, 135, EASE.smooth);
    const kick = frame >= CUT ? 0.016 * (1 - ramp(frame, CUT, 6, EASE.out)) : 6e-3 * ramp(frame, TEAR_IN, CUT - TEAR_IN, EASE.exit);
    const zoom = push + kick;
    const rise = ramp(frame, TEAR_IN, 3, (t) => 1 - Math.pow(1 - t, 3));
    const decay = 1 - ramp(frame, CUT, TEAR_OUT - CUT, EASE.linear);
    const env = tearing ? Math.min(rise, decay) : 0;
    const exposure = frame === CUT ? 1.28 : frame === CUT + 1 ? 1.12 : 1;
    const strips = BANDS.map((b, i) => {
      let dx = 0;
      if (precursor) {
        dx = i === 5 || i === 12 ? h(i * 31 + frame * 7) > 0.5 ? 12 : -12 : 0;
      } else if (tearing) {
        const r = h(i * 31 + frame * 7) * 2 - 1;
        dx = Math.sign(r) * Math.pow(Math.abs(r), 0.6) * AMP * ENERGY[i] * env;
      }
      return { ...b, dx, ghost: tearing ? Math.min(1, Math.abs(dx) / 36) * env : 0 };
    });
    const active = precursor || tearing;
    const scans = tearing ? [0, 1].map((k) => ({ y: Math.floor(h(frame * 13 + k * 71) * H), a: (0.25 + 0.55 * h(frame * 5 + k)) * env, w: 1 + Math.floor(h(frame + k * 9) * 3) })) : [];
    return __hf4.h(
      AbsoluteFill,
      { style: { background: M.bg[2], overflow: "hidden" } },
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `scale(${zoom.toFixed(5)})`,
          filter: exposure > 1 ? `brightness(${exposure})` : void 0
        } },
        __hf4.h(Page, { s, f: frame }),
        active && strips.map((st, i) => Math.abs(st.dx) < 0.5 ? null : __hf4.h(
          "div",
          { key: i, style: { position: "absolute", top: st.top, left: 0, width: W, height: st.h, overflow: "hidden" } },
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 0, top: -st.top, width: W, height: H, transform: `translateX(${st.dx.toFixed(1)}px)` } },
            __hf4.h(Page, { s, f: frame }),
            st.ghost > 0.04 && __hf4.h(
              __hf4.Fragment,
              null,
              __hf4.h(
                "div",
                { style: { position: "absolute", inset: 0, transform: `translateX(${GHOST}px)`, opacity: 0.55 * st.ghost, mixBlendMode: "screen" } },
                __hf4.h(Page, { s, f: frame, tint: M.accent2 })
              ),
              __hf4.h(
                "div",
                { style: { position: "absolute", inset: 0, transform: `translateX(${-GHOST}px)`, opacity: 0.6 * st.ghost, mixBlendMode: "screen" } },
                __hf4.h(Page, { s, f: frame, tint: M.accent })
              )
            )
          ),
          __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 0, height: 1.5, background: alpha("#dfe8ff", 0.5), opacity: Math.max(0, Math.min(1, (Math.abs(st.dx) - 25) / 30)) } }),
          __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, bottom: 0, height: 3, background: "linear-gradient(180deg, rgba(0,2,10,0) 0%, rgba(0,2,10,0.75) 100%)", opacity: Math.min(1, Math.abs(st.dx) / 30) } })
        )),
        scans.map((sc, k) => __hf4.h("div", { key: k, style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: sc.y,
          height: sc.w,
          background: `linear-gradient(90deg, ${alpha(M.accent2, 0)} 0%, ${alpha(M.accent2, sc.a)} 30%, ${alpha("#ffffff", sc.a)} 60%, ${alpha(M.accent, 0)} 100%)`,
          boxShadow: `0 0 12px ${alpha(M.accent2, sc.a * 0.6)}`
        } }))
      ),
      __hf4.h(Vignette, { strength: 0.5, color: M.shadow, inner: 0.45 }),
      __hf4.h(Grain, { opacity: 0.08 + 0.14 * env, step: tearing ? 1 : 2, blend: "soft-light" })
    );
  };

  window.HFScene = GlitchDisplace;
})();
