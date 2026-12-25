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
  var interpolate = window.HFFrameMath.interpolate;
  var useCurrentFrame3 = __hf4.getFrame;
  var SAKUGA_TIMING_SHIFT_DURATION = 150;
  var L = LOOKS.paper;
  var PENCIL = "#4f78b8";
  var W = 1920;
  var CARD_W = 600;
  var CARD_H = 360;
  var CARD_Y = 330;
  var X_LEFT = 140;
  var X_RIGHT = 1180;
  var X_CENTER = (W - CARD_W) / 2;
  var OVERSHOOT = 40;
  var SWITCH = 48;
  var ARRIVE = 68;
  var SETTLE = 74;
  var BOIL_FREEZE = 108;
  var C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var pos1 = (t) => interpolate(t, [0, SWITCH - 3], [X_LEFT, X_RIGHT], C);
  var pos2 = (t) => t < ARRIVE ? interpolate(t, [SWITCH, ARRIVE], [X_RIGHT, X_CENTER - OVERSHOOT], { ...C, easing: Easing.out(Easing.poly(4)) }) : interpolate(t, [ARRIVE, SETTLE], [X_CENTER - OVERSHOOT, X_CENTER], { ...C, easing: Easing.inOut(Easing.cubic) });
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var STRIP_N = 30;
  var CELL = 44;
  var CELL_GAP = 6;
  var STRIP_W = STRIP_N * CELL + (STRIP_N - 1) * CELL_GAP;
  var STRIP_X = (W - STRIP_W) / 2;
  var STRIP_Y = 826;
  var CelCard = () => __hf4.h(
    "div",
    { style: {
      width: CARD_W,
      height: CARD_H,
      borderRadius: 30,
      background: L.surface,
      border: `5px solid ${L.ink}`,
      boxSizing: "border-box",
      padding: "30px 40px",
      position: "relative",
      overflow: "hidden"
    } },
    __hf4.h("div", { style: { position: "absolute", right: -60, bottom: -80, width: 360, height: 220, borderRadius: "50%", background: alpha(L.ink, 0.045) } }),
    __hf4.h(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 14 } },
      __hf4.h(ShotcraftMark, { size: 38, tone: "light", frameColor: L.ink }),
      __hf4.h("div", { style: { ...type(32, 800), fontFamily: BRAND.font, color: L.ink, letterSpacing: "0.01em" } }, BRAND.name),
      __hf4.h("div", { style: { marginLeft: "auto", ...type(22, 600, { mono: true }), color: L.ink2 } }, "render 2048")
    ),
    __hf4.h(
      "div",
      { style: { ...type(160, 900), color: L.ink, marginTop: 22, letterSpacing: "-0.05em", lineHeight: 0.9 } },
      "30",
      __hf4.h("span", { style: { color: L.accent, fontSize: 120, marginLeft: 6 } }, "fps")
    ),
    __hf4.h("div", { style: { ...type(38, 600), color: L.ink2, marginTop: 18 } }, "every frame, crafted")
  );
  var SakugaTimingShift = () => {
    const f = useCurrentFrame3();
    const onThrees = f < SWITCH;
    const impact = f >= SWITCH && f <= SWITCH + 1;
    const q = Math.floor(f / 3) * 3;
    const drawing = q / 3;
    const x = onThrees ? pos1(q) : pos2(f);
    const rot = onThrees ? Math.sin(q * 0.7) * 5 : interpolate(f, [SWITCH, SWITCH + 8], [-4, 0], { ...C, easing: Easing.out(Easing.cubic) });
    const hop = onThrees ? drawing % 2 === 0 ? -18 : -2 : 0;
    const poseSX = onThrees ? drawing % 2 === 0 ? 0.97 : 1.035 : 1;
    const poseSY = onThrees ? drawing % 2 === 0 ? 1.035 : 0.97 : 1;
    const v = onThrees ? 0 : Math.abs(pos2(f) - pos2(f - 1));
    const sFac = Math.min(v / 60, 1);
    const stretchX = 1 + 0.3 * sFac;
    const stretchY = 1 - 0.1 * sFac;
    const sqX = interpolate(f, [SETTLE - 2, SETTLE + 1, SETTLE + 6], [1, 0.92, 1], { ...C, easing: Easing.out(Easing.cubic) });
    const sqY = interpolate(f, [SETTLE - 2, SETTLE + 1, SETTLE + 6], [1, 1.07, 1], { ...C, easing: Easing.out(Easing.cubic) });
    const shOff = onThrees ? hop < -5 ? 18 : 10 : 10 + 10 * sFac;
    const qb = Math.min(Math.floor(f / 4) * 4, BOIL_FREEZE);
    const bx = (h(qb + 1) - 0.5) * 5;
    const by = (h(qb + 2) - 0.5) * 5;
    const brot = (h(qb + 3) - 0.5) * 2;
    const ul = [0, 1, 2, 3].map((i) => (h(qb * 3 + i * 7 + 11) - 0.5) * 8);
    const pop = interpolate(f, [SWITCH, SWITCH + 3, SWITCH + 10], [1, 1.25, 1], { ...C, easing: Easing.out(Easing.cubic) });
    const labelIn = ramp(f, 0, 14, EASE.out);
    const stripIn = ramp(f, 4, 16, EASE.out);
    const cam = mix(1, 1.02, ramp(f, SETTLE, 150 - SETTLE, EASE.out));
    const head = Math.min(f, 110) % STRIP_N;
    const speedLines = !onThrees && !impact && sFac > 0.08 ? Array.from({ length: 9 }, (_, i) => {
      const yy = CARD_Y + 20 + h(i * 7.3 + f * 0.37) * (CARD_H - 40);
      const len = (160 + h(i * 3.1 + f) * 260) * sFac;
      const x0 = x + CARD_W * stretchX * 0.8 + h(i * 5.7 + f * 1.3) * 80;
      const th = 3 + h(i * 2.9) * 6;
      return { yy, len, x0, th };
    }) : [];
    const cx = x + CARD_W / 2;
    const cy = CARD_Y + CARD_H / 2;
    const focusLines = impact ? Array.from({ length: 64 }, (_, i) => {
      const a = i / 64 * Math.PI * 2 + h(i + f) * 0.05;
      const r0 = 300 + h(i * 1.7 + f) * 220;
      const r1 = 1500;
      const wd = 0.012 + h(i * 4.1) * 0.02;
      const p = (r, aa) => `${(cx + Math.cos(aa) * r).toFixed(1)},${(cy + Math.sin(aa) * r).toFixed(1)}`;
      return `M${p(r0, a)} L${p(r1, a - wd)} L${p(r1, a + wd)} Z`;
    }).join(" ") : "";
    const inkBg = impact;
    const lineColor = inkBg ? L.bg[0] : L.ink;
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden", fontFamily: FONT.sans, background: L.bg[1] } },
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${cam.toFixed(5)})`, transformOrigin: "50% 46%" } },
        __hf4.h(
          Stage,
          { look: L, keyLight: { x: 0.45, y: 0.2 }, fill: null, grain: 0.06 },
          [-1, 0, 1].map((k) => __hf4.h("div", { key: k, style: {
            position: "absolute",
            top: 34,
            left: 960 + k * 330 - (k === 0 ? 50 : 17),
            width: k === 0 ? 100 : 34,
            height: 34,
            borderRadius: 17,
            background: alpha(L.shadow, 0.13),
            boxShadow: `inset 0 3px 5px ${alpha(L.shadow, 0.22)}`
          } })),
          __hf4.h(
            "svg",
            { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } },
            __hf4.h(
              "g",
              { stroke: alpha(PENCIL, 0.22), strokeWidth: 1.5, fill: "none" },
              __hf4.h("rect", { x: 110, y: 110, width: 1700, height: 860, rx: 4 }),
              __hf4.h("rect", { x: 260, y: 190, width: 1400, height: 700, strokeDasharray: "10 8" }),
              __hf4.h("line", { x1: 940, x2: 980, y1: 540, y2: 540 }),
              __hf4.h("line", { x1: 960, x2: 960, y1: 520, y2: 560 }),
              Array.from({ length: 17 }, (_, i) => __hf4.h("line", { key: i, x1: 110 + i * 106.25, x2: 110 + i * 106.25, y1: 110, y2: 124 }))
            ),
            __hf4.h("text", { x: 1800, y: 100, textAnchor: "end", fill: alpha(PENCIL, 0.45), fontSize: 22, fontFamily: FONT.mono }, "12 FLD")
          )
        ),
        inkBg && __hf4.h(
          AbsoluteFill,
          { style: { background: L.ink } },
          __hf4.h(
            "svg",
            { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } },
            __hf4.h("path", { d: focusLines, fill: L.bg[0], opacity: 0.9 })
          )
        ),
        !inkBg && __hf4.h("div", { style: {
          position: "absolute",
          left: X_CENTER - 10,
          top: CARD_Y - 10,
          width: CARD_W + 20,
          height: CARD_H + 20,
          borderRadius: 36,
          border: `2px dashed ${alpha(PENCIL, 0.4)}`,
          boxSizing: "border-box"
        } }),
        speedLines.length > 0 && __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } }, speedLines.map((s, i) => __hf4.h("path", { key: i, d: `M${s.x0} ${s.yy - s.th / 2} L${s.x0 + s.len} ${s.yy} L${s.x0} ${s.yy + s.th / 2} Z`, fill: L.ink, opacity: 0.85 }))),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 0,
            top: CARD_Y,
            transform: `translate(${x}px, ${hop}px) rotate(${rot}deg) scaleX(${stretchX * sqX * poseSX}) scaleY(${stretchY * sqY * poseSY})`,
            transformOrigin: "50% 100%"
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            left: shOff,
            top: shOff + (onThrees ? -hop * 0.6 : 0),
            width: CARD_W,
            height: CARD_H,
            borderRadius: 30,
            background: inkBg ? L.accent : L.ink,
            opacity: inkBg ? 1 : 0.92
          } }),
          __hf4.h(
            "div",
            { style: { position: "relative" } },
            __hf4.h(CelCard, null)
          )
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 150, top: 120, opacity: labelIn, transform: `translateY(${mix(16, 0, labelIn)}px)` } },
          __hf4.h(
            "div",
            { style: { transform: `translate(${bx}px, ${by}px) rotate(${brot}deg) scale(${pop})`, transformOrigin: "0% 60%", display: "inline-block" } },
            __hf4.h(
              "div",
              { style: { display: "flex", alignItems: "baseline", gap: 26 } },
              __hf4.h(
                "div",
                { style: { ...type(112, 900), fontStyle: "italic", color: lineColor, letterSpacing: "-0.04em" } },
                "ON ",
                __hf4.h("span", { style: { color: onThrees ? lineColor : L.accent } }, onThrees ? "3s" : "1s")
              ),
              __hf4.h("div", { style: { ...type(40, 700, { serif: true }), fontFamily: `${SERIF}`, color: L.accent } }, onThrees ? "3コマ打ち" : "1コマ打ち")
            ),
            __hf4.h(
              "svg",
              { width: 300, height: 24, style: { display: "block", marginTop: 2, overflow: "visible" } },
              __hf4.h("path", { d: `M 4 ${12 + ul[0]} Q 90 ${8 + ul[1]} 170 ${13 + ul[2]} T 296 ${10 + ul[3]}`, fill: "none", stroke: onThrees ? lineColor : L.accent, strokeWidth: 8, strokeLinecap: "round" })
            )
          ),
          __hf4.h("div", { style: { ...type(36, 500), color: inkBg ? L.bg[2] : L.ink2, marginTop: 10 } }, onThrees ? "10 drawings per second" : "30 drawings per second")
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", right: 150, top: 146, textAlign: "right", opacity: labelIn } },
          __hf4.h("div", { style: { ...type(26, 600, { mono: true }), color: inkBg ? L.bg[2] : L.ink3, letterSpacing: "0.12em" } }, "SC 012 · CUT 04"),
          __hf4.h("div", { style: { ...type(26, 600, { mono: true }), color: inkBg ? L.bg[2] : L.ink3, letterSpacing: "0.12em", marginTop: 8 } }, onThrees ? `A${String(drawing + 1).padStart(2, "0")} · 16 dwg` : `B${String(Math.min(f - SWITCH, SETTLE - SWITCH) + 1).padStart(2, "0")} · ${SETTLE - SWITCH + 1} dwg`)
        ),
        !inkBg && __hf4.h(
          "div",
          { style: { position: "absolute", left: STRIP_X, top: STRIP_Y, opacity: stripIn, transform: `translateY(${mix(14, 0, stripIn)}px)` } },
          __hf4.h("div", { style: { position: "absolute", left: -6, top: -6, width: STRIP_W + 12, height: 76, borderRadius: 8, border: `1.5px solid ${alpha(L.ink, 0.25)}` } }),
          Array.from({ length: STRIP_N }).map((_, i) => {
            const key = onThrees ? i % 3 === 0 : true;
            const isHead = i === head;
            const num = onThrees ? i / 3 + 1 : i + 1;
            return __hf4.h("div", { key: i, style: {
              position: "absolute",
              left: i * (CELL + CELL_GAP),
              top: 0,
              width: CELL,
              height: 64,
              borderRadius: 4,
              background: isHead ? alpha(L.accent, 0.14) : "transparent",
              boxShadow: isHead ? `inset 0 0 0 2.5px ${L.accent}` : `inset 0 0 0 1px ${alpha(L.ink, 0.1)}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            } }, key ? __hf4.h("div", { style: {
              width: 34,
              height: 34,
              borderRadius: 17,
              border: `2.5px solid ${onThrees ? L.ink : L.accent}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...type(17, 700, { mono: true }),
              color: onThrees ? L.ink : L.accent
            } }, num) : __hf4.h("div", { style: { width: 3, height: 44, borderRadius: 2, background: alpha(L.ink, 0.45) } }));
          }),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 0, top: 92, width: STRIP_W, display: "flex", justifyContent: "space-between", ...type(32, 500), color: L.ink3 } },
            __hf4.h("span", null, "Exposure sheet"),
            __hf4.h("span", { style: { fontFamily: FONT.mono, fontSize: 28 } }, "1 sec · 30 frames")
          )
        )
      )
    );
  };

  window.HFScene = SakugaTimingShift;
})();
