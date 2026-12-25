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
  var ORB_FLYLINE_RELAY_DURATION = 165;
  var L = LOOKS.midnight;
  var TAU = Math.PI * 2;
  var bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  };
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var grow = bezier(0.45, 0, 0.2, 1);
  var T0 = 110;
  var TS = 30;
  var drift = (f) => f <= T0 ? f : T0 + 2 * TS / Math.PI * Math.sin(Math.PI / 2 * Math.min(1, (f - T0) / TS));
  var R = 120;
  var LIT_B = 48;
  var LIT_C = 82;
  var ICON_STROKE = { fill: "none", strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" };
  var NODES = [
    {
      x: 400,
      y: 470,
      label: "Brief",
      sub: "One prompt · 1 page",
      litAt: 10,
      inAt: 0,
      orb: "#3d63ff",
      orbSize: 820,
      seed: 1,
      icon: __hf4.h(
        "g",
        { ...ICON_STROKE },
        __hf4.h("rect", { x: -18, y: -44, width: 36, height: 60, rx: 18 }),
        __hf4.h("path", { d: "M-34 0 C -34 22 -18 34 0 34 C 18 34 34 22 34 0 M0 34 V48" })
      )
    },
    {
      x: 960,
      y: 380,
      label: "Storyboard",
      sub: "8 shots · beat-synced",
      litAt: LIT_B,
      inAt: 4,
      orb: L.accent2,
      orbSize: 760,
      seed: 2,
      icon: __hf4.h(
        "g",
        { ...ICON_STROKE },
        __hf4.h("path", { d: "M0 -44 C 4 -14 14 -4 44 0 C 14 4 4 14 0 44 C -4 14 -14 4 -44 0 C -14 -4 -4 -14 0 -44 Z" }),
        __hf4.h("path", { d: "M30 -38 v14 M23 -31 h14" })
      )
    },
    {
      x: 1520,
      y: 470,
      label: "Ship",
      sub: "launch-film.mp4",
      litAt: LIT_C,
      inAt: 8,
      orb: "#7f74ff",
      orbSize: 720,
      seed: 3,
      icon: __hf4.h(
        "g",
        { ...ICON_STROKE },
        __hf4.h("path", { d: "M-40 4 L 38 -34 L 14 40 L 2 12 Z M2 12 L 38 -34" })
      )
    }
  ];
  var surge = (f, at) => f < at ? 0 : f <= at + 5 ? ramp(f, at, 5, EASE.out) : 1 - ramp(f, at + 5, 15, EASE.swift);
  var edge = (n, deg) => ({ x: n.x + R * Math.cos(deg * Math.PI / 180), y: n.y + R * Math.sin(deg * Math.PI / 180) });
  var LINES = [
    { start: LIT_B - 26, dur: 26, p0: edge(NODES[0], -48), p3: edge(NODES[1], 200), lift: 170 },
    { start: LIT_C - 24, dur: 24, p0: edge(NODES[1], -20), p3: edge(NODES[2], 228), lift: 170 }
  ].map((l) => {
    const dx = l.p3.x - l.p0.x;
    const top = Math.min(l.p0.y, l.p3.y) - l.lift;
    return { ...l, p1: { x: l.p0.x + dx * 0.22, y: top }, p2: { x: l.p0.x + dx * 0.78, y: top } };
  });
  var N = 80;
  var Flyline = ({ f, ln }) => {
    const { start, dur, p0, p1, p2, p3 } = ln;
    if (f < start)
      return null;
    const e = grow(Math.min(1, (f - start) / dur));
    const growing = f < start + dur;
    const fade = 1 - ramp(f, start + dur + 4, 14, EASE.swift);
    const dots = ramp(f, start + dur + 6, 14, EASE.out);
    const pts = [];
    const n = Math.max(2, Math.ceil(e * N) + 1);
    for (let i = 0; i < n; i++)
      pts.push(bez(p0, p1, p2, p3, Math.min(i / N, e)));
    const head = bez(p0, p1, p2, p3, e);
    pts[pts.length - 1] = head;
    const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const segs = [];
    if (fade > 0) {
      for (let i = 0; i < pts.length - 1; i++) {
        const k = Math.min(i / N, e) / Math.max(e, 1e-3);
        segs.push(__hf4.h("line", { key: i, x1: pts[i].x, y1: pts[i].y, x2: pts[i + 1].x, y2: pts[i + 1].y, stroke: "#f2f7ff", strokeWidth: 3.2, strokeLinecap: "butt", strokeOpacity: (0.12 + 0.88 * k * k) * fade }));
      }
    }
    const comet = pts.slice(Math.max(0, pts.length - 9)).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const full = Array.from({ length: 23 }, (_, i) => bez(p0, p1, p2, p3, (i + 1) / 24));
    return __hf4.h(
      "g",
      null,
      dots > 0 && full.map((p, i) => __hf4.h("circle", { key: `d${i}`, cx: p.x, cy: p.y, r: 2.6, fill: L.accent, opacity: dots * 0.55 })),
      fade > 0 && __hf4.h(
        "g",
        null,
        __hf4.h("polyline", { points: poly, fill: "none", stroke: L.accent, strokeWidth: 20, strokeLinecap: "round", strokeLinejoin: "round", strokeOpacity: 0.12 * fade }),
        __hf4.h("polyline", { points: poly, fill: "none", stroke: L.accent2, strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round", strokeOpacity: 0.3 * fade }),
        segs
      ),
      growing && __hf4.h(
        "g",
        null,
        __hf4.h("polyline", { points: comet, fill: "none", stroke: "#ffffff", strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round", strokeOpacity: 0.6 }),
        __hf4.h("circle", { cx: head.x, cy: head.y, r: 44, fill: "url(#relayHalo)" }),
        __hf4.h("circle", { cx: head.x, cy: head.y, r: 7.5, fill: "#ffffff" })
      )
    );
  };
  var Node = ({ f, n, ox, oy }) => {
    const enter = ramp(f, n.inAt, 22, EASE.snappy);
    const lit = ramp(f, n.litAt, 8, EASE.out);
    const pulse = f < n.litAt ? 0 : f <= n.litAt + 6 ? ramp(f, n.litAt, 6, EASE.out) : mix(1, 0.35, ramp(f, n.litAt + 6, 16, EASE.out));
    const ring = n.litAt > 20 ? ramp(f, n.litAt, 20, EASE.linear) : 0;
    const x = n.x + ox, y = n.y + oy + (1 - enter) * 40;
    const c = n.orb;
    return __hf4.h(
      "div",
      { style: { position: "absolute", left: 0, top: 0, opacity: enter } },
      ring > 0 && ring < 1 && __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: x,
          top: y,
          width: 0,
          height: 0
        } },
        __hf4.h("div", { style: {
          position: "absolute",
          left: -R * mix(1, 2.3, EASE.snappy(ring)),
          top: -R * mix(1, 2.3, EASE.snappy(ring)),
          width: 2 * R * mix(1, 2.3, EASE.snappy(ring)),
          height: 2 * R * mix(1, 2.3, EASE.snappy(ring)),
          borderRadius: "50%",
          border: `${mix(4, 1, ring).toFixed(2)}px solid ${alpha("#e9f6ff", 0.8 * (1 - ring))}`,
          boxSizing: "border-box"
        } })
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: x - R,
          top: y - R,
          width: 2 * R,
          height: 2 * R,
          borderRadius: "50%",
          background: `radial-gradient(circle at 50% 28%, ${alpha("#2a3a66", 0.92)} 0%, ${alpha("#121a30", 0.94)} 62%, ${alpha("#0b1122", 0.96)} 100%)`,
          boxShadow: `inset 0 0 0 1.5px ${alpha(lit > 0 ? c : "#a0beff", 0.14 + 0.66 * pulse)}, inset 0 2px 0 rgba(255,255,255,0.12), inset 0 0 ${(50 * lit).toFixed(1)}px ${alpha(c, 0.28 * lit)}, 0 0 ${(70 * pulse).toFixed(1)}px ${alpha(c, 0.5 * pulse)}, 0 40px 80px -30px rgba(0,0,0,0.9)`
        } },
        __hf4.h(
          "svg",
          { width: 2 * R, height: 2 * R, viewBox: "-120 -120 240 240", style: { position: "absolute", inset: 0 } },
          __hf4.h("g", { stroke: lit > 0.5 ? "#ffffff" : L.ink3, style: { filter: lit > 0.5 ? `drop-shadow(0 0 10px ${alpha(c, 0.8)})` : void 0 } }, n.icon)
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: x - 260, width: 520, top: y + R + 34, textAlign: "center" } },
        __hf4.h("div", { style: { ...type(52, 650), color: lit > 0.5 ? L.ink : L.ink3 } }, n.label),
        __hf4.h("div", { style: { ...type(32, 450), color: lit > 0.5 ? L.ink2 : alpha(L.ink3, 0.7), marginTop: 10, ...n.label === "Ship" ? { fontFamily: FONT.mono, letterSpacing: "0em" } : null } }, n.sub)
      )
    );
  };
  var OrbFlylineRelay = () => {
    const f = useCurrentFrame3();
    const t = drift(f);
    const cam = 1 + 0.04 * ramp(f, 0, 140, EASE.smooth);
    const fx = mix(700, 1200, ramp(f, 10, 100, EASE.smooth));
    const orbIn = 0.3 + 0.7 * ramp(f, 0, 20, EASE.out);
    const offs = NODES.map((n) => {
      const a = h(n.seed * 7 + 1) * TAU, b = h(n.seed * 7 + 2) * TAU;
      return {
        ox: 120 * Math.sin(TAU * t / (118 + n.seed * 9) + a),
        oy: 90 * Math.sin(TAU * t / (134 - n.seed * 11) + b)
      };
    });
    const nodeOffs = offs.map((o) => ({ ox: o.ox * 0.22, oy: o.oy * 0.22 }));
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[2] } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: -0.05 }, fill: null, intensity: 0.8 }),
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${cam})`, transformOrigin: `${fx}px 470px` } },
        NODES.map((n, i) => {
          const s = surge(f, n.litAt);
          const base = n.litAt <= 10 ? 0.4 + 0.6 * ramp(f, n.litAt, 10, EASE.out) : 0.35 + 0.65 * ramp(f, n.litAt, 8, EASE.out);
          const k = 0.5 * base * (1 + 1.6 * s);
          const sz = n.orbSize * (1 + 0.12 * s);
          const x = n.x + offs[i].ox, y = n.y + offs[i].oy;
          return __hf4.h("div", { key: i, style: {
            position: "absolute",
            left: x - sz / 2,
            top: y - sz / 2,
            width: sz,
            height: sz,
            borderRadius: "50%",
            mixBlendMode: "screen",
            opacity: orbIn,
            background: `radial-gradient(circle closest-side, ${alpha(n.orb, Math.min(1, k))} 0%, ${alpha(n.orb, Math.min(1, k * 0.55))} 25%, ${alpha(n.orb, k * 0.22)} 52%, ${alpha(n.orb, k * 0.06)} 76%, ${alpha(n.orb, 0)} 100%)`
          } });
        }),
        __hf4.h(
          "svg",
          { width: 1920, height: 1080, style: { position: "absolute", inset: 0, overflow: "visible" } },
          __hf4.h(
            "defs",
            null,
            __hf4.h(
              "radialGradient",
              { id: "relayHalo" },
              __hf4.h("stop", { offset: "0%", stopColor: "rgba(255,255,255,0.75)" }),
              __hf4.h("stop", { offset: "30%", stopColor: alpha(L.accent2, 0.35) }),
              __hf4.h("stop", { offset: "100%", stopColor: alpha(L.accent, 0) })
            )
          ),
          LINES.map((ln, i) => {
            const a = nodeOffs[i], b = nodeOffs[i + 1];
            const shift = (p, w) => ({ x: p.x + mix(a.ox, b.ox, w), y: p.y + mix(a.oy, b.oy, w) });
            const moved = { ...ln, p0: shift(ln.p0, 0), p1: shift(ln.p1, 0.25), p2: shift(ln.p2, 0.75), p3: shift(ln.p3, 1) };
            return __hf4.h(Flyline, { key: i, f, ln: moved });
          })
        ),
        NODES.map((n, i) => __hf4.h(Node, { key: i, f, n, ox: nodeOffs[i].ox, oy: nodeOffs[i].oy }))
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 0, right: 0, top: 862, textAlign: "center" } },
        __hf4.h(TextReveal, { text: `Say it once. ${BRAND.name} does the rest.`, by: "word", variant: "rise", start: 92, each: 18, gap: 3.5, style: { ...type(72, 700), color: L.ink }, unitStyle: (i) => i === 3 ? { color: L.accent2 } : {} })
      )
    );
  };

  window.HFScene = OrbFlylineRelay;
})();
