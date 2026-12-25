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
  var PITCH = {
    en: {
      motto: "Brand line. Your line here.",
      taglines: [
        "One line for your product here.",
        "Placeholder product copy, written for a brand.",
        "Every part, shown in one place.",
        "Sample copy for a product film.",
        "Plan. Build. Review. Deliver.",
        "Your product, on screen.",
        "From idea to launch.",
        "Start the project. Let the team ship it."
      ],
      features: [
        "Template cards",
        "Page captures",
        "Camera moves",
        "Beat-synced cuts",
        "Sound effects",
        "Motion editor",
        "Video render",
        "Project export"
      ],
      praise: [
        "Placeholder quote from a happy customer.",
        "Sample review text that fills this line.",
        "Our launch shipped the same afternoon.",
        "A second placeholder quote goes right here.",
        "Short sample testimonial for the layout."
      ],
      works: "Placeholder description · Example product line"
    },
    zh: {
      motto: "这里放品牌短句。",
      taglines: [
        "这里放一句产品介绍。",
        "占位文案，替换成你的卖点。",
        "这里放第三句宣传语。",
        "每一项功能，都在这里。",
        "规划、制作、审阅、交付。",
        "把产品放进画面里。"
      ],
      features: ["模板卡片", "页面截图", "镜头运动", "踩点剪辑", "音效", "动效编辑", "视频渲染", "工程导出"],
      praise: [
        "这里放一句用户评价。",
        "占位评价文字。",
        "下午提需求，晚上就上线了。",
        "这里放第四句评价。"
      ],
      works: "占位说明 · 示例产品线"
    }
  };

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var PAPARAZZI_FLASH_DURATION = 140;
  var L = LOOKS.graphite;
  var GOLD = L.accent2;
  var F1 = 30;
  var F2 = 52;
  var F3 = 70;
  var FLASHES = [F1, F2, F3];
  var SETTLE = 6;
  var DECAY = 4;
  var BLOOM = 7;
  var AF = 8;
  var hash2 = (i) => {
    const s = Math.sin(i * 127.3 + 11.7) * 43758.5453;
    return s - Math.floor(s);
  };
  var CARD = { x: 610, y: 176, w: 700, h: 780 };
  var DIGIT = { cx: CARD.x + 350, cy: CARD.y + 412 };
  var POPS = [
    { f: 3, x: 300, y: 300 },
    { f: 9, x: 1620, y: 220 },
    { f: 13, x: 420, y: 780 },
    { f: 18, x: 1500, y: 700 },
    { f: 23, x: 220, y: 520 },
    { f: 27, x: 1760, y: 480 }
  ];
  var Wall = () => {
    const rows = 9;
    const cols = 6;
    return __hf4.h("div", { style: {
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      background: `radial-gradient(ellipse 60% 70% at 50% 28%, #2a2b2f 0%, #18191c 55%, #0d0d0f 100%)`
    } }, Array.from({ length: rows }, (_, r) => __hf4.h("div", { key: r, style: { position: "absolute", left: r % 2 * -170 - 60, top: 20 + r * 124, display: "flex", gap: 0, whiteSpace: "nowrap" } }, Array.from({ length: cols + 1 }, (_2, c) => {
      const mark = (r + c) % 2 === 0;
      return __hf4.h("div", { key: c, style: { width: 340, height: 52, display: "flex", alignItems: "center", justifyContent: "center" } }, mark ? __hf4.h(ShotcraftMark, { size: 52, tone: "dark", style: { opacity: 0.1 } }) : __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 30, fontWeight: 700, letterSpacing: "0.03em", color: alpha("#ffffff", 0.09) } }, BRAND.name));
    }))));
  };
  var Laurel = ({ s = 70 }) => __hf4.h(
    "svg",
    { width: s * 1.6, height: s, viewBox: "0 0 112 70", fill: "none", stroke: GOLD, strokeWidth: 3, strokeLinecap: "round" },
    [-1, 1].map((side) => __hf4.h(
      "g",
      { key: side, transform: side === 1 ? "translate(112 0) scale(-1 1)" : void 0 },
      __hf4.h("path", { d: "M44 64 C24 58 12 42 12 18" }),
      [0, 1, 2, 3].map((k) => {
        const y = 56 - k * 12;
        const x = 30 - k * 4.5;
        return __hf4.h("path", { key: k, d: `M${x} ${y} q -12 -2 -14 -12 q 12 0 14 12`, fill: alpha(GOLD, 0.25) });
      })
    )),
    __hf4.h("path", { d: "M56 22 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z", fill: GOLD, stroke: "none" })
  );
  var Scene = ({ f, live }) => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, fontFamily: FONT.sans, color: L.ink } },
    __hf4.h(Wall, null),
    __hf4.h("div", { style: { position: "absolute", inset: 0, background: `radial-gradient(ellipse 34% 60% at 50% 40%, rgba(255,250,240,0.12) 0%, rgba(255,250,240,0) 70%)` } }),
    live && POPS.map((p, i) => {
      const t = f - p.f;
      if (t < 0 || t > 3)
        return null;
      const a = 1 - t / 3;
      return __hf4.h(
        "div",
        { key: i, style: { position: "absolute", left: p.x - 120, top: p.y - 120, width: 240, height: 240, opacity: a } },
        __hf4.h("div", { style: { position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(230,240,255,0.35) 18%, rgba(255,255,255,0) 60%)" } }),
        __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 118, height: 4, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)" } }),
        __hf4.h("div", { style: { position: "absolute", top: 30, bottom: 30, left: 118, width: 4, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.8), transparent)" } })
      );
    }),
    __hf4.h(
      "div",
      { style: {
        position: "absolute",
        left: CARD.x,
        top: CARD.y,
        width: CARD.w,
        height: CARD.h,
        borderRadius: 40,
        overflow: "hidden",
        background: "linear-gradient(165deg, #2a2b30 0%, #18191c 45%, #121315 100%)",
        boxShadow: `inset 0 0 0 1.5px ${alpha("#ffffff", 0.12)}, inset 0 1.5px 0 ${alpha("#ffffff", 0.22)}, 0 60px 120px -40px rgba(0,0,0,0.95), 0 0 0 1px rgba(0,0,0,0.6)`
      } },
      __hf4.h("div", { style: { position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 40% at 30% 0%, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 70%)" } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 60, top: 56, display: "flex", alignItems: "center", gap: 20 } },
        __hf4.h(Laurel, { s: 52 }),
        __hf4.h("div", { style: { ...type(22, 700, { caps: true }), letterSpacing: "0.24em", color: GOLD } }, "Best in Motion · 2026")
      ),
      __hf4.h("div", { style: { position: "absolute", left: 58, top: 136, ...type(72, 720), letterSpacing: "-0.035em" } }, "Shot of the Year"),
      __hf4.h("div", { style: { position: "absolute", left: 60, right: 60, top: 236, height: 1.5, background: alpha("#ffffff", 0.12) } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 52, top: 262, display: "flex", alignItems: "flex-start", lineHeight: 0.86 } },
        __hf4.h("span", { style: { ...type(110, 700), letterSpacing: "-0.04em", color: L.ink2, marginTop: 22, marginRight: 14 } }, "Take"),
        __hf4.h("span", { style: { ...type(280, 820), letterSpacing: "-0.06em", lineHeight: 0.86 } }, "1")
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 430, top: 336, ...type(44, 580), color: L.ink2, lineHeight: 1.12, whiteSpace: "nowrap" } },
        "first",
        __hf4.h("br", null),
        "prompt,",
        __hf4.h("br", null),
        __hf4.h("span", { style: { color: GOLD } }, "final cut.")
      ),
      __hf4.h("div", { style: { position: "absolute", left: 60, right: 60, top: 624, height: 1.5, background: alpha("#ffffff", 0.12) } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 60, top: 660, display: "flex", alignItems: "center", gap: 22 } },
        __hf4.h(
          "div",
          { style: {
            width: 80,
            height: 80,
            borderRadius: 22,
            background: `linear-gradient(150deg, ${BRAND.paper} 0%, #d6d2c8 100%)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "inset 0 1.5px 0 #fff, 0 10px 24px -10px rgba(0,0,0,0.8)"
          } },
          __hf4.h(ShotcraftMark, { size: 54, tone: "light" })
        ),
        __hf4.h(
          "div",
          null,
          __hf4.h("div", { style: { fontFamily: BRAND.font, fontSize: 44, fontWeight: 700, letterSpacing: "0.01em", lineHeight: 1.3 } }, BRAND.name),
          __hf4.h("div", { style: { ...type(30, 450), color: L.ink3, marginTop: 4 } }, PITCH.en.motto)
        )
      )
    )
  );
  var VIEW_WIDE = { scale: 1, cx: 960, cy: 540 };
  var VIEW_CARD = { scale: 1.6, cx: CARD.x + CARD.w / 2, cy: CARD.y + 290 };
  var VIEW_DIGIT = { scale: 2.8, cx: DIGIT.cx, cy: DIGIT.cy };
  var STILLS = [VIEW_WIDE, VIEW_CARD, VIEW_DIGIT];
  var project = (r, v) => ({
    x: (r.x - v.cx) * v.scale + 960,
    y: (r.y - v.cy) * v.scale + 540,
    w: r.w * v.scale,
    h: r.h * v.scale
  });
  var viewRect = (v) => ({ x: v.cx - 960 / v.scale, y: v.cy - 540 / v.scale, w: 1920 / v.scale, h: 1080 / v.scale });
  var Brackets = ({ x, y, w, h, color, arm = 46, width = 3, opacity = 1 }) => {
    const a = Math.min(arm, w / 3, h / 3);
    const d = `M${x} ${y + a}V${y}H${x + a} M${x + w - a} ${y}H${x + w}V${y + a} M${x + w} ${y + h - a}V${y + h}H${x + w - a} M${x + a} ${y + h}H${x}V${y + h - a}`;
    return __hf4.h("path", { d, stroke: color, strokeWidth: width, fill: "none", opacity, strokeLinecap: "square" });
  };
  var Still = ({ view, f, live }) => __hf4.h(
    "div",
    { style: { position: "absolute", left: 960 / view.scale - view.cx, top: 540 / view.scale - view.cy, width: 1920, height: 1080, zoom: view.scale } },
    __hf4.h(Scene, { f, live })
  );
  var PaparazziFlash = () => {
    const frame = useCurrentFrame3();
    let seg = -1;
    for (let i = 0; i < FLASHES.length; i++)
      if (frame >= FLASHES[i])
        seg = i;
    let settleScale = 1;
    let settleY = 0;
    let bloom = 0;
    if (seg >= 0) {
      const t = 1 - ramp(frame, FLASHES[seg], SETTLE, EASE.out);
      settleScale = 1 + 0.03 * t;
      settleY = -16 * t;
      bloom = 1 - ramp(frame, FLASHES[seg], BLOOM, EASE.out);
    }
    let flash = 0;
    for (const f of FLASHES)
      if (frame >= f && frame <= f + DECAY)
        flash = Math.max(flash, 0.95 * (1 - ramp(frame, f, DECAY, EASE.out)));
    const inFlash = FLASHES.some((f) => frame >= f && frame < f + DECAY);
    const jx = inFlash ? 2 * (hash2(frame * 7 + 1) * 2 - 1) : 0;
    const jy = inFlash ? 2 * (hash2(frame * 13 + 5) * 2 - 1) : 0;
    const liveP = ramp(frame, 0, F1, EASE.smooth);
    const liveScale = mix(1.04, 1.1, liveP);
    const holdPush = seg === 2 ? mix(1, 1.015, ramp(frame, F3 + SETTLE, 64, EASE.smooth)) : 1;
    const popLift = seg === -1 ? POPS.reduce((m, p) => Math.max(m, frame >= p.f && frame <= p.f + 2 ? 0.06 * (1 - (frame - p.f) / 3) : 0), 0) : 0;
    const curView = seg === -1 ? { scale: liveScale, cx: 960, cy: 540 } : STILLS[seg];
    const nextIdx = seg + 1;
    let af = null;
    if (nextIdx < FLASHES.length) {
      const fNext = FLASHES[nextIdx];
      const start = nextIdx === 0 ? F1 - 9 : fNext - AF;
      if (frame >= start && frame < fNext) {
        const target = nextIdx === 0 ? { x: CARD.x - 30, y: CARD.y - 30, w: CARD.w + 60, h: CARD.h + 60 } : viewRect(STILLS[nextIdx]);
        const r = project(target, curView);
        const p = ramp(frame, start, 6, EASE.snappy);
        const k = mix(1.3, 1, p);
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        const locked = frame >= fNext - 3;
        af = __hf4.h(Brackets, { x: cx - r.w * k / 2, y: cy - r.h * k / 2, w: r.w * k, h: r.h * k, color: locked ? GOLD : "#ffffff", width: locked ? 4 : 3, opacity: locked ? 1 : 0.85, arm: 60 });
      }
    }
    const shots = 23 + Math.max(0, seg + 1);
    const lastFlash = seg >= 0 ? FLASHES[seg] : -40;
    const charge = Math.min(1, (frame - lastFlash) / 16);
    const saved = ramp(frame, 84, 12, EASE.out);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: "#0b0b0c", overflow: "hidden" } },
      __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        transformOrigin: "960px 540px",
        transform: `translate(${jx.toFixed(2)}px, ${(jy + settleY).toFixed(2)}px) scale(${(settleScale * holdPush * 1.012).toFixed(5)})`,
        // 定格 = 照片：微去饱和 + 提对比；闪后 7f 过曝回落
        filter: seg >= 0 ? `brightness(${(1 + 0.22 * bloom).toFixed(3)}) contrast(${(1.06 - 0.14 * bloom).toFixed(3)}) saturate(${(0.82 - 0.2 * bloom).toFixed(3)})` : popLift > 0 ? `brightness(${(1 + popLift).toFixed(3)})` : void 0
      } }, seg === -1 ? __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transformOrigin: "960px 540px", transform: `scale(${liveScale.toFixed(5)})` } },
        __hf4.h(Scene, { f: frame, live: true })
      ) : __hf4.h(Still, { view: STILLS[seg], f: FLASHES[seg], live: false })),
      __hf4.h(Vignette, { strength: [0.5, 0.5, 0.56, 0.62][seg + 1], inner: 0.42, color: "#000000" }),
      __hf4.h(Grain, { opacity: 0.1, blend: "soft-light" }),
      __hf4.h(
        "svg",
        { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } },
        __hf4.h(Brackets, { x: 96, y: 84, w: 1728, h: 912, color: "#ffffff", opacity: 0.5, arm: 70, width: 3 }),
        af
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 130, top: 112, display: "flex", alignItems: "center", gap: 12, fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, color: alpha("#ffffff", 0.7), letterSpacing: "0.08em" } },
        __hf4.h("div", { style: { width: 12, height: 12, borderRadius: 6, background: "#ff453a" } }),
        "RAW · 45MP"
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", right: 130, top: 106, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, color: charge >= 1 ? GOLD : alpha("#ffffff", 0.55), letterSpacing: "0.08em" } },
        __hf4.h(
          "svg",
          { width: 30, height: 30, viewBox: "0 0 30 30" },
          __hf4.h("circle", { cx: 15, cy: 15, r: 12, stroke: alpha("#ffffff", 0.2), strokeWidth: 3, fill: "none" }),
          __hf4.h("circle", { cx: 15, cy: 15, r: 12, stroke: charge >= 1 ? GOLD : "#ffffff", strokeWidth: 3, fill: "none", strokeDasharray: `${(charge * 75.4).toFixed(1)} 76`, transform: "rotate(-90 15 15)", strokeLinecap: "round" })
        ),
        charge >= 1 ? "FLASH READY" : "CHARGING"
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 130, bottom: 108, display: "flex", gap: 40, fontFamily: FONT.mono, fontSize: 28, fontWeight: 600, color: alpha("#ffffff", 0.75), letterSpacing: "0.04em" } },
        __hf4.h("span", null, "1/250"),
        __hf4.h("span", null, "F2.8"),
        __hf4.h("span", null, "ISO 1600"),
        __hf4.h("span", { style: { color: alpha("#ffffff", 0.45) } }, "±0.0")
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", right: 130, bottom: 102, display: "flex", alignItems: "baseline", gap: 22, fontFamily: FONT.mono, color: alpha("#ffffff", 0.8) } },
        __hf4.h("span", { style: { fontSize: 24, fontWeight: 700, letterSpacing: "0.1em", color: GOLD, opacity: saved } }, "✓ SAVED"),
        __hf4.h("span", { style: { fontSize: 40, fontWeight: 700, fontVariantNumeric: "tabular-nums" } }, String(shots).padStart(3, "0"))
      ),
      flash > 4e-3 && __hf4.h(AbsoluteFill, { style: { opacity: flash, background: "radial-gradient(ellipse 80% 90% at 50% 45%, #ffffff 0%, #ffffff 45%, rgba(250,250,255,0.86) 100%)" } })
    );
  };

  window.HFScene = PaparazziFlash;
})();
