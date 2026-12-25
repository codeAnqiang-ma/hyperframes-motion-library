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
  var stagger = (i, n, span, ease = EASE.linear) => n <= 1 ? 0 : ease(i / (n - 1)) * span;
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
  var Sheen = ({ progress, color = "#ffffff", width = 0.22, angle = 18, strength = 0.35 }) => {
    if (progress <= 0 || progress >= 1)
      return null;
    const p = -width + (1 + 2 * width) * progress;
    return __hf2.h("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      mixBlendMode: "soft-light",
      background: `linear-gradient(${90 + angle}deg, transparent ${(p - width) * 100}%, ${alpha(color, strength)} ${p * 100}%, transparent ${(p + width) * 100}%)`
    } });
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
  var CARD_STACK_DURATION = 150;
  var L = LOOKS.porcelain;
  var N = 9;
  var CW = 320;
  var CH = 440;
  var CX = 960;
  var CY = 610;
  var ROT = 6.5;
  var TX = 138;
  var FEATURED = 4;
  var CARDS = [
    { title: "Beat-synced cuts", meta: "EDIT · 6 TRACKS", kind: "gantt", tint: "#e9eeff" },
    { title: "Bar chart rise", meta: "DATA · 7 BARS", kind: "bars", tint: "#eef1f6" },
    { title: "Growth line draw", meta: "CHART · LIVE DRAW", kind: "line", tint: "#e3f5f1" },
    { title: "Gauge readout", meta: "DATA · 3 RINGS", kind: "rings", tint: "#e9eeff" },
    { title: "Launch film", meta: "TEMPLATE · FEATURED", kind: "hero", tint: L.accent },
    { title: "Render queue", meta: "QUEUE · 6 JOBS", kind: "table", tint: "#eef1f6" },
    { title: "Storyboard grid", meta: "BOARD · 35 FRAMES", kind: "calendar", tint: "#e3f5f1" },
    { title: "Shot list", meta: "PLAN · 3 ACTS", kind: "kanban", tint: "#e9eeff" },
    { title: "Stat count-up", meta: "DATA · KPI", kind: "metric", tint: "#eef1f6" }
  ];
  var rand = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var clamp013 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var START = Array.from({ length: N }, (_, i) => 2 + stagger(i, N, 40, EASE.out));
  var inAt = (f, i) => f < START[i] ? 0 : springAt(f, START[i], { damping: 13, stiffness: 150 });
  var DROP = 820;
  var CardStack = () => {
    const f = useCurrentFrame3();
    const dip = START.reduce((d, s) => d + Math.sin(clamp013((f - s - 6) / 9) * Math.PI) * 5, 0);
    const squeeze = 1 - 0.02 * Math.sin(clamp013((f - 62) / 10) * Math.PI);
    const fan = f < 68 ? 0 : springAt(f, 68, { damping: 20, stiffness: 95 });
    const camPush = mix(1, 1.06, ramp(f, 0, 64, EASE.smooth));
    const cam = mix(camPush, 0.88, ramp(f, 64, 42, EASE.smooth)) * mix(1, 1.017, ramp(f, 122, 28, EASE.smooth));
    const lift = ramp(f, 102, 18, EASE.overshoot);
    const ring = ramp(f, 104, 12, EASE.out);
    const sheen = ramp(f, 108, 22, EASE.smooth);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1] } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: 0.12 }, fill: null },
        __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 860, height: 220, background: `linear-gradient(180deg, ${alpha("#ffffff", 0)} 0%, ${alpha("#ffffff", 0.5)} 40%, ${alpha("#ffffff", 0)} 100%)` } })
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 120, top: 96, display: "flex", alignItems: "center", gap: 14, opacity: ramp(f, 0, 12, EASE.out) } },
        __hf4.h(ShotcraftMark, { size: 30, tone: "light" }),
        __hf4.h("div", { style: { fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.1em", color: L.ink2 } }, `${BRAND.name} · shot recipes`)
      ),
      __hf4.h("div", { style: { position: "absolute", right: 120, top: 96, fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.16em", color: L.ink3, opacity: ramp(f, 4, 12, EASE.out) } }, `${String(START.filter((s) => f >= s + 6).length).padStart(2, "0")} / ${String(N).padStart(2, "0")}`),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" } },
        __hf4.h(
          "div",
          { style: { ...type(88, 700), color: L.ink } },
          __hf4.h(TextReveal, { text: "Start from a shot recipe.", by: "word", variant: "rise", start: 106, each: 18, gap: 3 })
        )
      ),
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${cam.toFixed(4)})`, transformOrigin: `${CX}px ${CY + 120}px` } },
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX - mix(220, 760, fan) / 2,
          top: CY + CH / 2 - 30 + dip,
          width: mix(220, 760, fan),
          height: 70,
          borderRadius: "50%",
          background: `radial-gradient(ellipse at center, ${alpha(L.shadow, 0.28)} 0%, ${alpha(L.shadow, 0)} 70%)`,
          opacity: ramp(f, 6, 20, EASE.out)
        } }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, perspective: "1800px" } }, CARDS.map((c, i) => {
          const p = inAt(f, i);
          const y = (1 - p) * DROP;
          const vy = (1 - inAt(f + 0.5, i) - (1 - inAt(f - 0.5, i))) * DROP;
          const blurY = Math.min(10, Math.abs(vy) * 0.18);
          const k = i - (N - 1) / 2;
          const jitR = (rand(i * 3 + 1) - 0.5) * 6.4;
          const jitX = (rand(i * 5 + 2) - 0.5) * 22;
          const tilt = (i % 2 ? 1 : -1) * 9 * (y / DROP);
          const rot = mix(jitR + tilt, k * ROT, fan);
          const tx = mix(jitX, k * TX, fan);
          const tz = i * 2;
          const feat = i === FEATURED;
          const ly = feat ? -72 * lift : 0;
          const elev = 6 + y / DROP * 50 + (feat ? 26 * lift : 0);
          const visible = f >= START[i];
          if (!visible)
            return null;
          return __hf4.h(
            "div",
            { key: i, style: {
              position: "absolute",
              left: CX - CW / 2,
              top: CY - CH / 2,
              width: CW,
              height: CH,
              transformOrigin: "50% 130%",
              transform: `translate3d(${tx.toFixed(2)}px, ${(y + dip + ly).toFixed(2)}px, ${tz}px) rotate(${rot.toFixed(3)}deg) scale(${squeeze.toFixed(4)})`,
              zIndex: i
            } },
            blurY > 0.4 && __hf4.h(
              "svg",
              { width: 0, height: 0, style: { position: "absolute" }, "aria-hidden": true },
              __hf4.h(
                "filter",
                { id: `cs-vb-${i}`, x: "-10%", y: "-30%", width: "120%", height: "160%" },
                __hf4.h("feGaussianBlur", { stdDeviation: `0 ${blurY.toFixed(2)}` })
              )
            ),
            __hf4.h(
              "div",
              { style: {
                position: "absolute",
                inset: 0,
                borderRadius: 22,
                overflow: "hidden",
                background: L.surface,
                border: `1px solid ${L.line}`,
                boxSizing: "border-box",
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.9), ${softShadow(elev, { color: L.shadow, strength: 1.15 })}` + (feat && ring > 0 ? `, 0 0 0 ${(3 * ring).toFixed(2)}px ${alpha(L.accent, 0.9 * ring)}` : ""),
                filter: blurY > 0.4 ? `url(#cs-vb-${i})` : void 0
              } },
              __hf4.h(CardFace, { c, i }),
              feat && __hf4.h(Sheen, { progress: sheen, strength: 0.7, width: 0.18 })
            )
          );
        }))
      ),
      __hf4.h("div", { style: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 268,
        textAlign: "center",
        ...type(34, 450),
        color: L.ink2,
        opacity: ramp(f, 116, 14, EASE.out),
        transform: `translateY(${(1 - ramp(f, 116, 18, EASE.snappy)) * 16}px)`
      } }, "Nine shot recipes. Every one ready to render.")
    );
  };
  var COVER_H = 256;
  var CardFace = ({ c, i }) => {
    const hero = c.kind === "hero";
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0 } },
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 12, right: 12, top: 12, height: COVER_H, borderRadius: 14, overflow: "hidden", background: c.tint } },
        __hf4.h(Cover, { kind: c.kind, seed: i })
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 28, right: 28, top: COVER_H + 40 } },
        __hf4.h("div", { style: { fontFamily: FONT.mono, fontSize: 15, letterSpacing: "0.14em", color: hero ? L.accent : L.ink3 } }, c.meta),
        __hf4.h("div", { style: { ...type(32, 650), color: L.ink, marginTop: 10, whiteSpace: "nowrap" } }, c.title),
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 18 } },
          [0, 1, 2].map((k) => __hf4.h("div", { key: k, style: { width: 26, height: 26, borderRadius: 13, marginLeft: k ? -14 : 0, border: `2px solid ${L.surface}`, background: ["#c9d3ea", "#b8e3d9", "#dfe3ec"][(k + i) % 3] } })),
          __hf4.h("div", { style: { fontFamily: FONT.sans, fontSize: 17, color: L.ink3, marginLeft: 4 } }, `${(2 + rand(i) * 4).toFixed(1)}s · 30 fps`)
        )
      )
    );
  };
  var Cover = ({ kind, seed }) => {
    const W = 296, H = COVER_H;
    const A = L.accent, T = L.accent2, INK = L.ink;
    const soft = alpha(INK, 0.1);
    switch (kind) {
      case "gantt":
        return __hf4.h(
          "svg",
          { width: W, height: H },
          [0, 1, 2, 3, 4, 5].map((r) => {
            const x = 24 + rand(seed * 9 + r) * 110;
            const w = 60 + rand(seed * 5 + r) * 110;
            return __hf4.h("rect", { key: r, x, y: 36 + r * 32, width: w, height: 18, rx: 9, fill: r === 2 ? A : r === 4 ? T : alpha(INK, 0.16) });
          }),
          __hf4.h("line", { x1: 168, x2: 168, y1: 20, y2: 236, stroke: A, strokeWidth: 2, strokeDasharray: "4 5" })
        );
      case "bars":
        return __hf4.h(
          "svg",
          { width: W, height: H },
          Array.from({ length: 7 }, (_, k) => {
            const h = 50 + rand(seed * 11 + k) * 130;
            return __hf4.h("rect", { key: k, x: 28 + k * 36, y: 214 - h, width: 22, height: h, rx: 5, fill: k === 5 ? A : alpha(INK, 0.14) });
          }),
          __hf4.h("line", { x1: 20, x2: 276, y1: 214.5, y2: 214.5, stroke: soft })
        );
      case "line": {
        const pts = Array.from({ length: 9 }, (_, k) => [24 + k * 31, 190 - k * 15 - rand(seed * 7 + k) * 40]);
        const d = pts.map((p, k) => `${k ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        return __hf4.h(
          "svg",
          { width: W, height: H },
          __hf4.h("path", { d: `${d} L272,230 L24,230 Z`, fill: alpha(T, 0.18) }),
          __hf4.h("path", { d, fill: "none", stroke: T, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" }),
          __hf4.h("circle", { cx: pts[8][0], cy: pts[8][1], r: 8, fill: L.surface, stroke: T, strokeWidth: 4 }),
          __hf4.h("text", { x: 24, y: 52, fontFamily: FONT.sans, fontSize: 40, fontWeight: 700, fill: INK, letterSpacing: "-0.03em" }, "+38%")
        );
      }
      case "rings":
        return __hf4.h("svg", { width: W, height: H }, [0.82, 0.64, 0.46].map((v, k) => {
          const r = 86 - k * 22;
          const C = 2 * Math.PI * r;
          return __hf4.h(
            "g",
            { key: k, transform: `rotate(-90 148 128)` },
            __hf4.h("circle", { cx: 148, cy: 128, r, fill: "none", stroke: alpha(INK, 0.08), strokeWidth: 14 }),
            __hf4.h("circle", { cx: 148, cy: 128, r, fill: "none", stroke: k === 0 ? A : k === 1 ? T : alpha(INK, 0.45), strokeWidth: 14, strokeLinecap: "round", strokeDasharray: `${C * v} ${C}` })
          );
        }));
      case "hero":
        return __hf4.h(
          "svg",
          { width: W, height: H },
          __hf4.h(
            "defs",
            null,
            __hf4.h(
              "radialGradient",
              { id: "cs-hero", cx: "80%", cy: "10%", r: "100%" },
              __hf4.h("stop", { offset: "0", stopColor: "#7d9bff" }),
              __hf4.h("stop", { offset: "1", stopColor: A })
            )
          ),
          __hf4.h("rect", { width: W, height: H, fill: "url(#cs-hero)" }),
          [0, 1, 2, 3, 4].map((k) => __hf4.h("circle", { key: k, cx: 250, cy: 40, r: 60 + k * 44, fill: "none", stroke: "#ffffff", strokeOpacity: 0.22 - k * 0.035, strokeWidth: 2 })),
          __hf4.h(
            "g",
            { transform: "translate(14 140) scale(0.5)" },
            __hf4.h("path", { d: MARK_PATHS.frame, fill: BRAND.paper }),
            __hf4.h("path", { d: MARK_PATHS.cut, fill: BRAND.amber })
          ),
          __hf4.h("text", { x: 24, y: 234, fontFamily: FONT.sans, fontSize: 30, fontWeight: 600, fill: "#ffffff", fillOpacity: 0.85, letterSpacing: "-0.02em" }, "Launch")
        );
      case "table":
        return __hf4.h("div", { style: { padding: "26px 22px", display: "flex", flexDirection: "column", gap: 0 } }, Array.from({ length: 6 }, (_, r) => __hf4.h(
          "div",
          { key: r, style: { display: "flex", alignItems: "center", gap: 12, height: 34, borderBottom: `1px solid ${soft}` } },
          __hf4.h("div", { style: { width: 18, height: 18, borderRadius: 9, background: r === 1 ? A : alpha(INK, 0.14) } }),
          __hf4.h("div", { style: { height: 8, width: 70 + rand(seed * 3 + r) * 70, borderRadius: 4, background: alpha(INK, r === 0 ? 0.32 : 0.16) } }),
          __hf4.h("div", { style: { flex: 1 } }),
          __hf4.h("div", { style: { height: 16, width: 44, borderRadius: 8, background: r === 1 ? alpha(T, 0.3) : alpha(INK, 0.07) } })
        )));
      case "calendar":
        return __hf4.h("div", { style: { padding: 24, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 7 } }, Array.from({ length: 35 }, (_, k) => {
          const on = rand(seed * 13 + k) > 0.66;
          return __hf4.h("div", { key: k, style: { aspectRatio: "1", borderRadius: 6, background: k === 17 ? A : on ? alpha(T, 0.35) : alpha(INK, 0.07) } });
        }));
      case "kanban":
        return __hf4.h("div", { style: { padding: 22, display: "flex", gap: 10 } }, [4, 3, 2].map((n, col) => __hf4.h(
          "div",
          { key: col, style: { flex: 1, display: "flex", flexDirection: "column", gap: 9 } },
          __hf4.h("div", { style: { height: 8, width: 40, borderRadius: 4, background: alpha(INK, 0.3) } }),
          Array.from({ length: n }, (_, r) => __hf4.h(
            "div",
            { key: r, style: { height: 40, borderRadius: 8, background: col === 1 && r === 0 ? A : L.surface, boxShadow: `0 1px 2px ${alpha(INK, 0.1)}`, padding: 9 } },
            __hf4.h("div", { style: { height: 6, width: 30 + rand(seed + col * 5 + r) * 30, borderRadius: 3, background: col === 1 && r === 0 ? alpha("#ffffff", 0.7) : alpha(INK, 0.18) } })
          ))
        )));
      case "metric":
      default:
        return __hf4.h(
          "svg",
          { width: W, height: H },
          __hf4.h("text", { x: 24, y: 96, fontFamily: FONT.sans, fontSize: 66, fontWeight: 800, fill: INK, letterSpacing: "-0.04em" }, "$2.4M"),
          __hf4.h("rect", { x: 24, y: 116, width: 92, height: 30, rx: 15, fill: alpha(T, 0.22) }),
          __hf4.h("text", { x: 38, y: 137, fontFamily: FONT.sans, fontSize: 17, fontWeight: 700, fill: "#007a69" }, "+12.4%"),
          __hf4.h("path", { d: Array.from({ length: 12 }, (_, k) => `${k ? "L" : "M"}${(24 + k * 22.5).toFixed(1)},${(230 - k * 4 - rand(k + 40) * 26).toFixed(1)}`).join(" "), fill: "none", stroke: A, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" })
        );
    }
  };

  window.HFScene = CardStack;
})();
