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

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var CARD_FLIP_REVEAL_DURATION = 150;
  var L = LOOKS.graphite;
  var GOLD = L.accent2;
  var CW = 480;
  var CH = 620;
  var GAP = 48;
  var X0 = (1920 - (CW * 3 + GAP * 2)) / 2;
  var Y = 330;
  var FLIP0 = 22;
  var STAGGER = 12;
  var PRE = 4;
  var FLIP = 16;
  var PEAK_DEG = 194;
  var flipEase = bezier(0.55, 0, 0.3, 1);
  var angleAt = (f, i) => {
    const s = FLIP0 + i * STAGGER;
    if (f < s + PRE)
      return -10 * ramp(f, s, PRE, EASE.out);
    if (f < s + PRE + FLIP)
      return mix(-10, PEAK_DEG, ramp(f, s + PRE, FLIP, flipEase));
    return PEAK_DEG - (PEAK_DEG - 180) * springAt(f, s + PRE + FLIP, { damping: 15, stiffness: 190 });
  };
  var FEATURES = [
    { name: "Prompt", desc: "One line in, a whole film out.", value: "3.2×", label: "faster first cut", bars: [1, 0.31], unit: ["48 min", "15 min"] },
    { name: "Recipes", desc: "Camera moves, pre-tuned.", value: "−41%", label: "time spent keyframing", bars: [1, 0.59], unit: ["6.1 h", "3.6 h"] },
    { name: "Library", desc: "Every shot, one search away.", value: "0.2s", label: "to find the right move", bars: [1, 0.06], unit: ["3.4 s", "0.2 s"] }
  ];
  var FrontUI = ({ i, frame }) => {
    const ink = L.ink, ink2 = L.ink2, ink3 = L.ink3;
    if (i === 0) {
      const caret = Math.floor(frame / 9) % 2 === 0;
      return __hf4.h(
        "div",
        { style: { fontSize: 30, lineHeight: 1.42, color: ink2, fontWeight: 450 } },
        __hf4.h("div", { style: { color: ink } }, "Make a 30s launch film,"),
        __hf4.h(
          "div",
          { style: { color: ink } },
          "open on a crash zoom",
          __hf4.h("span", { style: { display: "inline-block", width: 3, height: 34, verticalAlign: -6, background: caret ? GOLD : "transparent", marginLeft: 2 } }),
          __hf4.h("span", { style: { color: alpha(ink, 0.32) } }, " and")
        ),
        __hf4.h("div", { style: { color: alpha(ink, 0.32) } }, "end on the logo sting."),
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 12, marginTop: 26 } },
          __hf4.h("div", { style: { height: 40, padding: "0 14px", borderRadius: 10, boxShadow: `inset 0 0 0 2px ${alpha(ink, 0.22)}`, display: "flex", alignItems: "center", fontFamily: FONT.mono, fontSize: 22, fontWeight: 600, color: ink } }, "Tab"),
          __hf4.h("div", { style: { fontSize: 24, color: ink3 } }, "to accept")
        )
      );
    }
    if (i === 1) {
      return __hf4.h(
        "div",
        null,
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center" } },
          ["#8a8f99", "#c9b48a", "#6f7480", "#a8acb4"].map((c, k) => __hf4.h("div", { key: k, style: { width: 48, height: 48, borderRadius: 24, background: c, marginLeft: k ? -12 : 0, boxShadow: `0 0 0 3px ${L.surface}` } })),
          __hf4.h("div", { style: { marginLeft: 16, fontSize: 24, color: ink3 } }, "Recipe · crash zoom")
        ),
        ["Push 1 → 1.6 in 6f", "Blur rides the snap", "Land on the downbeat"].map((t, k) => __hf4.h(
          "div",
          { key: k, style: { display: "flex", alignItems: "center", gap: 14, marginTop: k ? 18 : 30 } },
          __hf4.h("div", { style: { width: 8, height: 8, borderRadius: 4, background: k === 0 ? GOLD : alpha(ink, 0.4) } }),
          __hf4.h("div", { style: { fontSize: 30, color: ink, fontWeight: 500 } }, t)
        ))
      );
    }
    return __hf4.h(
      "div",
      null,
      __hf4.h(
        "div",
        { style: { height: 70, borderRadius: 18, background: L.surface2, boxShadow: `inset 0 0 0 1.5px ${alpha(ink, 0.12)}`, display: "flex", alignItems: "center", gap: 14, padding: "0 22px" } },
        __hf4.h(
          "svg",
          { width: 26, height: 26, viewBox: "0 0 26 26" },
          __hf4.h("circle", { cx: 11, cy: 11, r: 8, fill: "none", stroke: ink2, strokeWidth: 2.6 }),
          __hf4.h("path", { d: "M17 17l6 6", stroke: ink2, strokeWidth: 2.6, strokeLinecap: "round" })
        ),
        __hf4.h("div", { style: { fontSize: 30, color: ink, fontWeight: 500 } }, "crash zoom")
      ),
      [["Crash zoom punch", "Card"], ["Zoom-through", "Card"], ["Dolly zoom", "Style"]].map(([t, k2], k) => __hf4.h(
        "div",
        { key: k, style: { display: "flex", alignItems: "center", gap: 16, marginTop: k ? 14 : 26, padding: "0 6px" } },
        __hf4.h("div", { style: { width: 36, height: 44, borderRadius: 7, background: alpha(ink, k === 0 ? 0.9 : 0.16) } }),
        __hf4.h("div", { style: { fontSize: 28, color: k === 0 ? ink : ink2, fontWeight: k === 0 ? 650 : 450 } }, t),
        __hf4.h("div", { style: { marginLeft: "auto", fontSize: 22, color: ink3 } }, k2)
      ))
    );
  };
  var FaceLight = ({ angle, dark }) => {
    const c = Math.abs(Math.cos(angle * Math.PI / 180));
    const shade = (1 - c) * (dark ? 0.55 : 0.4);
    const band = Math.max(0, 1 - Math.abs(angle - 90) / 34);
    const pos = mix(-20, 120, Math.min(1, Math.max(0, (angle - 56) / 68)));
    return __hf4.h(
      __hf4.Fragment,
      null,
      __hf4.h("div", { style: { position: "absolute", inset: 0, background: "#000", opacity: shade } }),
      band > 0.01 && __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        opacity: band * (dark ? 0.5 : 0.35),
        background: `linear-gradient(100deg, rgba(255,255,255,0) ${pos - 12}%, rgba(255,255,255,0.9) ${pos}%, rgba(255,255,255,0) ${pos + 12}%)`
      } })
    );
  };
  var FlipCard = ({ i, frame }) => {
    const angle = angleAt(frame, i);
    const f = FEATURES[i];
    const s = FLIP0 + i * STAGGER;
    const lift = Math.max(0, Math.sin(Math.min(180, Math.max(0, angle)) * Math.PI / 180));
    const land = s + PRE + FLIP;
    const num = springAt(frame, land - 2, { damping: 18, stiffness: 160 });
    const lab = ramp(frame, land + 2, 14, EASE.snappy);
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, perspective: 1600 } },
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `translateZ(${(lift * 60).toFixed(2)}px) rotateY(${angle.toFixed(3)}deg)`
        } },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            borderRadius: 34,
            overflow: "hidden",
            background: `linear-gradient(180deg, #1d1e22 0%, ${L.surface} 48%, #111214 100%)`,
            boxShadow: `inset 0 0 0 1.5px ${alpha("#ffffff", 0.09)}, inset 0 2px 0 ${alpha("#ffffff", 0.08)}`,
            fontFamily: FONT.sans
          } },
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 40, top: 40, display: "flex", alignItems: "center", gap: 12 } },
            __hf4.h(
              "div",
              { style: { fontFamily: FONT.mono, fontSize: 22, fontWeight: 600, color: L.ink3 } },
              "0",
              i + 1
            ),
            __hf4.h("div", { style: { ...type(22, 700, { caps: true }), color: L.ink2, letterSpacing: "0.16em" } }, "Feature")
          ),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 40, right: 40, top: 112 } },
            __hf4.h(FrontUI, { i, frame })
          ),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 40, right: 40, bottom: 40 } },
            __hf4.h("div", { style: { ...type(52, 750), color: L.ink } }, f.name),
            __hf4.h("div", { style: { ...type(28, 450), color: L.ink2, marginTop: 10 } }, f.desc)
          ),
          __hf4.h(FaceLight, { angle, dark: true })
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            borderRadius: 34,
            overflow: "hidden",
            background: "linear-gradient(180deg, #fbfaf7 0%, #f1f0ec 100%)",
            boxShadow: `inset 0 0 0 1.5px rgba(0,0,0,0.06), inset 0 2px 0 rgba(255,255,255,0.9)`,
            fontFamily: FONT.sans,
            color: "#0d0d0f"
          } },
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 40, top: 40, display: "flex", alignItems: "center", gap: 12 } },
            __hf4.h("div", { style: { width: 12, height: 12, borderRadius: 6, background: "#b8925a" } }),
            __hf4.h("div", { style: { ...type(22, 700, { caps: true }), color: "#6b6a66", letterSpacing: "0.16em" } }, f.name)
          ),
          __hf4.h("div", { style: { position: "absolute", left: 40, right: 40, top: 112 } }, ["Before", `With ${BRAND.short}`].map((t, k) => {
            const g = k === 0 ? 1 : ramp(frame, land + 4, 18, EASE.snappy);
            const w = k === 0 ? f.bars[0] : mix(f.bars[0], f.bars[1], g);
            return __hf4.h(
              "div",
              { key: t, style: { marginTop: k ? 26 : 0 } },
              __hf4.h(
                "div",
                { style: { display: "flex", alignItems: "baseline" } },
                __hf4.h("div", { style: { ...type(22, 700, { caps: true }), color: k ? "#0d0d0f" : "#8a8984", letterSpacing: "0.14em" } }, t),
                __hf4.h("div", { style: { marginLeft: "auto", fontFamily: FONT.mono, fontSize: 24, fontWeight: 600, color: k ? "#0d0d0f" : "#8a8984", opacity: k ? lab : 1 } }, f.unit[k])
              ),
              __hf4.h(
                "div",
                { style: { height: 16, borderRadius: 8, marginTop: 10, background: "rgba(0,0,0,0.06)", overflow: "hidden" } },
                __hf4.h("div", { style: { width: `${(w * 100).toFixed(2)}%`, height: "100%", borderRadius: 8, background: k ? "#0d0d0f" : "rgba(0,0,0,0.18)" } })
              )
            );
          })),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 36, right: 30, bottom: 128 } },
            __hf4.h("div", { style: {
              ...type(158, 800),
              letterSpacing: "-0.06em",
              lineHeight: 0.9,
              color: "#0d0d0f",
              whiteSpace: "nowrap",
              transform: `scale(${mix(1.08, 1, num).toFixed(4)})`,
              transformOrigin: "left bottom"
            } }, f.value)
          ),
          __hf4.h("div", { style: {
            position: "absolute",
            left: 40,
            right: 40,
            bottom: 48,
            ...type(34, 550),
            color: "#3d3c39",
            opacity: lab,
            transform: `translateY(${((1 - lab) * 14).toFixed(2)}px)`
          } }, f.label),
          __hf4.h(FaceLight, { angle: 180 - angle, dark: false })
        )
      )
    );
  };
  var CardFlipReveal = () => {
    const frame = useCurrentFrame3();
    const push = 1 + 0.03 * ramp(frame, 0, 150, EASE.smooth);
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden" } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: -0.05 }, fill: { x: 0.5, y: 1.1 }, horizon: 0.88, intensity: 0.9 },
        __hf4.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: Y + CH,
          bottom: 0,
          background: `linear-gradient(180deg, ${alpha("#ffffff", 0.035)} 0%, ${alpha("#ffffff", 0)} 60%)`,
          borderTop: `1px solid ${alpha("#ffffff", 0.06)}`
        } })
      ),
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${push.toFixed(4)})`, transformOrigin: "50% 60%" } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: X0, top: 118, fontFamily: FONT.sans } },
          __hf4.h(
            "div",
            { style: { ...type(26, 700, { caps: true }), color: GOLD, letterSpacing: "0.18em" } },
            __hf4.h(TextReveal, { text: `${BRAND.name} · Launch results`, by: "word", variant: "blur", start: 0, each: 14, gap: 2 })
          ),
          __hf4.h(
            "div",
            { style: { ...type(84, 760), color: L.ink, marginTop: 18 } },
            __hf4.h(TextReveal, { text: "Three features. Three outcomes.", by: "word", variant: "rise", start: 2, each: 18, gap: 2.5 })
          )
        ),
        [0, 1, 2].map((i) => __hf4.h(
          React4.Fragment,
          { key: i },
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: X0 + i * (CW + GAP),
              top: Y + CH + 6,
              width: CW,
              height: CH,
              transform: "scaleY(-1)",
              transformOrigin: "center",
              opacity: 0.22,
              WebkitMaskImage: "linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 26%)",
              maskImage: "linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 26%)"
            } },
            __hf4.h(FlipCard, { i, frame })
          ),
          __hf4.h("div", { style: {
            position: "absolute",
            left: X0 + i * (CW + GAP) + 30,
            width: CW - 60,
            top: Y + CH - 18,
            height: 36,
            borderRadius: "50%",
            background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.7), rgba(0,0,0,0) 70%)",
            transform: `scaleX(${Math.max(0.12, Math.abs(Math.cos(angleAt(frame, i) * Math.PI / 180))).toFixed(3)})`
          } }),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: X0 + i * (CW + GAP), top: Y, width: CW, height: CH } },
            __hf4.h(FlipCard, { i, frame })
          )
        ))
      )
    );
  };

  window.HFScene = CardFlipReveal;
})();
