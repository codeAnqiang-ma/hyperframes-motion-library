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
  var Easing = window.HFFrameMath.Easing;
  var Freeze = __hf4.Freeze;
  var interpolate = window.HFFrameMath.interpolate;
  var useCurrentFrame3 = __hf4.getFrame;
  var useVideoConfig = __hf4.getConfig;
  var ORBIT_RING_TITLE_OPEN_DURATION = 150;
  var L = LOOKS.lime;
  var LIME = L.accent;
  var RX = 720;
  var RY = 380;
  var CW = 400;
  var CH = 225;
  var N = 8;
  var ROT_SPEED = 0.3;
  var RING_IN = 24;
  var RING_SCALE_FROM = 0.62;
  var PLAY_START = 24;
  var DEPTH_SCALE = 0.12;
  var LINE1 = "让镜头卡替你想好";
  var LINE2 = "每一个动效";
  var S1 = 64;
  var S2 = 156;
  var MARKER_AT = 50;
  var KICKER = "SHOT RECIPE CARDS";
  var HANDOFF_EXIT = false;
  var EXIT_AT = 118;
  var SANS = `${FONT.sans.replace("Arial, sans-serif", "")}"PingFang SC", "Hiragino Sans GB", sans-serif`;
  var MONO = FONT.mono;
  var INK = L.ink;
  var DIM = "#8d937f";
  var F = (frame, a, b, ease = Easing.out(Easing.cubic)) => interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  var Pad = ({ children, bg = L.surface }) => __hf4.h("div", { style: { position: "absolute", inset: 0, background: bg, padding: 60, fontFamily: SANS, boxSizing: "border-box" } }, children);
  var T = ({ size, color = INK, weight = 500, mono, style, children }) => __hf4.h("div", { style: {
    fontSize: size,
    color,
    fontWeight: weight,
    fontFamily: mono ? MONO : SANS,
    letterSpacing: mono ? 0 : size >= 40 ? "-0.035em" : "-0.01em",
    lineHeight: 1.2,
    whiteSpace: "nowrap",
    ...style
  } }, children);
  var Caps = ({ children, color = DIM }) => __hf4.h("div", { style: { fontSize: 24, fontWeight: 650, letterSpacing: "0.16em", color } }, children);
  var TileSweep = () => {
    const f = useCurrentFrame3();
    const s = F(f, 14, 32, EASE.snappy);
    return __hf4.h(
      Pad,
      null,
      __hf4.h(Caps, null, "RELEASE NOTES · 4.2"),
      __hf4.h(
        "div",
        { style: { position: "relative", display: "inline-block", marginTop: 40 } },
        __hf4.h("div", { style: { position: "absolute", left: -12, right: -12, top: 4, bottom: 0, background: LIME, borderRadius: 4, transformOrigin: "left center", transform: `scaleX(${s})` } }),
        __hf4.h(T, { size: 58, weight: 700, color: s > 0.6 ? L.onAccent : INK, style: { position: "relative" } }, "Motion, considered.")
      ),
      __hf4.h(T, { size: 30, color: DIM, weight: 450, style: { marginTop: 34 } }, "Every card ships with timing, easing"),
      __hf4.h(T, { size: 30, color: DIM, weight: 450, style: { marginTop: 8 } }, "and a validated reference build.")
    );
  };
  var SPARK = "M8 118 L118 92 L228 104 L338 56 L448 68 L558 20 L632 34";
  var TileMetric = () => {
    const f = useCurrentFrame3();
    const draw = F(f, 10, 46, EASE.smooth);
    const val = 128 + Math.round(F(f, 8, 40, Easing.out(Easing.quad)) * 84);
    const chip = F(f, 34, 46);
    return __hf4.h(
      Pad,
      null,
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 18 } },
        __hf4.h(Caps, null, "RENDERS / DAY"),
        __hf4.h("div", { style: { fontSize: 24, fontWeight: 650, color: L.onAccent, background: LIME, padding: "4px 12px", borderRadius: 999, opacity: chip, transform: `translateY(${(1 - chip) * 8}px)` } }, "+18.4%")
      ),
      __hf4.h("div", { style: { fontSize: 140, fontWeight: 700, color: INK, letterSpacing: "-0.045em", fontVariantNumeric: "tabular-nums", lineHeight: 1.1, fontFamily: SANS } }, val),
      __hf4.h(
        "svg",
        { width: 640, height: 140, viewBox: "0 0 640 140", style: { marginTop: 8, overflow: "visible" } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "linearGradient",
            { id: "orto-area", x1: "0", y1: "0", x2: "0", y2: "1" },
            __hf4.h("stop", { offset: "0", stopColor: LIME, stopOpacity: 0.28 }),
            __hf4.h("stop", { offset: "1", stopColor: LIME, stopOpacity: 0 })
          )
        ),
        __hf4.h("path", { d: `${SPARK} L632 140 L8 140 Z`, fill: "url(#orto-area)", opacity: draw }),
        __hf4.h("path", { d: SPARK, fill: "none", stroke: "rgba(220,255,170,0.12)", strokeWidth: 8, strokeLinecap: "round", strokeLinejoin: "round" }),
        __hf4.h("path", { d: SPARK, fill: "none", stroke: LIME, strokeWidth: 8, strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw })
      )
    );
  };
  var STEPS = ["Draft the storyboard", "Pick shot cards", "Tune easing curves", "Render & review"];
  var TileSteps = () => {
    const f = useCurrentFrame3();
    return __hf4.h(
      Pad,
      { bg: L.surface2 },
      __hf4.h("div", { style: { display: "flex", flexDirection: "column", gap: 32 } }, STEPS.map((label, i) => {
        const on = F(f, 8 + i * 9, 22 + i * 9);
        const tick = F(f, 12 + i * 9, 22 + i * 9, EASE.overshoot);
        return __hf4.h(
          "div",
          { key: i, style: { display: "flex", alignItems: "center", gap: 26 } },
          __hf4.h(
            "div",
            { style: {
              width: 46,
              height: 46,
              borderRadius: 23,
              flex: "none",
              boxSizing: "border-box",
              background: on > 0.6 ? LIME : "transparent",
              border: on > 0.6 ? "none" : "3px solid rgba(220,255,170,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            } },
            __hf4.h(
              "svg",
              { width: 26, height: 26, viewBox: "0 0 24 24", style: { transform: `scale(${tick})` } },
              __hf4.h("path", { d: "M5 12.5 L10 17 L19 7.5", fill: "none", stroke: L.onAccent, strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" })
            )
          ),
          __hf4.h(T, { size: 38, weight: on > 0.6 ? 600 : 500, color: on > 0.6 ? INK : "#5f6556" }, label)
        );
      }))
    );
  };
  var ROUTE = "M40 380 C 200 380 190 210 340 200 C 500 190 500 90 700 70";
  var TileRoute = () => {
    const f = useCurrentFrame3();
    const draw = F(f, 6, 42, EASE.smooth);
    const pin = springAt(f, 36, { damping: 12 });
    const tag = F(f, 42, 54);
    return __hf4.h(
      Pad,
      { bg: L.surface2 },
      __hf4.h("div", { style: { position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(220,255,170,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(220,255,170,0.06) 2px, transparent 2px)", backgroundSize: "80px 80px" } }),
      __hf4.h(
        "svg",
        { width: 848, height: 428, viewBox: "0 0 848 428", style: { position: "relative", overflow: "visible" } },
        __hf4.h("path", { d: ROUTE, fill: "none", stroke: "rgba(220,255,170,0.14)", strokeWidth: 10, strokeLinecap: "round" }),
        __hf4.h("path", { d: ROUTE, fill: "none", stroke: LIME, strokeWidth: 10, strokeLinecap: "round", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw }),
        __hf4.h("circle", { cx: 40, cy: 380, r: 14, fill: L.surface2, stroke: LIME, strokeWidth: 6 }),
        __hf4.h(
          "g",
          { transform: `translate(700 70) scale(${pin})` },
          __hf4.h("circle", { r: 36, fill: alpha(LIME, 0.2) }),
          __hf4.h("circle", { r: 24, fill: LIME }),
          __hf4.h("circle", { r: 9, fill: L.onAccent })
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 470, top: 64, padding: "10px 18px", borderRadius: 12, background: "#262a20", boxShadow: "0 0 0 2px rgba(220,255,170,0.1), 0 10px 24px rgba(0,0,0,0.4)", opacity: tag, transform: `translateY(${(1 - tag) * 10}px)` } },
        __hf4.h(T, { size: 28, weight: 600 }, "ETA 12 min")
      )
    );
  };
  var TERM = [
    { t: "$ npx brand render Open", c: "#e8ecdf" },
    { t: "✓ Bundled in 2.1s", c: LIME },
    { t: "  Rendering frames 0–149", c: "#8d937f" },
    { t: "✓ Done → out/open.mp4", c: LIME }
  ];
  var TileTerminal = () => {
    const f = useCurrentFrame3();
    return __hf4.h(
      Pad,
      { bg: "#0b0c09" },
      __hf4.h("div", { style: { display: "flex", gap: 14, marginBottom: 34 } }, [0.5, 0.3, 0.2].map((o, i) => __hf4.h("div", { key: i, style: { width: 20, height: 20, borderRadius: 10, background: `rgba(220,255,170,${o})` } }))),
      __hf4.h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 18 } },
        __hf4.h(T, { size: 30, mono: true, color: LIME }, "~/brand"),
        TERM.map((row, i) => {
          const p = F(f, 8 + i * 11, 20 + i * 11, Easing.linear);
          const n = Math.round(row.t.length * p);
          return __hf4.h(T, { key: i, size: 30, mono: true, color: row.c, style: { height: 37 } }, row.t.slice(0, n));
        })
      )
    );
  };
  var SKETCH = ["M80 380 L768 380", "M140 380 L200 90 L648 90 L708 380", "M280 90 L280 380", "M500 90 L500 380"];
  var TileSketch = () => {
    const f = useCurrentFrame3();
    return __hf4.h(
      Pad,
      null,
      __hf4.h("div", { style: { position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle, rgba(220,255,170,0.14) 2px, transparent 2.5px)", backgroundSize: "40px 40px" } }),
      __hf4.h(
        "svg",
        { width: 848, height: 428, viewBox: "0 0 848 428", style: { position: "relative" } },
        SKETCH.map((d, i) => __hf4.h("path", { key: `g${i}`, d, fill: "none", stroke: "rgba(220,255,170,0.12)", strokeWidth: 7, strokeLinecap: "round" })),
        SKETCH.map((d, i) => {
          const p = F(f, 6 + i * 10, 24 + i * 10, EASE.smooth);
          return __hf4.h("path", { key: i, d, fill: "none", stroke: i === 1 ? LIME : INK, strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
        })
      )
    );
  };
  var TileShrink = () => {
    const f = useCurrentFrame3();
    const p = F(f, 16, 44, EASE.smooth);
    const cont = F(f, 28, 50);
    return __hf4.h(
      Pad,
      { bg: L.surface2 },
      __hf4.h("div", { style: {
        position: "absolute",
        left: 60,
        top: 60,
        width: 840 - 690 * p,
        height: 420 - 342 * p,
        borderRadius: 16 + 30 * p,
        background: "#262a20",
        boxShadow: "0 0 0 2px rgba(220,255,170,0.08), 0 12px 28px rgba(0,0,0,0.35)",
        overflow: "hidden",
        display: "flex",
        alignItems: p > 0.6 ? "center" : "flex-start",
        justifyContent: p > 0.6 ? "center" : "flex-start",
        padding: p > 0.6 ? 0 : 40,
        boxSizing: "border-box"
      } }, p <= 0.6 ? __hf4.h(
        "div",
        { style: { opacity: 1 - p / 0.6 } },
        __hf4.h(Caps, null, "WEEKLY SUMMARY"),
        __hf4.h(T, { size: 46, weight: 700, style: { marginTop: 18 } }, "12 shots approved"),
        __hf4.h(T, { size: 28, color: DIM, weight: 450, style: { marginTop: 10 } }, "3 pending review · 1 re-render")
      ) : __hf4.h(T, { size: 30, weight: 600, color: LIME, style: { opacity: (p - 0.6) / 0.4 } }, "Summary")),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 260, top: 150, opacity: cont, transform: `translateX(${(1 - cont) * 24}px)` } },
        __hf4.h(T, { size: 48, weight: 700 }, "Q3 launch plan"),
        __hf4.h(T, { size: 28, color: DIM, weight: 450, style: { marginTop: 14 } }, "Owner · Studio team"),
        __hf4.h(T, { size: 28, color: DIM, weight: 450, style: { marginTop: 6 } }, "Due Oct 18")
      )
    );
  };
  var TileImpact = () => {
    const f = useCurrentFrame3();
    const p = springAt(f, 8, { damping: 13, mass: 0.7 });
    return __hf4.h(
      Pad,
      { bg: "#0f110c" },
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 } },
        __hf4.h("div", { style: { fontSize: 30, fontWeight: 650, color: LIME, letterSpacing: "0.4em", fontFamily: SANS } }, "2026 · Q3"),
        __hf4.h("div", { style: { fontSize: 150, fontWeight: 850, letterSpacing: "-0.05em", color: INK, fontFamily: SANS, transform: `scale(${0.72 + p * 0.28})`, opacity: Math.min(1, p) } }, "GO LIVE")
      )
    );
  };
  var TILES = [TileSweep, TileShrink, TileMetric, TileRoute, TileSteps, TileTerminal, TileSketch, TileImpact];
  var charStyle = (frame, at, size, dur) => {
    const pMain = ramp(frame, at, dur, EASE.out);
    const pTravel = ramp(frame, at, dur / 3, EASE.out);
    return {
      display: "inline-block",
      whiteSpace: "pre",
      transformOrigin: "50% 55%",
      opacity: pMain,
      filter: pMain < 1 ? `blur(${((1 - pMain) * (size / 6)).toFixed(2)}px)` : void 0,
      transform: `translateY(${((1 - pTravel) * size * 0.22).toFixed(2)}px)`
    };
  };
  var OrbitRingTitleOpen = () => {
    const frame = useCurrentFrame3();
    const { fps } = useVideoConfig();
    const t = frame / fps;
    const ringIn = ramp(frame, 0, RING_IN, EASE.snappy);
    const ringScale = RING_SCALE_FROM + (1 - RING_SCALE_FROM) * ringIn;
    const rot = t * ROT_SPEED;
    const track = ramp(frame, 0, 30, EASE.out);
    const push = 1 + 0.025 * ramp(frame, 40, 110, EASE.smooth);
    const marker = Math.min(1.03, springAt(frame, MARKER_AT, { damping: 20, stiffness: 190 }));
    const kickerIn = ramp(frame, 60, 16, EASE.out);
    const exitQ = HANDOFF_EXIT ? ramp(frame, EXIT_AT, 10, EASE.exit) : 0;
    const titleExit = { opacity: 1 - exitQ, filter: exitQ > 0.01 ? `blur(${(exitQ * 6.5).toFixed(2)}px)` : void 0 };
    const l1 = Array.from(LINE1);
    const l2 = Array.from(LINE2);
    const line2 = (color) => l2.map((ch, j) => __hf4.h("span", { key: j, style: { ...charStyle(frame, 18 + j * 2, S2, 32), color } }, ch));
    const edge = Math.min(1, Math.max(0, (Math.min(1, marker) * 5.33 - 0.14) / 5.05));
    const clipR = ((1 - edge) * 100).toFixed(2);
    const clipL = (edge * 100).toFixed(2);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], fontFamily: SANS } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: 0 }, fill: null, intensity: 0.5, vignette: 0.62 },
        __hf4.h("div", { style: { position: "absolute", left: 360, top: 300, width: 1200, height: 480, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha("#050604", 0.75)} 0%, ${alpha("#050604", 0)} 70%)` } })
      ),
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${push})` } },
        __hf4.h(
          "svg",
          { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } },
          __hf4.h("ellipse", { cx: 960, cy: 540, rx: RX * ringScale, ry: RY * ringScale, fill: "none", stroke: alpha(LIME, 0.16), strokeWidth: 1.5, pathLength: 1, strokeDasharray: "1", strokeDashoffset: 1 - track })
        ),
        TILES.map((Comp, i) => {
          const theta = -Math.PI / 2 + i * Math.PI * 2 / N + rot;
          const x = 960 + Math.cos(theta) * RX * ringScale;
          const y = 540 + Math.sin(theta) * RY * ringScale;
          const depth = Math.sin(theta);
          const s = 1 + DEPTH_SCALE * depth;
          const op = ramp(frame, 2 + i * 1.5, 11, EASE.out);
          const grow = 0.9 + 0.1 * op;
          const far = Math.max(0, -depth);
          const elev = 14 + 12 * depth;
          return __hf4.h(
            "div",
            { key: i, style: {
              position: "absolute",
              left: x - CW * s / 2,
              top: y - CH * s / 2,
              width: CW * s,
              height: CH * s,
              borderRadius: 14,
              overflow: "hidden",
              opacity: op,
              transform: `scale(${grow})`,
              zIndex: 10 + Math.round(depth * 5),
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 0 0 1px ${L.line}, 0 ${(elev * 0.6).toFixed(1)}px ${(elev * 1.6).toFixed(1)}px rgba(0,0,0,${(0.45 + 0.2 * depth).toFixed(2)})`,
              filter: far > 0.05 ? `blur(${(far * 1.6).toFixed(2)}px)` : void 0
            } },
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 0, top: 0, width: 960, height: 540, transform: `scale(${CW * s / 960})`, transformOrigin: "top left" } },
              __hf4.h(
                Freeze,
                { frame: Math.max(0, frame - PLAY_START) },
                __hf4.h(Comp, null)
              )
            ),
            __hf4.h("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,${(0.04 * Math.max(0, depth)).toFixed(3)}) 0%, rgba(5,6,4,${(0.5 * far).toFixed(3)}) 100%), rgba(5,6,4,${(0.25 * far).toFixed(3)})` } })
          );
        }),
        __hf4.h("div", { style: { position: "absolute", left: 260, top: 250, width: 1400, height: 560, zIndex: 25, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha("#060705", 0.82)} 0%, ${alpha("#060705", 0.55)} 45%, ${alpha("#060705", 0)} 72%)` } }),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, right: 0, top: 336, textAlign: "center", zIndex: 30, ...titleExit } },
          __hf4.h("div", { style: { fontSize: S1, fontWeight: 500, letterSpacing: "0.02em", color: "#b7bdaa", whiteSpace: "nowrap", lineHeight: 1 } }, l1.map((ch, i) => __hf4.h("span", { key: i, style: charStyle(frame, 10 + i, S1, 27) }, ch))),
          __hf4.h(
            "div",
            { style: { marginTop: 34, display: "inline-block", position: "relative", fontSize: S2, fontWeight: 600, letterSpacing: "0.01em", lineHeight: 1.12, whiteSpace: "nowrap" } },
            __hf4.h("span", { "aria-hidden": true, style: {
              position: "absolute",
              left: "-0.14em",
              right: "-0.14em",
              top: "0.1em",
              bottom: "0.04em",
              background: LIME,
              borderRadius: 8,
              transformOrigin: "left center",
              transform: `scaleX(${marker.toFixed(4)})`,
              boxShadow: marker > 0.02 ? `0 0 60px ${alpha(LIME, 0.28)}` : void 0
            } }),
            __hf4.h("span", { style: { position: "relative", display: "inline-block", clipPath: `inset(-20% 0 -20% ${clipL}%)`, color: INK } }, line2(INK)),
            __hf4.h("span", { "aria-hidden": true, style: { position: "absolute", left: 0, top: 0, display: "inline-block", clipPath: `inset(-20% ${clipR}% -20% 0)` } }, line2(L.onAccent))
          ),
          __hf4.h(
            "div",
            { style: {
              marginTop: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              whiteSpace: "pre",
              opacity: kickerIn,
              transform: `translateY(${((1 - kickerIn) * 12).toFixed(2)}px)`
            } },
            __hf4.h(ShotcraftMark, { size: 44, tone: "dark" }),
            __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 30, fontWeight: 700, letterSpacing: "0.03em", color: INK, lineHeight: 1 } }, BRAND.name),
            __hf4.h("span", { style: { fontFamily: MONO, fontSize: 26, fontWeight: 600, color: DIM, lineHeight: 1 } }, "·"),
            __hf4.h("span", { style: { fontFamily: MONO, fontSize: 26, fontWeight: 600, letterSpacing: "0.2em", marginRight: "-0.2em", color: DIM, lineHeight: 1 } }, KICKER)
          )
        )
      )
    );
  };

  window.HFScene = OrbitRingTitleOpen;
})();
