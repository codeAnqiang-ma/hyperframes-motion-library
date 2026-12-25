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
  var interpolate = window.HFFrameMath.interpolate;
  var STROKE_SEGMENT_BUILD_DURATION = 165;
  var L = LOOKS.aurora;
  var TUBE = "#ff5cab";
  var GLOW = L.accent2;
  var CORE = "#fff2f8";
  var LW = 260;
  var LH = 400;
  var ADV = LW + 70;
  var WORD_W = ADV * 3 + LW;
  var OX = (1920 - WORD_W) / 2;
  var OY = 190;
  var SW = 30;
  var at = (k) => (x) => x + ADV * k;
  var S = at(0);
  var H = at(1);
  var I = at(2);
  var P = at(3);
  var SEGS = [
    // S —— 6 段（两段反向弧拆开）
    { d: `M ${S(228)} 92 C ${S(214)} 44 ${S(176)} 20 ${S(130)} 20` },
    // 0 顶钩
    { d: `M ${S(130)} 20 C ${S(72)} 20 ${S(34)} 54 ${S(34)} 104` },
    // 1 左上弧
    { d: `M ${S(34)} 104 C ${S(34)} 156 ${S(78)} 178 ${S(130)} 196` },
    // 2 上脊
    { d: `M ${S(130)} 196 C ${S(186)} 214 ${S(228)} 240 ${S(228)} 296`, key: true },
    // 3 下脊（钥匙）
    { d: `M ${S(228)} 296 C ${S(228)} 348 ${S(186)} 380 ${S(130)} 380` },
    // 4 右下弧
    { d: `M ${S(130)} 380 C ${S(80)} 380 ${S(42)} 356 ${S(30)} 306` },
    // 5 尾钩
    // H —— 4 段
    { d: `M ${H(34)} 20 L ${H(34)} 196` },
    // 6 左竖上
    { d: `M ${H(34)} 204 L ${H(34)} 380` },
    // 7 左竖下
    { d: `M ${H(226)} 20 L ${H(226)} 380` },
    // 8 右竖
    { d: `M ${H(58)} 200 L ${H(202)} 200`, key: true },
    // 9 中横（钥匙）
    // I —— 2 段
    { d: `M ${I(130)} 20 L ${I(130)} 196` },
    // 10 上
    { d: `M ${I(130)} 204 L ${I(130)} 380` },
    // 11 下
    // P —— 4 段
    { d: `M ${P(34)} 20 L ${P(34)} 196` },
    // 12 竖上
    { d: `M ${P(34)} 204 L ${P(34)} 380` },
    // 13 竖下
    { d: `M ${P(58)} 20 L ${P(140)} 20 C ${P(196)} 20 ${P(228)} 56 ${P(228)} 108` },
    // 14 碗顶
    { d: `M ${P(228)} 108 C ${P(228)} 160 ${P(196)} 196 ${P(140)} 196 L ${P(58)} 196`, key: true }
    // 15 碗底（钥匙）
  ];
  var ORDER = [14, 5, 8, 10, 0, 13, 6, 1, 11, 4, 12, 7, 2, 3, 9, 15];
  var FIRST = 12;
  var SPAN = 60;
  var KEY_AT = [86, 93, 99];
  var STRIKE = 7;
  var REVEAL = KEY_AT[2] + 6;
  var startOf = (rank) => rank < 13 ? FIRST + stagger(rank, 13, SPAN, EASE.out) : KEY_AT[rank - 13];
  var strike = (f, s) => interpolate(f, [s, s + 1, s + 2, s + 3, s + 4, s + 5, s + STRIKE], [0, 1, 0.12, 0.95, 0.4, 1, 0.58], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  var hum = (f, i) => 1 + 0.035 * Math.sin(f * 0.9 + i * 2.3) * Math.sin(f * 0.37 + i);
  var Sign = ({ frame, surge, reveal, idPrefix }) => {
    const lit = SEGS.map((seg, i) => {
      const s = startOf(ORDER.indexOf(i));
      if (frame < s)
        return null;
      const b = strike(frame, s);
      const settled = frame >= s + STRIKE;
      const level = settled ? 0.58 + 0.42 * reveal : b;
      return { i, d: seg.d, b: level * (settled ? hum(frame, i) : 1) * (1 + 0.25 * surge) };
    }).filter((x) => x !== null);
    const dash = { pathLength: 1, strokeDasharray: "0.92 1", strokeDashoffset: -0.04 };
    return __hf4.h(
      "svg",
      { width: 1920, height: 1080, style: { position: "absolute", inset: 0, overflow: "visible" } },
      __hf4.h(
        "defs",
        null,
        __hf4.h(
          "filter",
          { id: `${idPrefix}w`, x: "-20%", y: "-40%", width: "140%", height: "180%" },
          __hf4.h("feGaussianBlur", { stdDeviation: "22" })
        ),
        __hf4.h(
          "filter",
          { id: `${idPrefix}n`, x: "-20%", y: "-40%", width: "140%", height: "180%" },
          __hf4.h("feGaussianBlur", { stdDeviation: "6" })
        )
      ),
      __hf4.h(
        "g",
        { transform: `translate(${OX} ${OY})`, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" },
        __hf4.h("g", { filter: `url(#${idPrefix}w)` }, lit.map((g) => __hf4.h("path", { key: g.i, d: g.d, stroke: GLOW, strokeWidth: SW + 46, opacity: Math.min(1, 0.4 * g.b + 0.4 * surge), ...dash }))),
        __hf4.h("g", { filter: `url(#${idPrefix}n)` }, lit.map((g) => __hf4.h("path", { key: g.i, d: g.d, stroke: TUBE, strokeWidth: SW + 12, opacity: Math.min(1, 0.75 * g.b), ...dash }))),
        lit.map((g) => __hf4.h("path", { key: g.i, d: g.d, stroke: TUBE, strokeWidth: SW, opacity: Math.min(1, 0.35 + 0.65 * g.b), ...dash })),
        lit.map((g) => __hf4.h("path", { key: g.i, d: g.d, stroke: CORE, strokeWidth: SW * 0.32, opacity: Math.min(1, g.b), ...dash }))
      )
    );
  };
  var StrokeSegmentBuild = () => {
    const frame = useCurrentFrame3();
    const litCount = ORDER.reduce((n, _, rank) => n + (frame >= startOf(rank) + 1 ? 1 : 0), 0);
    const reveal = ramp(frame, REVEAL, 8, EASE.snappy);
    const surge = interpolate(frame, [REVEAL, REVEAL + 3, REVEAL + 22], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out });
    const pulse = 1 + 0.02 * surge;
    const ambient = 0.12 + 0.5 * (litCount / SEGS.length) + 0.35 * reveal + 0.3 * surge;
    const push = 1 + 0.035 * ramp(frame, 0, STROKE_SEGMENT_BUILD_DURATION, EASE.smooth);
    const kicker = ramp(frame, REVEAL + 8, 16, EASE.out);
    const FLOOR = 780;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[2] } },
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${push})`, transformOrigin: "50% 45%" } },
        __hf4.h(
          Stage,
          { look: L, keyLight: { x: 0.5, y: 0 }, fill: null, intensity: 0.35, vignette: 0.7 },
          __hf4.h("div", { style: {
            position: "absolute",
            left: 160,
            top: -40,
            width: 1600,
            height: 960,
            opacity: Math.min(1, ambient),
            background: `radial-gradient(ellipse 50% 46% at 50% 46%, ${alpha(GLOW, 0.28)} 0%, ${alpha(L.light, 0.12)} 45%, ${alpha(L.light, 0)} 72%)`
          } }),
          __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: FLOOR, bottom: 0, background: `linear-gradient(180deg, ${alpha("#05030a", 0.55)} 0%, ${alpha("#05030a", 0.85)} 100%)` } }),
          __hf4.h("div", { style: {
            position: "absolute",
            left: 260,
            width: 1400,
            top: FLOOR - 40,
            height: 120,
            opacity: Math.min(1, ambient * 0.9),
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(GLOW, 0.3)} 0%, ${alpha(GLOW, 0)} 70%)`
          } })
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            inset: 0,
            transform: `translateY(${2 * FLOOR}px) scaleY(-1)`,
            transformOrigin: "0 0",
            opacity: 0.42,
            filter: "blur(5px)",
            // 遮罩在镜像前的本地坐标里：本地 y≥FLOOR 会翻到墙上，必须全透明；越往上（离地越远）越淡
            WebkitMaskImage: `linear-gradient(180deg, transparent ${FLOOR - 340}px, rgba(0,0,0,0.9) ${FLOOR - 40}px, #000 ${FLOOR - 1}px, transparent ${FLOOR}px)`
          } },
          __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, transform: `scale(${pulse})`, transformOrigin: `960px ${OY + LH / 2}px` } },
            __hf4.h(Sign, { frame, surge, reveal, idPrefix: "ssbr" })
          )
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, transform: `scale(${pulse})`, transformOrigin: `960px ${OY + LH / 2}px` } },
          __hf4.h(Sign, { frame, surge, reveal, idPrefix: "ssb" })
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 0,
            right: 0,
            top: OY + LH + 62,
            textAlign: "center",
            fontFamily: FONT.sans,
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: "0.34em",
            color: L.ink2,
            opacity: kicker,
            transform: `translateY(${((1 - kicker) * 14).toFixed(2)}px)`
          } },
          __hf4.h("span", { style: { fontFamily: BRAND.font, fontWeight: 700, letterSpacing: "0.06em", color: L.ink } }, BRAND.name),
          __hf4.h("span", { style: { color: TUBE, margin: "0 0.5em 0 0.8em" } }, "●"),
          " ONE PROMPT, ONE FILM"
        )
      )
    );
  };

  window.HFScene = StrokeSegmentBuild;
})();
