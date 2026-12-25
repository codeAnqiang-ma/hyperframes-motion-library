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
  var TYPE = { mega: 260, display: 180, h1: 120, h2: 84, h3: 60, body: 40, small: 32, label: 22 };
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
  var useCurrentFrame3 = __hf4.getFrame;
  var CIRCLE_MATCH_IRIS_DURATION = 165;
  var L = LOOKS.lime;
  var CX = 540;
  var CY = 540;
  var AV_R = 36;
  var RING_R = 300;
  var RING_W = 44;
  var GOAL = 0.87;
  var ROW_H = 108;
  var ROW_PITCH = 124;
  var ROW_X = 384;
  var ROW_W = 1152;
  var rowTop = (i) => CY - ROW_H / 2 + (i - 2) * ROW_PITCH;
  var ME = 2;
  var ROWS = [
    { rank: "01", init: "JO", name: "Jonas Ortega", sub: "Lisbon · 7 films", km: "61", d: "+8" },
    { rank: "02", init: "AS", name: "Aiko Sato", sub: "Osaka · 6 films", km: "53", d: "+3" },
    { rank: "03", init: "MK", name: "You", sub: "Berlin · 6 films", km: "47", d: "+5" },
    { rank: "04", init: "LB", name: "Lena Brandt", sub: "Berlin · 5 films", km: "44", d: "−1" },
    { rank: "05", init: "TN", name: "Theo Nakamura", sub: "Vancouver · 4 films", km: "39", d: "+1" }
  ];
  var STATS = [
    { v: "47", u: "shots", k: "Rendered" },
    { v: "6", u: "films", k: "This week" },
    { v: "4:52", u: "min", k: "Avg render" }
  ];
  var IRIS_EASE = bezier(0.62, 0, 0.32, 1);
  var SWEEP_EASE = bezier(0.4, 0, 0.12, 1);
  var CircleMatchIris = () => {
    const f = useCurrentFrame3();
    const rowIn = (i) => ramp(f, -6 + stagger(i, 5, 14, EASE.out), 16, EASE.snappy);
    const focus = ramp(f, 14, 18, EASE.out);
    const pulse = (s) => ramp(f, s, 5, EASE.snappy) - ramp(f, s + 5, 11, EASE.out);
    const anticip = ramp(f, 40, 7, EASE.swift);
    const avScale = 1 + 0.16 * (pulse(18) + pulse(30)) - 0.1 * anticip;
    const waves = [18, 30].map((s) => {
      const p = ramp(f, s, 22, EASE.out);
      return { r: AV_R + 10 + p * 64, o: f >= s && f < s + 22 ? 0.85 * (1 - p) : 0, w: mix(4, 1, p) };
    });
    const push = ramp(f, 4, 40, EASE.smooth);
    const away = ramp(f, 47, 34, EASE.exit);
    const aScale = 1 + 0.03 * push + 0.19 * away;
    const aDim = 1 - 0.55 * away;
    const grow = ramp(f, 47, 28, EASE.snappy);
    const ringR = mix(AV_R * 0.9, RING_R, grow);
    const ringW = mix(AV_R * 0.9 * 2, RING_W, ramp(f, 47, 22, EASE.snappy));
    const opened = f >= 47;
    const irisR = ringR + ringW / 2 + 10 + 2400 * ramp(f, 54, 30, IRIS_EASE);
    const discToTrack = ramp(f, 50, 14, EASE.out);
    const sweep = GOAL * ramp(f, 60, 58, SWEEP_EASE);
    const circ = 2 * Math.PI * ringR;
    const headA = -Math.PI / 2 + sweep * 2 * Math.PI;
    const hx = CX + Math.cos(headA) * ringR;
    const hy = CY + Math.sin(headA) * ringR;
    const numIn = ramp(f, 58, 16, EASE.out);
    const dialIn = ramp(f, 56, 30, EASE.out);
    const dialRot = (f - 56) * 0.06;
    const breathe = f > 118 ? 0.5 - 0.5 * Math.cos((f - 118) / 9) : 0;
    const rimO = opened ? (1 - ramp(f, 70, 14, EASE.out)) * ramp(f, 49, 4, EASE.out) : 0;
    return __hf4.h(
      "div",
      { style: { width: 1920, height: 1080, position: "relative", overflow: "hidden", background: L.bg[2] } },
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transformOrigin: `${CX}px ${CY}px`, transform: `scale(${aScale.toFixed(4)})`, filter: away > 0 ? `brightness(${aDim.toFixed(3)})` : void 0 } },
        __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: -0.06 }, fill: { x: 0.92, y: 0.98 }, intensity: 0.7, grain: 0, breathe: 0.4 }),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: ROW_X, top: 76, width: ROW_W, display: "flex", alignItems: "flex-end", opacity: ramp(f, 0, 14, EASE.out) } },
          __hf4.h(
            "div",
            null,
            __hf4.h(
              "div",
              { style: { display: "flex", alignItems: "center", gap: 14 } },
              __hf4.h(ShotcraftMark, { size: 34, tone: "dark" }),
              __hf4.h("span", { style: { ...type(TYPE.label + 4, 700), fontFamily: BRAND.font, letterSpacing: "0.03em", color: L.ink } }, BRAND.name),
              __hf4.h("span", { style: { ...type(TYPE.label, 700, { caps: true }), letterSpacing: "0.22em", color: L.accent } }, "· Berlin Studio")
            ),
            __hf4.h("div", { style: { ...type(TYPE.h2, 760), color: L.ink, marginTop: 12 } }, "Week 41")
          ),
          __hf4.h("div", { style: { marginLeft: "auto", ...type(TYPE.small, 500), color: L.ink3, paddingBottom: 10 } }, "Shots rendered")
        ),
        ROWS.map((r, i) => {
          const me = i === ME;
          const p = rowIn(i);
          const dim = me ? 1 : 1 - 0.68 * focus;
          return __hf4.h(
            "div",
            { key: r.rank, style: {
              position: "absolute",
              left: ROW_X,
              top: rowTop(i),
              width: ROW_W,
              height: ROW_H,
              boxSizing: "border-box",
              borderRadius: 22,
              display: "flex",
              alignItems: "center",
              padding: "0 40px 0 36px",
              opacity: p * dim,
              transform: `translateY(${((1 - p) * 26).toFixed(2)}px)`,
              background: me ? `linear-gradient(90deg, ${alpha(L.accent, 0.1 + 0.05 * focus)}, ${alpha(L.surface2, 0.9)} 46%)` : `linear-gradient(180deg, ${alpha("#ffffff", 0.035)}, ${alpha("#ffffff", 0.018)})`,
              boxShadow: me ? `inset 0 0 0 1px ${alpha(L.accent, 0.18 + 0.2 * focus)}, inset 0 1px 0 ${alpha("#ffffff", 0.08)}, 0 30px 60px -30px #000` : `inset 0 0 0 1px ${L.line}, inset 0 1px 0 ${alpha("#ffffff", 0.04)}`
            } },
            __hf4.h("div", { style: { ...type(TYPE.small, 600, { mono: true }), width: 84, color: me ? L.accent : L.ink3 } }, r.rank),
            __hf4.h("div", { style: {
              width: AV_R * 2,
              height: AV_R * 2,
              borderRadius: "50%",
              flex: "none",
              background: me ? "transparent" : `linear-gradient(150deg, #3a3f33, #22261e)`,
              boxShadow: me ? "none" : `inset 0 0 0 1px ${alpha("#ffffff", 0.08)}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...type(26, 650),
              color: L.ink2
            } }, me ? null : r.init),
            __hf4.h(
              "div",
              { style: { marginLeft: 28 } },
              __hf4.h("div", { style: { ...type(TYPE.body, me ? 720 : 600), color: L.ink } }, r.name),
              __hf4.h("div", { style: { ...type(26, 450), color: L.ink3, marginTop: 6 } }, r.sub)
            ),
            __hf4.h(
              "div",
              { style: { marginLeft: "auto", display: "flex", alignItems: "baseline", gap: 26 } },
              __hf4.h("div", { style: { ...type(26, 600, { mono: true }), color: r.d.startsWith("−") ? L.ink3 : alpha(L.accent, 0.8) } }, r.d),
              __hf4.h("div", { style: { ...type(TYPE.h3, 720), color: L.ink, width: 170, textAlign: "right" } }, r.km)
            )
          );
        })
      ),
      !opened && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", inset: 0, pointerEvents: "none" } }, waves.map((w, i) => w.o > 0 && __hf4.h("circle", { key: i, cx: CX, cy: CY, r: w.r * aScale, fill: "none", stroke: L.accent, strokeWidth: w.w, opacity: w.o }))),
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX - AV_R,
          top: CY - AV_R,
          width: AV_R * 2,
          height: AV_R * 2,
          borderRadius: "50%",
          opacity: rowIn(ME),
          transform: `scale(${(avScale * aScale).toFixed(4)})`,
          background: `radial-gradient(circle at 36% 30%, #e6ff86 0%, ${L.accent} 55%, #9fcc12 100%)`,
          boxShadow: `0 0 ${(18 + 40 * (avScale - 1)).toFixed(1)}px ${alpha(L.accent, 0.35 + 1.2 * Math.max(0, avScale - 1))}, inset 0 -3px 6px rgba(40,60,0,0.25)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...type(27, 800),
          color: L.onAccent
        } }, "MK")
      ),
      opened && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("div", { style: {
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(circle at ${CX}px ${CY}px, rgba(0,0,0,0) ${irisR.toFixed(1)}px, rgba(0,0,0,0.45) ${(irisR + 1).toFixed(1)}px, rgba(0,0,0,0) ${(irisR + 90).toFixed(1)}px)`
        } }),
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, clipPath: `circle(${irisR.toFixed(1)}px at ${CX}px ${CY}px)` } },
          __hf4.h("div", { style: {
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at ${CX}px ${CY}px, ${alpha(L.accent, 0.2 + 0.03 * breathe)} 0px, ${alpha(L.accent, 0.06)} 380px, ${alpha(L.accent, 0)} 760px), radial-gradient(ellipse 50% 60% at 78% 14%, ${alpha("#e9f3d4", 0.07)}, rgba(0,0,0,0) 70%), linear-gradient(180deg, #11140d 0%, #0a0c08 55%, #050604 100%)`
          } }),
          __hf4.h(
            "svg",
            { width: 1920, height: 1080, style: { position: "absolute", inset: 0, overflow: "visible" } },
            __hf4.h(
              "defs",
              null,
              __hf4.h(
                "linearGradient",
                { id: "cmi-arc", x1: "0", y1: "0", x2: "1", y2: "1" },
                __hf4.h("stop", { offset: "0%", stopColor: "#f4ffc4" }),
                __hf4.h("stop", { offset: "55%", stopColor: L.accent }),
                __hf4.h("stop", { offset: "100%", stopColor: "#8fbf0c" })
              ),
              __hf4.h(
                "radialGradient",
                { id: "cmi-head" },
                __hf4.h("stop", { offset: "0%", stopColor: "#f6ffd0", stopOpacity: 0.9 }),
                __hf4.h("stop", { offset: "40%", stopColor: L.accent, stopOpacity: 0.35 }),
                __hf4.h("stop", { offset: "100%", stopColor: L.accent, stopOpacity: 0 })
              )
            ),
            __hf4.h("g", { opacity: dialIn, transform: `rotate(${dialRot.toFixed(3)} ${CX} ${CY})` }, Array.from({ length: 120 }, (_, i) => {
              const a = i / 120 * Math.PI * 2;
              const major = i % 10 === 0;
              const r0 = RING_R + 46, r1 = r0 + (major ? 26 : 12);
              return __hf4.h("line", { key: i, x1: CX + Math.cos(a) * r0, y1: CY + Math.sin(a) * r0, x2: CX + Math.cos(a) * r1, y2: CY + Math.sin(a) * r1, stroke: major ? alpha(L.ink, 0.45) : alpha(L.ink, 0.16), strokeWidth: major ? 2.5 : 1.5 });
            })),
            __hf4.h("circle", { cx: CX, cy: CY, r: RING_R - RING_W / 2 - 22, fill: "none", stroke: alpha(L.ink, 0.06 * dialIn), strokeWidth: 1.5 }),
            __hf4.h("circle", { cx: CX, cy: CY, r: ringR, fill: "none", strokeWidth: ringW, stroke: discToTrack < 1 ? `rgba(${mix(198, 40, discToTrack).toFixed(0)},${mix(244, 48, discToTrack).toFixed(0)},${mix(50, 28, discToTrack).toFixed(0)},1)` : "#283018" }),
            sweep > 2e-3 && __hf4.h("circle", { cx: CX, cy: CY, r: ringR, fill: "none", stroke: "url(#cmi-arc)", strokeWidth: ringW, strokeLinecap: "round", strokeDasharray: `${(sweep * circ).toFixed(2)} ${circ.toFixed(2)}`, transform: `rotate(-90 ${CX} ${CY})`, style: { filter: `drop-shadow(0 0 ${(14 + 8 * breathe).toFixed(1)}px ${alpha(L.accent, 0.45)})` } }),
            sweep > 0.01 && __hf4.h("circle", { cx: hx, cy: hy, r: RING_W * 1.25, fill: "url(#cmi-head)" })
          ),
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: CX - 240,
              top: CY - 130,
              width: 480,
              height: 260,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              opacity: numIn,
              transform: `scale(${mix(0.86, 1, ramp(f, 58, 22, EASE.snappy)).toFixed(4)})`
            } },
            __hf4.h(
              "div",
              { style: { ...type(200, 760), color: L.ink, display: "flex", alignItems: "baseline" } },
              Math.round(sweep * 100),
              __hf4.h("span", { style: { ...type(TYPE.h3, 650), color: L.accent, marginLeft: -2 } }, "%")
            ),
            __hf4.h("div", { style: { ...type(TYPE.small, 500), color: L.ink2, marginTop: 8 } }, "of 54-shot goal")
          ),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 1010, top: 262, width: 820 } },
            __hf4.h("div", { style: { ...type(TYPE.label, 700, { caps: true }), letterSpacing: "0.22em", color: L.accent, opacity: ramp(f, 72, 14, EASE.out) } }, "Your week · Mara K."),
            __hf4.h(
              "div",
              { style: { ...type(TYPE.h1, 780), color: L.ink, marginTop: 22 } },
              __hf4.h(TextReveal, { text: "Almost there.", by: "word", variant: "rise", start: 76, each: 20, gap: 5 })
            ),
            __hf4.h("div", { style: { ...type(TYPE.body, 450), color: L.ink2, marginTop: 26, opacity: ramp(f, 86, 18, EASE.out), transform: `translateY(${((1 - ramp(f, 86, 18, EASE.snappy)) * 14).toFixed(2)}px)` } }, "7 shots left — one more render."),
            __hf4.h("div", { style: { display: "flex", gap: 56, marginTop: 64 } }, STATS.map((s, i) => {
              const p = ramp(f, 92 + stagger(i, 3, 10, EASE.out), 18, EASE.snappy);
              return __hf4.h(
                "div",
                { key: s.k, style: { opacity: p, transform: `translateY(${((1 - p) * 22).toFixed(2)}px)` } },
                __hf4.h(
                  "div",
                  { style: { display: "flex", alignItems: "baseline", gap: 8 } },
                  __hf4.h("span", { style: { ...type(TYPE.h3, 720), color: L.ink } }, s.v),
                  __hf4.h("span", { style: { ...type(28, 500), color: L.ink3 } }, s.u)
                ),
                __hf4.h("div", { style: { height: 1, background: L.line, margin: "14px 0 12px", width: "100%" } }),
                __hf4.h("div", { style: { ...type(26, 500), color: L.ink2 } }, s.k)
              );
            })),
            __hf4.h(
              "div",
              { style: {
                marginTop: 56,
                display: "inline-flex",
                alignItems: "center",
                gap: 16,
                padding: "16px 26px",
                borderRadius: 999,
                background: alpha(L.accent, 0.1),
                boxShadow: `inset 0 0 0 1px ${alpha(L.accent, 0.28)}`,
                opacity: ramp(f, 108, 16, EASE.out),
                transform: `translateY(${((1 - ramp(f, 108, 16, EASE.snappy)) * 16).toFixed(2)}px)`
              } },
              __hf4.h(
                "svg",
                { width: 22, height: 22, viewBox: "0 0 22 22" },
                __hf4.h("path", { d: "M11 3 19 15H3z", fill: L.accent })
              ),
              __hf4.h(
                "span",
                { style: { ...type(TYPE.small, 600), color: L.ink } },
                "6 shots to pass Aiko for ",
                __hf4.h("span", { style: { color: L.accent } }, "#2")
              )
            )
          )
        ),
        rimO > 0.01 && __hf4.h(
          "svg",
          { width: 1920, height: 1080, style: { position: "absolute", inset: 0, pointerEvents: "none" } },
          __hf4.h("circle", { cx: CX, cy: CY, r: irisR, fill: "none", stroke: L.accent, strokeWidth: 2, opacity: 0.7 * rimO, style: { filter: `drop-shadow(0 0 10px ${alpha(L.accent, 0.6)})` } })
        )
      ),
      __hf4.h(Grain, { opacity: 0.08, blend: "soft-light" })
    );
  };

  window.HFScene = CircleMatchIris;
})();
