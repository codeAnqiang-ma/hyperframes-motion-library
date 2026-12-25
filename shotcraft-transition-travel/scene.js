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

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var useId = __hf4.React.useId;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var LETTERFORM_ZOOM_DURATION = 150;
  var L = LOOKS.ember;
  var WORD = "EDITS";
  var FS = 560;
  var BASELINE = 712;
  var ORIGIN = { x: 973, y: 515 };
  var ZOOM_MAX = 30;
  var PUSH0 = 34;
  var PUSH1 = 86;
  var PAGE_ZOOM = 0.08;
  var GHOSTS = [
    { lag: 3.2, a: 0.12 },
    { lag: 2.4, a: 0.16 },
    { lag: 1.6, a: 0.22 },
    { lag: 0.8, a: 0.3 }
  ];
  var pushCurve = bezier(0.6, 0, 0.85, 0.5);
  var plateScale = (f) => {
    const creep = 1 + 0.03 * ramp(f, 0, 26, EASE.smooth);
    const inhale = 1 - 0.02 * ramp(f, 26, 8, EASE.smooth) * (1 - ramp(f, PUSH0, 8, EASE.out));
    const u = ramp(f, PUSH0, PUSH1 - PUSH0, pushCurve);
    return creep * inhale * Math.pow(ZOOM_MAX, u);
  };
  var pageScale = (f) => {
    const u = ramp(f, PUSH0, PUSH1 - PUSH0, pushCurve);
    const P = f <= PUSH1 ? 0.7 * u : 0.7 + 0.3 * ramp(f, PUSH1, 30, EASE.out);
    return 1 + PAGE_ZOOM * P;
  };
  var titleFont = { fontFamily: FONT.sans, fontWeight: 900, fontSize: FS, letterSpacing: "-0.02em" };
  var SHOTS = [
    { code: "sh01", name: "Invisible cut", f: 110 },
    { code: "sh02", name: "Letterform zoom", f: 150 },
    { code: "sh03", name: "Light leak burn", f: 130 },
    { code: "sh04", name: "Versus slam", f: 105 }
  ];
  var INK = "#1c0a02";
  var REVEAL0 = 64;
  var REVEAL_DUR = 26;
  var NextPage = ({ frame }) => {
    const reveal = ramp(frame, REVEAL0, REVEAL_DUR, EASE.out);
    const defocus = 18 * (1 - reveal);
    const count = Math.round(12 * ramp(frame, 96, 30, EASE.snappy));
    const live = springAt(frame, 124, { damping: 15, stiffness: 240 });
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden" } },
      __hf4.h(AbsoluteFill, { style: { background: "linear-gradient(128deg, #ffcf5a 0%, #ff9a3c 34%, #ff6b2c 62%, #c2370e 100%)" } }),
      __hf4.h(AbsoluteFill, { style: { background: "radial-gradient(circle 520px at 1450px 540px, rgba(255,236,170,0.75) 0%, rgba(255,200,110,0.25) 45%, rgba(255,160,80,0) 72%)" } }),
      __hf4.h(AbsoluteFill, { style: { background: "radial-gradient(ellipse 70% 60% at 20% 100%, rgba(120,20,0,0.35) 0%, rgba(120,20,0,0) 70%)" } }),
      __hf4.h(AbsoluteFill, { style: {
        opacity: 1 - reveal,
        background: "radial-gradient(ellipse 380px 340px at 1390px 580px, rgba(255,246,228,0.55) 0%, rgba(255,240,220,0) 100%), radial-gradient(ellipse 520px 260px at 560px 500px, rgba(110,25,0,0.22) 0%, rgba(110,25,0,0) 100%)"
      } }),
      reveal > 0 && __hf4.h(
        AbsoluteFill,
        { style: { opacity: reveal, filter: defocus > 0.05 ? `blur(${defocus.toFixed(2)}px)` : void 0 } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 200, right: 230, top: 122, display: "flex", alignItems: "center", color: INK } },
          __hf4.h(
            "div",
            { style: { width: 46, height: 46, borderRadius: 13, background: INK, display: "flex", alignItems: "center", justifyContent: "center" } },
            __hf4.h(ShotcraftMark, { size: 34, tone: "dark" })
          ),
          __hf4.h("div", { style: { fontFamily: BRAND.font, fontSize: 34, fontWeight: 700, letterSpacing: "0.03em", marginLeft: 16 } }, BRAND.name),
          __hf4.h("div", { style: { flex: 1 } }),
          ["Shots", "Workbench", "Gallery"].map((s) => __hf4.h("div", { key: s, style: { ...type(28, 550), marginLeft: 48, opacity: 0.72 } }, s)),
          __hf4.h("div", { style: { ...type(28, 650), marginLeft: 48, padding: "14px 28px", borderRadius: 999, background: INK, color: "#ffe7c4" } }, "Render")
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 200, top: 312, width: 860, color: INK } },
          __hf4.h("div", { style: { ...type(26, 750, { caps: true }), letterSpacing: "0.2em", opacity: 0.62 } }, "Launch film · Final cut"),
          __hf4.h(
            "div",
            { style: { ...type(140, 820), letterSpacing: "-0.05em", lineHeight: 0.92, marginTop: 30 } },
            "Every shot.",
            __hf4.h("br", null),
            "One prompt."
          ),
          __hf4.h("div", { style: { ...type(40, 480), lineHeight: 1.3, marginTop: 40, opacity: 0.78, width: 720 } }, "Storyboard, animate, sound-design and deliver — cut to the beat.")
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 1070,
            top: 282,
            width: 640,
            height: 600,
            borderRadius: 32,
            background: "linear-gradient(180deg, rgba(255,250,242,0.94) 0%, rgba(255,240,224,0.88) 100%)",
            border: `1px solid ${alpha("#ffffff", 0.7)}`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.9), 0 6px 14px rgba(110,30,0,0.18), 0 50px 100px -24px rgba(120,30,0,0.45)`,
            padding: "40px 48px",
            boxSizing: "border-box",
            color: INK
          } },
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "center" } },
            __hf4.h("div", { style: { ...type(26, 500, { mono: true }), color: alpha(INK, 0.55) } }, "launch-film.mp4"),
            __hf4.h("div", { style: { flex: 1 } }),
            __hf4.h(
              "div",
              { style: {
                ...type(22, 750, { caps: true }),
                letterSpacing: "0.16em",
                padding: "8px 16px",
                borderRadius: 999,
                background: INK,
                color: "#ffd46a",
                display: "flex",
                alignItems: "center",
                gap: 10,
                transform: `scale(${mix(0.6, 1, live).toFixed(4)})`,
                opacity: Math.min(1, live * 1.5)
              } },
              __hf4.h("div", { style: { width: 10, height: 10, borderRadius: 5, background: "#ffb02e", boxShadow: "0 0 10px #ffb02e" } }),
              "Done"
            )
          ),
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "baseline", marginTop: 34 } },
            __hf4.h("div", { style: { ...type(132, 820), letterSpacing: "-0.05em", width: 168, textAlign: "right" } }, count),
            __hf4.h("div", { style: { ...type(60, 650), color: alpha(INK, 0.32), marginLeft: 14 } }, "/12"),
            __hf4.h("div", { style: { ...type(32, 520), color: alpha(INK, 0.6), marginLeft: 22 } }, "shots rendered")
          ),
          __hf4.h("div", { style: { marginTop: 34 } }, SHOTS.map((r, i) => {
            const fill = ramp(frame, 100 + [0, 4, 10, 18][i], 22, EASE.snappy);
            const on = fill > 0.02;
            return __hf4.h(
              "div",
              { key: r.code, style: { marginTop: i ? 22 : 0 } },
              __hf4.h(
                "div",
                { style: { display: "flex", alignItems: "baseline" } },
                __hf4.h("div", { style: { ...type(30, 650) } }, r.name),
                __hf4.h("div", { style: { ...type(22, 500, { mono: true }), color: alpha(INK, 0.4), marginLeft: 14 } }, r.code),
                __hf4.h("div", { style: { flex: 1 } }),
                __hf4.h("div", { style: { ...type(30, 600, { mono: true }), color: alpha(INK, on ? 0.9 : 0.3) } }, on ? `${r.f}f` : "—")
              ),
              __hf4.h(
                "div",
                { style: { marginTop: 10, height: 6, borderRadius: 3, background: alpha(INK, 0.08), overflow: "hidden" } },
                __hf4.h("div", { style: { width: `${(fill * (r.f / 1.6)).toFixed(2)}%`, height: "100%", borderRadius: 3, background: `linear-gradient(90deg, ${L.accent}, #ffb02e)` } })
              )
            );
          }))
        )
      ),
      __hf4.h(Grain, { opacity: 0.05 })
    );
  };
  var Plate = ({ scale, id, ghost, blur = 0, intro = 1 }) => {
    const k = 1 / scale;
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        inset: 0,
        transform: `scale(${scale.toFixed(5)})`,
        transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`,
        filter: blur > 0.05 ? `blur(${(blur * k).toFixed(3)}px)` : void 0
      } },
      __hf4.h(
        "svg",
        { width: 1920, height: 1080, viewBox: "0 0 1920 1080", style: { position: "absolute", inset: 0, overflow: "visible" } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "radialGradient",
            { id: `${id}g`, cx: "50%", cy: "30%", r: "80%" },
            __hf4.h("stop", { offset: "0%", stopColor: "#2a1810" }),
            __hf4.h("stop", { offset: "45%", stopColor: "#150b07" }),
            __hf4.h("stop", { offset: "100%", stopColor: "#080403" })
          ),
          __hf4.h(
            "mask",
            { id: `${id}m`, maskUnits: "userSpaceOnUse", x: -200, y: -200, width: 2320, height: 1480 },
            __hf4.h("rect", { x: -200, y: -200, width: 2320, height: 1480, fill: "#fff" }),
            __hf4.h("text", { x: 960, y: BASELINE, textAnchor: "middle", fill: "#000", style: titleFont }, WORD)
          ),
          !ghost && __hf4.h(
            "filter",
            { id: `${id}f`, x: "-20%", y: "-50%", width: "140%", height: "200%" },
            __hf4.h("feGaussianBlur", { stdDeviation: (16 * k).toFixed(3) })
          )
        ),
        __hf4.h(
          "g",
          { mask: `url(#${id}m)` },
          __hf4.h("rect", { x: -200, y: -200, width: 2320, height: 1480, fill: `url(#${id}g)` }),
          !ghost && __hf4.h(
            __hf4.Fragment,
            null,
            __hf4.h("text", { x: 960, y: BASELINE, textAnchor: "middle", fill: "none", stroke: L.accent, strokeWidth: 22 * k, opacity: 0.55, filter: `url(#${id}f)`, style: titleFont }, WORD),
            __hf4.h("text", { x: 960, y: BASELINE, textAnchor: "middle", fill: "none", stroke: "#ffd9b0", strokeWidth: 3 * k, opacity: 0.5, style: titleFont }, WORD)
          )
        )
      ),
      !ghost && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: 196,
          textAlign: "center",
          color: L.accent,
          ...type(30, 750, { caps: true }),
          letterSpacing: `${mix(0.8, 0.42, intro).toFixed(3)}em`,
          opacity: intro
        } }, "Chapter 02"),
        __hf4.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: 790,
          textAlign: "center",
          color: L.ink2,
          ...type(44, 480),
          opacity: intro,
          transform: `translateY(${((1 - intro) * 24).toFixed(2)}px)`
        } }, "Your product, on screen.")
      )
    );
  };
  var LetterformZoom = () => {
    const frame = useCurrentFrame3();
    const id = `lfz${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
    const s = plateScale(frame);
    const u = ramp(frame, PUSH0, PUSH1 - PUSH0, pushCurve);
    const plateOpacity = 1 - ramp(s, 14, 12, EASE.linear);
    const blur = 20 * ramp(u, 0.35, 0.65, EASE.swift);
    const ghostK = ramp(u, 0.5, 0.2, EASE.out) * plateOpacity;
    const intro = ramp(frame, 2, 16, EASE.snappy);
    const expo = 1 + 0.12 * ramp(frame, 76, 8, EASE.out) * (1 - ramp(frame, 86, 14, EASE.smooth));
    const ps = pageScale(frame);
    const drift = 28 * (1 - ramp(frame, 0, 100, EASE.smooth));
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[2], overflow: "hidden" } },
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `translateX(${drift.toFixed(2)}px) scale(${ps.toFixed(5)})`,
          transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`,
          filter: expo > 1.002 ? `brightness(${expo.toFixed(3)})` : void 0
        } },
        __hf4.h(NextPage, { frame })
      ),
      plateOpacity > 0 && __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, opacity: plateOpacity } },
        ghostK > 0.01 && GHOSTS.map((g, i) => __hf4.h(
          "div",
          { key: i, style: { position: "absolute", inset: 0, opacity: g.a * ghostK } },
          __hf4.h(Plate, { scale: plateScale(frame - g.lag), id: `${id}g${i}`, ghost: true, blur })
        )),
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0 } },
          __hf4.h(Plate, { scale: s, id, blur, intro })
        )
      ),
      plateOpacity > 0 && __hf4.h(Grain, { opacity: 0.08 * plateOpacity, blend: "soft-light" })
    );
  };

  window.HFScene = LetterformZoom;
})();
