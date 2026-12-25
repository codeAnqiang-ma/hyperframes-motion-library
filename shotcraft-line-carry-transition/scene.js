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
  var velocity = (f, frame) => f(frame + 0.5) - f(frame - 0.5);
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
  var LINE_CARRY_TRANSITION_DURATION = 190;
  var L = LOOKS.sand;
  var LINE_Y = 760;
  var X0 = 336;
  var BAR = 648;
  var TIP_X = 1480;
  var FX0 = 2880;
  var FX1 = 3600;
  var FY0 = 280;
  var SEGS = [
    [X0, LINE_Y, FX0, LINE_Y],
    [FX0, LINE_Y, FX0, FY0],
    [FX0, FY0, FX1, FY0],
    [FX1, FY0, FX1, LINE_Y],
    [FX1, LINE_Y, FX0, LINE_Y]
  ];
  var lens = SEGS.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
  var TOTAL = lens.reduce((s, x) => s + x, 0);
  var PATH = `M ${X0} ${LINE_Y} H ${FX0} V ${FY0} H ${FX1} V ${LINE_Y} H ${FX0}`;
  var PAN0 = 56;
  var PAN1 = 112;
  var camAt = (f) => 1920 * ramp(f, PAN0, PAN1 - PAN0, EASE.smooth);
  var LEAD = TIP_X - X0;
  var drawnAt = (f) => {
    if (f < 46)
      return BAR * ramp(f, 4, 36, EASE.out);
    if (f < PAN0)
      return mix(BAR, LEAD, ramp(f, 46, 10, EASE.swift));
    if (f < PAN1)
      return LEAD + camAt(f);
    return mix(LEAD + 1920, TOTAL, ramp(f, PAN1, 24, EASE.smooth));
  };
  var tipAt = (d) => {
    let r = Math.max(0, Math.min(d, TOTAL));
    for (let i = 0; i < SEGS.length; i++) {
      const [a, b, c, e] = SEGS[i];
      if (r <= lens[i]) {
        const t = r / lens[i];
        return [a + (c - a) * t, b + (e - b) * t];
      }
      r -= lens[i];
    }
    return [FX0, LINE_Y];
  };
  var NAVY = L.accent2;
  var CREAM = "#f7eedf";
  var Poster = ({ w, h, f, mini }) => {
    const sun = mini ? 1 : ramp(f, 140, 22, EASE.snappy);
    const hill = (i) => mini ? 1 : ramp(f, 146 + stagger(i, 2, 6, EASE.out), 20, EASE.snappy);
    const txt = mini ? 1 : ramp(f, 152, 18, EASE.snappy);
    const k = w / 720;
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden", background: CREAM } },
      __hf4.h(
        "svg",
        { width: w, height: h, viewBox: "0 0 720 480", style: { position: "absolute", inset: 0 } },
        __hf4.h("circle", { cx: 468, cy: mix(480, 226, sun), r: 142, fill: L.accent }),
        __hf4.h("path", { d: `M 250 480 Q 540 ${mix(620, 250, hill(0))} 830 480 Z`, fill: NAVY, style: { mixBlendMode: "multiply" } }),
        __hf4.h("path", { d: `M -60 480 Q 150 ${mix(600, 300, hill(1))} 420 480 Z`, fill: L.ink }),
        __hf4.h("rect", { x: 0, y: 420, width: 720, height: 60, fill: L.ink, opacity: hill(1) })
      ),
      !mini && __hf4.h(
        "div",
        { style: { position: "absolute", left: 44 * k, top: 38 * k, overflow: "hidden" } },
        __hf4.h(
          "div",
          { style: { transform: `translateY(${((1 - txt) * 110).toFixed(2)}%)`, ...type(72, 900), color: L.ink, lineHeight: 0.9, letterSpacing: "-0.035em" } },
          "FRAME",
          __hf4.h("br", null),
          "MOTION"
        )
      ),
      !mini && __hf4.h("div", { style: { position: "absolute", left: 44, bottom: 14, ...type(22, 600, { mono: true }), color: CREAM, opacity: txt, letterSpacing: "0.08em" } }, "YOUR LINE HERE.")
    );
  };
  var ExportCard = ({ pct, f }) => {
    const done = pct >= 99.95;
    const check = springAt(f, 40, { damping: 14, stiffness: 220 });
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        left: 280,
        top: 300,
        width: 760,
        height: 500,
        boxSizing: "border-box",
        padding: "48px 56px",
        background: `linear-gradient(180deg, ${L.surface}, #f8f1e6)`,
        borderRadius: 28,
        boxShadow: `inset 0 1px 0 #fff, inset 0 0 0 1px ${L.line}, ${softShadow(22, { color: L.shadow, strength: 0.9 })}`,
        fontFamily: FONT.sans
      } },
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 26 } },
        __hf4.h(
          "div",
          { style: { position: "relative", width: 120, height: 80, borderRadius: 8, overflow: "hidden", boxShadow: `0 0 0 1px ${L.line}`, flex: "none" } },
          __hf4.h(Poster, { w: 120, h: 80, f, mini: true })
        ),
        __hf4.h(
          "div",
          null,
          __hf4.h("div", { style: { ...type(38, 680), color: L.ink } }, "launch-film.mp4"),
          __hf4.h("div", { style: { ...type(28, 500), color: L.ink3, marginTop: 8 } }, "1920×1080 · 30 fps · h264")
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 56, right: 56, top: 236, display: "flex", alignItems: "flex-end" } },
        __hf4.h(
          "div",
          null,
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 12, ...type(30, 600), color: done ? L.accent : L.ink3 } },
            done && __hf4.h(
              "svg",
              { width: 30, height: 30, viewBox: "0 0 30 30", style: { transform: `scale(${check.toFixed(3)})` } },
              __hf4.h("circle", { cx: 15, cy: 15, r: 15, fill: L.accent }),
              __hf4.h("path", { d: "M8.5 15.5 13 20l8.5-9", stroke: "#fff", strokeWidth: 3.2, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" })
            ),
            done ? "Ready to ship" : "Rendering…"
          ),
          __hf4.h(
            "div",
            { style: { ...type(170, 780), color: L.ink, marginTop: 4 } },
            Math.round(pct),
            __hf4.h("span", { style: { ...type(TYPE.h3, 650), color: L.ink3, marginLeft: 6 } }, "%")
          )
        ),
        __hf4.h(
          "div",
          { style: { marginLeft: "auto", ...type(28, 500, { mono: true }), color: L.ink3, paddingBottom: 34 } },
          (pct * 0.48).toFixed(1),
          " / 48 MB"
        )
      ),
      __hf4.h("div", { style: { position: "absolute", left: X0 - 280, top: LINE_Y - 300 - 4, width: BAR, height: 8, background: alpha(L.ink, 0.1) } })
    );
  };
  var LineCarryTransition = () => {
    const f = useCurrentFrame3();
    const cam = camAt(f);
    const drawn = drawnAt(f);
    const vx = -velocity(camAt, f);
    const pct = Math.min(100, Math.min(drawn, BAR) / BAR * 100);
    const [tx, ty] = tipAt(drawn);
    const tipO = 1 - ramp(f, 136, 6, EASE.linear);
    const closed = f >= 136;
    const fillIn = ramp(f, 134, 10, EASE.out);
    const world = { position: "absolute", left: 0, top: 0, width: 3840, height: 1080, transform: `translateX(${(-cam).toFixed(2)}px)` };
    const capIn = (k) => ramp(f, 100 + k * 6, 20, EASE.snappy);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], overflow: "hidden" } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.28, y: 0.02 }, fill: { x: 0.9, y: 0.95 } }),
      __hf4.h(
        SpeedBlur,
        { vx, amount: 0.28, max: 16 },
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, overflow: "hidden" } },
          __hf4.h(
            "div",
            { style: world },
            __hf4.h("div", { style: {
              position: "absolute",
              inset: 0,
              backgroundImage: `radial-gradient(circle, ${alpha(L.ink, 0.13)} 1.7px, ${alpha(L.ink, 0)} 2.3px)`,
              backgroundSize: "60px 60px",
              backgroundPosition: "6px 10px",
              WebkitMaskImage: "linear-gradient(180deg, transparent 6%, #000 28%, #000 80%, transparent 97%)",
              maskImage: "linear-gradient(180deg, transparent 6%, #000 28%, #000 80%, transparent 97%)"
            } }),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 280, top: 214, display: "flex", gap: 18, alignItems: "baseline", ...type(TYPE.label + 4, 700, { caps: true }), letterSpacing: "0.24em" } },
              __hf4.h("span", { style: { color: L.accent } }, "01"),
              __hf4.h("span", { style: { color: L.ink2 } }, "Render")
            ),
            __hf4.h(ExportCard, { pct, f }),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 2080, top: 300, width: 720 } },
              __hf4.h(
                "div",
                { style: { display: "flex", gap: 18, alignItems: "baseline", ...type(TYPE.label + 4, 700, { caps: true }), letterSpacing: "0.24em", opacity: capIn(0) } },
                __hf4.h("span", { style: { color: L.accent } }, "02"),
                __hf4.h("span", { style: { color: L.ink2 } }, "Premiere")
              ),
              __hf4.h("div", { style: { ...type(TYPE.h1, 820), color: L.ink, marginTop: 26 } }, ["Launch", "film."].map((t, k) => __hf4.h(
                "div",
                { key: t, style: { overflow: "hidden", padding: "0.04em 0 0.14em", margin: "-0.04em 0 -0.14em" } },
                __hf4.h("div", { style: { transform: `translateY(${((1 - capIn(k + 0.5)) * 115).toFixed(2)}%)` } }, t)
              ))),
              __hf4.h(
                "div",
                { style: { ...type(TYPE.small, 500), color: L.ink2, marginTop: 30, opacity: capIn(2.2) } },
                "Crafted with ",
                BRAND.name,
                " · 30 fps"
              )
            ),
            closed && __hf4.h(
              "div",
              { style: {
                position: "absolute",
                left: FX0,
                top: FY0,
                width: FX1 - FX0,
                height: LINE_Y - FY0,
                opacity: fillIn,
                boxShadow: softShadow(26 * fillIn, { color: L.shadow, strength: 0.8 })
              } },
              __hf4.h(Poster, { w: FX1 - FX0, h: LINE_Y - FY0, f })
            )
          )
        )
      ),
      __hf4.h(
        "div",
        { style: world },
        __hf4.h(
          "svg",
          { width: 3840, height: 1080, style: { position: "absolute", inset: 0, overflow: "visible" } },
          Array.from({ length: 14 }, (_, i) => {
            const x = 1200 + i * 120;
            const on = ramp(X0 + drawn, x, 40, EASE.out);
            if (on <= 0)
              return null;
            const major = i % 4 === 0;
            return __hf4.h(
              "g",
              { key: i, opacity: on },
              __hf4.h("line", { x1: x, x2: x, y1: LINE_Y + 10, y2: LINE_Y + (major ? 34 : 20), stroke: alpha(L.ink, major ? 0.55 : 0.3), strokeWidth: 2 }),
              major && __hf4.h("text", { x: x + 8, y: LINE_Y + 62, fill: alpha(L.ink, 0.42), style: { ...type(22, 600, { mono: true }) } }, `${(i / 4 + 1) * 12} cm`)
            );
          }),
          __hf4.h("path", { d: PATH, fill: "none", stroke: L.ink, strokeWidth: 8, strokeLinecap: "square", strokeLinejoin: "miter", strokeDasharray: `${drawn.toFixed(2)} ${TOTAL + 20}` }),
          tipO > 1e-3 && __hf4.h(
            "g",
            { opacity: tipO },
            __hf4.h("circle", { cx: tx, cy: ty, r: 30, fill: L.accent, opacity: 0.16 }),
            __hf4.h("circle", { cx: tx, cy: ty, r: 14, fill: L.accent })
          )
        )
      )
    );
  };

  window.HFScene = LineCarryTransition;
})();
