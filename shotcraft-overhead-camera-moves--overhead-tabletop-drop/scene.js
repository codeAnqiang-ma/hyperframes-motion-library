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
  var OVERHEAD_TABLETOP_DROP_DURATION = 140;
  var L = LOOKS.graphite;
  var PAPER = "#f4f1ea";
  var INK = "#141414";
  var INK2 = "#5f5c56";
  var INK3 = "#9b968c";
  var RULE = "rgba(20,20,20,0.1)";
  var GOLD = "#b8893a";
  var SERIF_STACK = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
  var CARD_W = 996;
  var CARD_H = 560;
  var GAP = 150;
  var PITCH = CARD_W + GAP;
  var RES = 2;
  var INNER = CARD_H * RES / 1080;
  var PAN_END = 50;
  var DROP = 58;
  var DROP_END = 86;
  var SETTLE_END = 94;
  var DIVE = bezier(0.36, 0, 0.12, 1);
  var DIVE_SCALE = bezier(0.45, -0.18, 0.12, 1);
  var Nav = ({ active }) => __hf4.h(
    "div",
    { style: { position: "absolute", left: 150, right: 150, top: 60, height: 64, display: "flex", alignItems: "center", fontFamily: FONT.sans } },
    __hf4.h(ShotcraftMark, { size: 44, tone: "light", style: { marginRight: 14, flex: "none" } }),
    __hf4.h("div", { style: { ...type(32, 700), fontFamily: BRAND.font, letterSpacing: "0.03em", color: INK } }, BRAND.name),
    __hf4.h("div", { style: { display: "flex", gap: 46, marginLeft: 90, ...type(26, 550), color: INK2 } }, ["Product", "Shots", "Changelog", "Docs"].map((n) => __hf4.h("span", { key: n, style: { color: n === active ? INK : INK2, fontWeight: n === active ? 700 : 550 } }, n))),
    __hf4.h("div", { style: { marginLeft: "auto", padding: "16px 30px", borderRadius: 999, background: INK, color: PAPER, ...type(24, 650) } }, "View source")
  );
  var DAYS = ["Open", "Hook", "Demo", "Proof", "Outro"];
  var BLOCKS = [
    { d: 0, y: 40, h: 120, t: "Tilt reveal" },
    { d: 1, y: 190, h: 150, t: "Crash zoom" },
    { d: 2, y: 60, h: 100, t: "Whip pan" },
    { d: 3, y: 230, h: 120, t: "Drone dive" },
    { d: 4, y: 40, h: 140, t: "Logo sting" },
    { d: 0, y: 300, h: 110, t: "Title card" },
    { d: 4, y: 290, h: 110, t: "End card" }
  ];
  var Planner = ({ slot }) => {
    const colW = 126;
    const x0 = 38;
    const s = Math.max(0, slot);
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        left: 1080,
        top: 250,
        width: 690,
        height: 600,
        borderRadius: 28,
        background: "#1a1a1c",
        boxShadow: "0 40px 80px -30px rgba(20,16,8,0.55), 0 0 0 1px rgba(0,0,0,0.2)",
        overflow: "hidden",
        fontFamily: FONT.sans
      } },
      __hf4.h("div", { style: { position: "absolute", left: 40, top: 32, ...type(30, 700), color: "#f4f4f2" } }, "Launch film"),
      __hf4.h("div", { style: { position: "absolute", right: 40, top: 36, ...type(24, 550), color: "#8f8c86" } }, "0:42 · 30 fps"),
      DAYS.map((d, i) => __hf4.h("div", { key: d, style: { position: "absolute", left: x0 + i * colW, top: 96, width: colW - 12, ...type(22, 650, { caps: true }), color: "#8f8c86", letterSpacing: "0.12em" } }, d)),
      __hf4.h("div", { style: { position: "absolute", left: 40, right: 40, top: 132, height: 1, background: "rgba(255,255,255,0.1)" } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 0, top: 150, width: 700, height: 440 } },
        BLOCKS.map((b, i) => {
          const push = b.d === 2 ? 150 * s : 0;
          return __hf4.h("div", { key: i, style: {
            position: "absolute",
            left: x0 + b.d * colW,
            top: b.y + push,
            width: colW - 12,
            height: b.h,
            borderRadius: 14,
            background: "#2a2a2d",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
            padding: "14px 14px",
            boxSizing: "border-box",
            ...type(22, 600),
            color: "#c9c6bf",
            lineHeight: 1.18
          } }, b.t);
        }),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: mix(760, x0 + 2 * colW, slot),
            top: 60,
            width: colW - 12,
            height: 136,
            borderRadius: 14,
            background: "linear-gradient(180deg, #e8c983 0%, #d4a85a 100%)",
            padding: "14px 14px",
            boxSizing: "border-box",
            boxShadow: `0 ${12 + 18 * (1 - s)}px ${26 + 20 * (1 - s)}px -8px rgba(212,168,90,0.45), inset 0 1px 0 rgba(255,255,255,0.5)`,
            ...type(22, 750),
            color: "#2a1e08",
            lineHeight: 1.18
          } },
          "Hero shot",
          __hf4.h("div", { style: { ...type(19, 650), color: "rgba(42,30,8,0.65)", marginTop: 8 } }, "120f")
        )
      )
    );
  };
  var HomePage = ({ slot }) => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: PAPER, fontFamily: FONT.sans } },
    __hf4.h(Nav, { active: "Product" }),
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 150, top: 290 } },
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 16, ...type(24, 700, { caps: true }), color: GOLD, letterSpacing: "0.18em" } },
        __hf4.h("div", { style: { width: 36, height: 2, background: GOLD } }),
        "For any coding agent"
      ),
      __hf4.h(
        "div",
        { style: { ...type(148, 800), color: INK, marginTop: 34, lineHeight: 0.98, letterSpacing: "-0.05em" } },
        "Brand line.",
        __hf4.h("br", null),
        __hf4.h("span", { style: { fontFamily: SERIF_STACK, fontStyle: "italic", fontWeight: 400, letterSpacing: "-0.03em" } }, "Your line here.")
      ),
      __hf4.h("div", { style: { ...type(34, 450), color: INK2, marginTop: 44, width: 860, lineHeight: 1.4 } }, "Placeholder product copy, written for a brand. From idea to launch."),
      __hf4.h(
        "div",
        { style: { display: "flex", gap: 22, marginTop: 52 } },
        __hf4.h("div", { style: { padding: "22px 40px", borderRadius: 999, background: INK, color: PAPER, ...type(28, 650) } }, "Get the skill"),
        __hf4.h("div", { style: { padding: "22px 40px", borderRadius: 999, boxShadow: `inset 0 0 0 2px ${RULE}`, color: INK, ...type(28, 600) } }, "Watch the film →")
      )
    ),
    __hf4.h(Planner, { slot })
  );
  var PLANS = [
    { n: "Crash zoom", p: "2s", u: "60 frames", d: "Punch in on the one number that matters." },
    { n: "Drone dive", p: "4s", u: "120 frames", d: "Fall from the overview straight into the hero.", hi: true },
    { n: "Whip pan", p: "1s", u: "30 frames", d: "Cut between pages at full speed." }
  ];
  var ShotsPage = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: PAPER, fontFamily: FONT.sans } },
    __hf4.h(Nav, { active: "Shots" }),
    __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", ...type(104, 800), color: INK, letterSpacing: "-0.045em" } }, "Pick a shot."),
    __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 336, textAlign: "center", ...type(32, 450), color: INK2 } }, "Sample copy for a product film."),
    __hf4.h("div", { style: { position: "absolute", left: 200, right: 200, top: 450, display: "flex", gap: 40 } }, PLANS.map((pl) => __hf4.h(
      "div",
      { key: pl.n, style: {
        flex: 1,
        height: 500,
        borderRadius: 28,
        padding: "44px 44px",
        boxSizing: "border-box",
        background: pl.hi ? INK : "#fbf9f4",
        color: pl.hi ? PAPER : INK,
        boxShadow: pl.hi ? "0 30px 60px -24px rgba(20,16,8,0.5)" : `inset 0 0 0 2px ${RULE}`
      } },
      __hf4.h("div", { style: { ...type(30, 650), color: pl.hi ? "#e4c58a" : INK2 } }, pl.n),
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "baseline", gap: 10, marginTop: 30 } },
        __hf4.h("div", { style: { ...type(120, 800), letterSpacing: "-0.05em" } }, pl.p),
        __hf4.h(
          "div",
          { style: { ...type(26, 500), opacity: 0.6 } },
          "/ ",
          pl.u
        )
      ),
      __hf4.h("div", { style: { ...type(28, 450), opacity: 0.72, marginTop: 30, lineHeight: 1.4 } }, pl.d)
    )))
  );
  var LOG = [
    { v: "2.4", d: "Sep 12", t: "Motion workbench", b: "Tune every shot on a timeline, then render in one click." },
    { v: "2.3", d: "Aug 28", t: "Project export", b: "Hand the finished cut to your editor as a native draft." },
    { v: "2.2", d: "Aug 09", t: "Beat-synced cuts", b: "Every cut lands on the music, frame-accurate." }
  ];
  var ChangelogPage = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: PAPER, fontFamily: FONT.sans } },
    __hf4.h(Nav, { active: "Changelog" }),
    __hf4.h("div", { style: { position: "absolute", left: 150, top: 200, ...type(104, 800), color: INK, letterSpacing: "-0.045em" } }, "Changelog"),
    __hf4.h("div", { style: { position: "absolute", left: 150, right: 150, top: 380 } }, LOG.map((e) => __hf4.h(
      "div",
      { key: e.v, style: { display: "flex", gap: 60, padding: "38px 0", borderTop: `2px solid ${RULE}` } },
      __hf4.h(
        "div",
        { style: { width: 260 } },
        __hf4.h(
          "div",
          { style: { display: "inline-block", padding: "8px 18px", borderRadius: 999, background: INK, color: PAPER, ...type(24, 700) } },
          "v",
          e.v
        ),
        __hf4.h("div", { style: { ...type(26, 500), color: INK3, marginTop: 14 } }, e.d)
      ),
      __hf4.h(
        "div",
        null,
        __hf4.h("div", { style: { ...type(48, 750), color: INK } }, e.t),
        __hf4.h("div", { style: { ...type(28, 450), color: INK2, marginTop: 12 } }, e.b)
      )
    )))
  );
  var PageCard = ({ x, lift = 0, children }) => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      left: x - CARD_W * RES / 2,
      top: -(CARD_H * RES) / 2,
      width: CARD_W * RES,
      height: CARD_H * RES,
      borderRadius: 10 * RES,
      overflow: "hidden",
      boxSizing: "border-box",
      background: PAPER,
      boxShadow: `${softShadow((4 + lift * 1.6) * RES, { strength: 3.2, color: "#000000" })}, inset 0 ${RES}px 0 rgba(255,255,255,0.7)`,
      backfaceVisibility: "hidden",
      transform: `translateZ(${4 + lift}px) scale(${1 / RES})`
    } },
    __hf4.h("div", { style: { width: 1920, height: 1080, zoom: INNER, position: "relative" } }, children)
  );
  var DeskTag = ({ x, n, label, on }) => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      left: x - CARD_W / 2,
      top: CARD_H / 2 + 34,
      width: CARD_W,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 18,
      fontFamily: FONT.mono,
      fontSize: 30,
      letterSpacing: "0.16em",
      color: alpha(L.ink, 0.42 + 0.5 * on),
      transform: "translateZ(1px)"
    } },
    __hf4.h("span", { style: { color: on > 0.5 ? L.accent2 : alpha(L.ink, 0.5) } }, n),
    __hf4.h("span", { style: { flex: "none", width: 40, height: 2, background: alpha(L.ink, 0.25) } }),
    __hf4.h("span", null, label)
  );
  var OverheadTabletopDrop = () => {
    const f = useCurrentFrame3();
    const panX = mix(760, -360, ramp(f, 0, PAN_END, EASE.smooth));
    const d = ramp(f, DROP, DROP_END - DROP, DIVE);
    const ds = ramp(f, DROP, DROP_END - DROP, DIVE_SCALE);
    const rotX = f < DROP_END ? mix(62, -1.6, d) : f < 90 ? mix(-1.6, 0.5, ramp(f, DROP_END, 4, EASE.smooth)) : mix(0.5, 0, ramp(f, 90, 4, EASE.smooth));
    const push = mix(1, 1.012, ramp(f, SETTLE_END, 46, EASE.smooth));
    const scale = (f < DROP_END ? mix(1, 2.04, ds) : mix(2.04, 2, ramp(f, DROP_END, SETTLE_END - DROP_END, EASE.smooth))) * push;
    const tx = f <= DROP ? panX : mix(-360, 0, d);
    const pick = ramp(f, 44, 16, EASE.out);
    const lift = 16 * (pick - ramp(f, 70, 18, EASE.smooth));
    const tilt = Math.max(0, Math.min(1, rotX / 62));
    const slot = ramp(f, 98, 20, EASE.overshoot);
    const pool = (x, k) => `radial-gradient(ellipse 820px 620px at ${2800 + x}px 3200px, ${alpha("#f2efe6", 0.2 * k)} 0%, ${alpha("#f2efe6", 0.07 * k)} 45%, ${alpha("#f2efe6", 0)} 75%)`;
    const side = 1 - 0.65 * pick;
    const hero = 1 + 0.25 * pick;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[2], overflow: "hidden" } },
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 42%" } },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 0,
            height: 0,
            transformStyle: "preserve-3d",
            transform: `translateX(${tx}px) rotateX(${rotX}deg) scale(${scale})`
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            left: -2800,
            top: -3200,
            width: 5600,
            height: 4100,
            backfaceVisibility: "hidden",
            background: [
              pool(-PITCH, side),
              pool(0, hero),
              pool(PITCH, side),
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1.5px, transparent 1.5px, transparent 400px)",
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1.5px, transparent 1.5px, transparent 400px)",
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.022) 0px, rgba(255,255,255,0.022) 1px, transparent 1px, transparent 80px)",
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.022) 0px, rgba(255,255,255,0.022) 1px, transparent 1px, transparent 80px)",
              `linear-gradient(180deg, ${L.bg[0]}, ${L.bg[1]})`
            ].join(", ")
          } }),
          __hf4.h(DeskTag, { x: -PITCH, n: "01", label: "SHOTS", on: 0 }),
          __hf4.h(DeskTag, { x: 0, n: "02", label: "HOME", on: pick }),
          __hf4.h(DeskTag, { x: PITCH, n: "03", label: "CHANGELOG", on: 0 }),
          __hf4.h(
            PageCard,
            { x: -PITCH },
            __hf4.h(ShotsPage, null)
          ),
          __hf4.h(
            PageCard,
            { x: 0, lift },
            __hf4.h(HomePage, { slot })
          ),
          __hf4.h(
            PageCard,
            { x: PITCH },
            __hf4.h(ChangelogPage, null)
          ),
          [-PITCH, PITCH].map((x) => __hf4.h("div", { key: x, style: {
            position: "absolute",
            left: x - CARD_W / 2,
            top: -CARD_H / 2,
            width: CARD_W,
            height: CARD_H,
            borderRadius: 10,
            background: L.bg[1],
            opacity: 0.08 + 0.34 * pick,
            transform: "translateZ(5px)",
            pointerEvents: "none"
          } }))
        )
      ),
      [-PITCH, 0, PITCH].map((x, i) => {
        const k = (i === 1 ? hero : side) * tilt;
        if (k < 0.02)
          return null;
        const cx = 960 + tx + x * 0.92;
        return __hf4.h(
          "div",
          { key: x, style: {
            position: "absolute",
            left: cx - 560,
            top: -60,
            width: 1120,
            height: 560,
            pointerEvents: "none",
            opacity: k,
            filter: "blur(26px)",
            mixBlendMode: "screen"
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            inset: 0,
            clipPath: "polygon(44% 0, 56% 0, 90% 100%, 10% 100%)",
            background: `linear-gradient(180deg, ${alpha("#f2efe6", 0.22)} 0%, ${alpha("#f2efe6", 0.09)} 60%, ${alpha("#f2efe6", 0)} 100%)`
          } })
        );
      }),
      __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: `linear-gradient(180deg, ${alpha(L.bg[2], 0.95 * tilt)} 0%, ${alpha(L.bg[2], 0.55 * tilt)} 24%, ${alpha(L.bg[2], 0)} 48%)`
      } }),
      __hf4.h(Vignette, { strength: 0.12 + 0.45 * tilt, inner: 0.45, color: "#000000" }),
      __hf4.h(Grain, { opacity: 0.04 + 0.05 * tilt, blend: "soft-light" })
    );
  };

  window.HFScene = OverheadTabletopDrop;
})();
