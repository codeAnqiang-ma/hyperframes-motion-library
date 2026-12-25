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
  var stagger = (i, n, span, ease = EASE.linear) => n <= 1 ? 0 : ease(i / (n - 1)) * span;
  var springAt = (frame, start, opts = {}) => spring({ frame: frame - start, fps: 30, config: { damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 170, mass: opts.mass ?? 1 } });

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
  var ShotcraftWordmark = ({ size = 48, tone = "dark", color, mark = true, markScale = 2.1, gap, weight, fontFamily, style }) => __hf3.h(
    "div",
    { style: { display: "inline-flex", alignItems: "center", gap: gap ?? size * 0.5, ...style } },
    mark && __hf3.h(ShotcraftMark, { size: size * markScale, tone }),
    __hf3.h("span", { style: {
      fontFamily: fontFamily ?? BRAND.font,
      fontSize: size,
      fontWeight: weight ?? 700,
      lineHeight: 1,
      letterSpacing: "0.03em",
      whiteSpace: "nowrap",
      color: color ?? (tone === "dark" ? BRAND.paper : BRAND.ink)
    } }, BRAND.name)
  );

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var BLINDS_SLICE_DURATION = 132;
  var L = LOOKS.paper;
  var STRIPS = 12;
  var W = 160;
  var WAVE0 = 24;
  var SPAN = 28;
  var startOf = (i) => WAVE0 + stagger(i, STRIPS, SPAN, (t) => Math.pow(t, 0.78));
  var angleOf = (f, i) => {
    const s = startOf(i);
    return f < s ? 0 : 180 * springAt(f, s, { damping: 13, stiffness: 75 });
  };
  var UNMASK = (() => {
    for (let f = startOf(STRIPS - 1); f < 200; f++) {
      let ok = true;
      for (let k = 0; k < 4; k++)
        if (Math.abs(angleOf(f + k, STRIPS - 1) - 180) > 0.3)
          ok = false;
      if (ok)
        return f;
    }
    return 80;
  })();
  var RED = "#e5432d";
  var CREAM = "#fffaf3";
  var Page = ({ mark, bg, ink, sub, accent, line, chapter, word, dot, body, page, rule = 1 }) => __hf4.h(
    "div",
    { style: { position: "absolute", left: 0, top: 0, width: 1920, height: 1080, background: bg, overflow: "hidden" } },
    Array.from({ length: STRIPS - 1 }, (_, i) => __hf4.h("div", { key: i, style: { position: "absolute", left: (i + 1) * W, top: 0, bottom: 0, width: 1, background: line } })),
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 96, right: 96, top: 92, display: "flex", alignItems: "baseline", color: ink } },
      __hf4.h(
        "div",
        { style: { width: 480, alignSelf: "center" } },
        __hf4.h(ShotcraftWordmark, { size: 30, markScale: 1.6, gap: 14, tone: mark, color: ink })
      ),
      __hf4.h("div", { style: { ...type(28, 500), color: sub, flex: 1 } }, "Shot Recipe Journal"),
      __hf4.h("div", { style: { ...type(26, 500, { mono: true }), color: sub } }, "Nº 07 — 2026")
    ),
    __hf4.h("div", { style: { position: "absolute", left: 96, right: 96, top: 152, height: 2, background: ink, transform: `scaleX(${rule})`, transformOrigin: "0 50%" } }),
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 7 * W, top: 250, width: 4 * W + 40, color: ink } },
      __hf4.h("div", { style: { ...type(28, 800, { caps: true }), letterSpacing: "0.2em", color: accent } }, chapter),
      __hf4.h("div", { style: { ...type(52, 560), lineHeight: 1.14, letterSpacing: "-0.025em", marginTop: 26, whiteSpace: "pre-line" } }, body)
    ),
    __hf4.h(
      "div",
      { style: {
        position: "absolute",
        left: 84,
        bottom: 156,
        color: ink,
        fontFamily: FONT.sans,
        fontSize: 400,
        fontWeight: 850,
        letterSpacing: "-0.065em",
        lineHeight: 0.8,
        whiteSpace: "nowrap"
      } },
      word,
      __hf4.h("span", { style: { color: dot } }, ".")
    ),
    __hf4.h("div", { style: { position: "absolute", right: 96, bottom: 168, color: sub, ...type(28, 500, { mono: true }) } }, page)
  );
  var PageA = () => __hf4.h(Page, { mark: "light", bg: "#f3eee4", ink: L.ink, sub: L.ink2, accent: RED, line: alpha(L.ink, 0.07), chapter: "Chapter 01", word: "Frame", dot: RED, body: "Sample copy for\na product film.", page: "01 / 02" });
  var PageB = ({ rule }) => __hf4.h(Page, { mark: "dark", bg: RED, ink: CREAM, sub: alpha(CREAM, 0.72), accent: L.ink, line: alpha(CREAM, 0.13), chapter: "Chapter 02", word: "Craft", dot: L.ink, body: "Start the work.\nLet the team ship it.", page: "02 / 02", rule });
  var Slice = ({ x, children }) => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, overflow: "hidden" } },
    __hf4.h("div", { style: { position: "absolute", left: -x, top: 0, width: 1920, height: 1080 } }, children)
  );
  var FaceLight = ({ th, lead }) => {
    const r = th * Math.PI / 180;
    const shade = 0.5 * Math.sin(r);
    const spec = 0.22 * Math.max(0, Math.cos((th - 35) * (Math.PI / 70))) * Math.sin(r * 2 > Math.PI ? Math.PI : r * 2);
    return __hf4.h(
      __hf4.Fragment,
      null,
      __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: `linear-gradient(${lead === "left" ? 90 : 270}deg, rgba(20,12,6,${(shade * 0.7).toFixed(3)}) 0%, rgba(20,12,6,${shade.toFixed(3)}) 100%)`
      } }),
      spec > 5e-3 && __hf4.h("div", { style: { position: "absolute", inset: 0, background: `rgba(255,248,236,${spec.toFixed(3)})`, mixBlendMode: "screen" } }),
      __hf4.h("div", { style: { position: "absolute", top: 0, bottom: 0, [lead]: 0, width: 2, background: `rgba(255,250,240,${(0.7 * Math.sin(r)).toFixed(3)})` } })
    );
  };
  var BlindsSlice = () => {
    const frame = useCurrentFrame3();
    const cam = 1 + 6e-3 * ramp(frame, 0, WAVE0, EASE.smooth) + 0.014 * ramp(frame, WAVE0, 26, EASE.smooth) * (1 - ramp(frame, 60, 34, EASE.smooth));
    const rule = frame < UNMASK ? 1 : ramp(frame, UNMASK + 2, 20, EASE.snappy);
    let body;
    if (frame < startOf(0)) {
      body = __hf4.h(PageA, null);
    } else if (frame >= UNMASK) {
      body = __hf4.h(PageB, { rule });
    } else {
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h(AbsoluteFill, { style: { background: "linear-gradient(180deg, #1d1712 0%, #120d0a 100%)" } }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, perspective: 1900, perspectiveOrigin: "50% 50%" } }, Array.from({ length: STRIPS }, (_, i) => {
          const x = i * W;
          const th = angleOf(frame, i);
          const front = th < 90;
          return __hf4.h(
            "div",
            { key: i, style: {
              position: "absolute",
              left: x,
              top: 0,
              width: W,
              height: 1080,
              transformStyle: "preserve-3d",
              transform: `rotateY(${(-th).toFixed(3)}deg)`,
              transformOrigin: "50% 50%"
            } },
            __hf4.h(
              "div",
              { style: { position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", overflow: "hidden" } },
              __hf4.h(
                Slice,
                { x },
                __hf4.h(PageA, null)
              ),
              front && th > 0.05 && __hf4.h(FaceLight, { th, lead: "left" })
            ),
            __hf4.h(
              "div",
              { style: { position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", overflow: "hidden", transform: "rotateY(180deg)" } },
              __hf4.h(
                Slice,
                { x },
                __hf4.h(PageB, null)
              ),
              !front && Math.abs(180 - th) > 0.05 && __hf4.h(FaceLight, { th: Math.min(90, Math.abs(180 - th)), lead: "right" })
            )
          );
        }))
      );
    }
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], overflow: "hidden" } },
      __hf4.h("div", { style: { position: "absolute", inset: 0, transform: `scale(${cam.toFixed(5)})`, transformOrigin: "50% 50%" } }, body),
      __hf4.h(Vignette, { strength: 0.2, inner: 0.5, color: L.shadow }),
      __hf4.h(Grain, { opacity: 0.06 })
    );
  };

  window.HFScene = BlindsSlice;
})();
