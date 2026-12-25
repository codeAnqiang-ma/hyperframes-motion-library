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
  var useCurrentFrame3 = __hf4.getFrame;
  var IMPACT_BURST_KIT_DURATION = 140;
  var L = LOOKS.porcelain;
  var NAVY = "#0e1631";
  var CW = 470;
  var CH = 600;
  var GAP = 44;
  var X0 = (1920 - (CW * 3 + GAP * 2)) / 2;
  var Y = 300;
  var CX = 960;
  var CY = Y + CH / 2;
  var IMPACT = 22;
  var DROP0 = 16;
  var HIT = IMPACT + 3;
  var EASE_IN_CUBIC = bezier(0.55, 0.055, 0.675, 0.19);
  var rnd = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var BITS = Array.from({ length: 18 }, (_, i) => ({
    ang: -Math.PI / 2 + (rnd(i + 1) - 0.5) * Math.PI * 1.75,
    dist: 260 + rnd(i + 40) * 300,
    size: 12 + rnd(i + 80) * 16,
    blue: i % 3 !== 2,
    spin: (rnd(i + 120) - 0.5) * 720,
    ratio: 0.35 + rnd(i + 9) * 0.5
  }));
  var pushEnv = (f) => {
    const t = f - HIT;
    if (t < 0 || t >= 40)
      return 0;
    return Math.cos(t * 0.5) * Math.exp(-t / 8);
  };
  var Check = ({ c }) => __hf4.h(
    "svg",
    { width: 30, height: 30, viewBox: "0 0 30 30", style: { flex: "none" } },
    __hf4.h("circle", { cx: 15, cy: 15, r: 14, fill: alpha(c, 0.14) }),
    __hf4.h("path", { d: "M9 15.5 L13.2 19.5 L21 11", fill: "none", stroke: c, strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  var PLANS = [
    { name: "Teaser", price: "15s", unit: "9:16 social", blurb: "For a social drop.", feats: ["Crash-zoom open", "Beat-synced cuts", "Logo sting"], cta: "Cut a teaser" },
    { name: "Launch film", price: "60s", unit: "16:9 · 1080p", blurb: "Your product, on screen.", feats: ["Real page captures", "2.5D camera moves", "Film-grade SFX"], cta: "Render launch film", hero: true },
    { name: "Walkthrough", price: "90s", unit: "with voiceover", blurb: "Every feature, shot by shot.", feats: ["Cursor flyovers", "Callout zooms", "Project export"], cta: "Storyboard it" }
  ];
  var PlanCard = ({ p }) => {
    const dark = !!p.hero;
    const ink = dark ? "#f2f5ff" : L.ink;
    const ink2 = dark ? "#a9b4d0" : L.ink2;
    const acc = dark ? "#7d9bff" : L.accent;
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, padding: "44px 44px 40px", boxSizing: "border-box", display: "flex", flexDirection: "column", fontFamily: FONT.sans, color: ink } },
      __hf4.h("div", { style: { font: `700 34px ${FONT.sans}`, letterSpacing: "-0.02em" } }, p.name),
      __hf4.h("div", { style: { marginTop: 6, font: `500 26px ${FONT.sans}`, color: ink2 } }, p.blurb),
      __hf4.h(
        "div",
        { style: { marginTop: 30, display: "flex", alignItems: "baseline", gap: 12 } },
        __hf4.h("span", { style: { font: `820 ${dark ? 112 : 100}px ${FONT.sans}`, letterSpacing: "-0.055em", lineHeight: 0.9, fontVariantNumeric: "tabular-nums" } }, p.price),
        __hf4.h("span", { style: { font: `500 26px ${FONT.sans}`, color: ink2, whiteSpace: "nowrap" } }, p.unit)
      ),
      __hf4.h("div", { style: { marginTop: dark ? 26 : 34, height: 1, background: dark ? "rgba(160,190,255,0.16)" : L.line } }),
      __hf4.h("div", { style: { marginTop: 28, display: "flex", flexDirection: "column", gap: 20 } }, p.feats.map((f) => __hf4.h(
        "div",
        { key: f, style: { display: "flex", alignItems: "center", gap: 16, font: `550 30px ${FONT.sans}`, letterSpacing: "-0.012em" } },
        __hf4.h(Check, { c: acc }),
        f
      ))),
      __hf4.h("div", { style: {
        marginTop: "auto",
        height: 72,
        borderRadius: 18,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        font: `680 28px ${FONT.sans}`,
        letterSpacing: "-0.01em",
        background: dark ? `linear-gradient(180deg, #5b7dff, ${L.accent})` : "transparent",
        color: dark ? "#ffffff" : ink,
        border: dark ? "none" : `2px solid ${alpha(L.ink, 0.14)}`,
        boxShadow: dark ? `0 14px 30px -12px ${alpha(L.accent, 0.9)}, inset 0 1px 0 rgba(255,255,255,0.3)` : "none"
      } }, p.cta)
    );
  };
  var ImpactBurstKit = () => {
    const frame = useCurrentFrame3();
    const wind = ramp(frame, 0, DROP0, EASE.smooth);
    const drop = ramp(frame, DROP0, IMPACT - DROP0, EASE_IN_CUBIC);
    const hoverScale = 1.55 + 0.05 * wind;
    const hoverDy = -110 - 20 * wind;
    const mScale = mix(hoverScale, 1, drop);
    const mDy = mix(hoverDy, 0, drop);
    const lift = Math.min(1, Math.max(0, (mScale - 1) / 0.6));
    const dof = lift * 7;
    const squash = frame < IMPACT ? 0 : frame < IMPACT + 3 ? ramp(frame, IMPACT, 3, EASE.out) : 1 - springAt(frame, IMPACT + 3, { damping: 12, stiffness: 320 });
    const sx = mScale * (1 + 0.06 * squash);
    const sy = mScale * (1 - 0.085 * squash);
    const mOp = ramp(frame, 0, 5, EASE.out);
    const ringP = ramp(frame, IMPACT, 16, EASE.snappy);
    const ringLin = ramp(frame, IMPACT, 16, EASE.linear);
    const ringOn = frame >= IMPACT && frame < IMPACT + 16;
    const ringR = mix(100, 1100, ringP);
    const ringOp = mix(0.95, 0, ringLin);
    const ringW = mix(10, 1.5, ringP);
    const pT = ramp(frame, IMPACT, 22, EASE.out);
    const pLin = ramp(frame, IMPACT, 22, EASE.linear);
    const pOn = frame >= IMPACT && frame < IMPACT + 22;
    const env = pushEnv(frame);
    const pushX = 34 * env;
    const pushRot = 3.5 * env;
    const pushV = 34 * (pushEnv(frame + 0.5) - pushEnv(frame - 0.5));
    let shakeX = 0;
    let shakeY = 0;
    if (frame >= IMPACT && frame < IMPACT + 4) {
      const amp = 8 * (1 - (frame - IMPACT) / 4);
      shakeX = (rnd(frame * 3.7) - 0.5) * 2 * amp;
      shakeY = (frame === IMPACT ? 1 : (rnd(frame * 7.1 + 13) - 0.5) * 2) * amp;
    }
    const badge = frame < IMPACT + 6 ? 0 : springAt(frame, IMPACT + 6, { damping: 13, stiffness: 240 });
    const push = 1 + 0.02 * ramp(frame, IMPACT, 118, EASE.swift);
    const neighborShadow = `${softShadow(6 + Math.abs(env) * 26, { color: L.shadow })}, inset 0 0 0 1px ${alpha(L.ink, 0.07)}, inset 0 1px 0 #ffffff`;
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden" } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: 0.12 }, fill: { x: 0.5, y: 1 } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px) scale(${push.toFixed(5)})` } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: X0, top: 104, fontFamily: FONT.sans, color: L.ink } },
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 14, font: `700 24px ${FONT.mono}`, letterSpacing: "0.06em", color: L.accent } },
            __hf4.h(ShotcraftMark, { size: 34, tone: "light" }),
            __hf4.h("span", { style: { color: L.ink } }, BRAND.name),
            __hf4.h("span", null, "· formats")
          ),
          __hf4.h("div", { style: { marginTop: 14, font: `780 76px ${FONT.sans}`, letterSpacing: "-0.045em", lineHeight: 1 } }, "One line for your product here.")
        ),
        __hf4.h("div", { style: { position: "absolute", left: X0 + CW + GAP, top: Y, width: CW, height: CH, borderRadius: 30, border: `2px dashed ${alpha(L.accent, 0.3)}`, background: alpha(L.accent, 0.035), opacity: 1 - ramp(frame, IMPACT, 3, EASE.out) } }),
        __hf4.h("div", { style: {
          position: "absolute",
          left: X0 + CW + GAP - 30,
          top: Y + CH - 60,
          width: CW + 60,
          height: 120,
          borderRadius: "50%",
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.shadow, 0.22)} 0%, ${alpha(L.shadow, 0)} 70%)`,
          opacity: frame < IMPACT ? mix(0.25, 1, drop) : 1 - ramp(frame, IMPACT, 4, EASE.out),
          transform: `scale(${mix(1.5, 1, drop).toFixed(3)})`
        } }),
        [0, 2].map((k) => {
          const dir = k === 0 ? -1 : 1;
          return __hf4.h(
            SpeedBlur,
            { key: k, vx: dir * pushV, amount: 0.22, max: 8 },
            __hf4.h(
              "div",
              { style: {
                position: "absolute",
                left: X0 + k * (CW + GAP),
                top: Y,
                width: CW,
                height: CH,
                borderRadius: 30,
                background: "#ffffff",
                boxShadow: neighborShadow,
                transform: `translateX(${(dir * pushX).toFixed(2)}px) rotate(${(dir * pushRot).toFixed(3)}deg)`,
                transformOrigin: `50% 100%`
              } },
              __hf4.h(PlanCard, { p: PLANS[k] })
            )
          );
        }),
        ringOn && __hf4.h("div", { style: {
          position: "absolute",
          left: CX - ringR * 0.9,
          top: CY - ringR * 0.9,
          width: ringR * 1.8,
          height: ringR * 1.8,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${alpha("#ffffff", 0)} 40%, ${alpha("#ffffff", 0.55 * (1 - ringLin))} 68%, ${alpha("#ffffff", 0)} 72%)`
        } }),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: X0 + CW + GAP,
            top: Y + mDy,
            width: CW,
            height: CH,
            borderRadius: 30,
            opacity: mOp,
            background: `linear-gradient(170deg, #1a2550 0%, ${NAVY} 55%, #0a1026 100%)`,
            boxShadow: `0 ${(18 + lift * 60).toFixed(1)}px ${(50 + lift * 90).toFixed(1)}px -18px ${alpha("#0c1a3a", 0.55 - lift * 0.15)}, 0 0 0 1px ${alpha("#9db4ff", 0.18)}, inset 0 1px 0 ${alpha("#ffffff", 0.14)}`,
            transform: `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
            transformOrigin: "50% 100%",
            filter: dof > 0.4 ? `blur(${dof.toFixed(2)}px)` : void 0
          } },
          __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, borderRadius: 30, overflow: "hidden" } },
            __hf4.h("div", { style: { position: "absolute", left: -80, right: -80, top: -260, height: 420, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.accent, 0.45)} 0%, ${alpha(L.accent, 0)} 70%)` } })
          ),
          __hf4.h(PlanCard, { p: PLANS[1] }),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 0, right: 0, top: -24, display: "flex", justifyContent: "center" } },
            __hf4.h("div", { style: {
              height: 48,
              padding: "0 22px",
              borderRadius: 24,
              background: L.accent,
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              font: `800 22px ${FONT.mono}`,
              letterSpacing: "0.12em",
              transform: `scale(${badge.toFixed(4)})`,
              opacity: Math.min(1, badge * 2),
              boxShadow: `0 10px 24px -8px ${alpha(L.accent, 0.8)}, inset 0 1px 0 rgba(255,255,255,0.35)`
            } }, "DIRECTOR'S CUT")
          )
        ),
        pOn && BITS.map((b, i) => {
          const sp = Math.pow(1 - pT, 2 / 3);
          const px = CX + Math.cos(b.ang) * (140 + b.dist * pT);
          const py = CY - 40 + Math.sin(b.ang) * (140 + b.dist * pT) * 0.85 + 120 * pLin * pLin;
          const s = b.size * (1 - 0.6 * pLin);
          const stretch = 1 + Math.min(1.6, sp * 1.6);
          return __hf4.h(
            "div",
            { key: i, style: { position: "absolute", left: px - s / 2, top: py - s * b.ratio / 2, width: s, height: s * b.ratio, transform: `rotate(${(b.ang * 180 / Math.PI).toFixed(1)}deg) scaleX(${stretch.toFixed(3)})`, opacity: pLin < 0.65 ? 1 : 1 - (pLin - 0.65) / 0.35 } },
            __hf4.h("div", { style: {
              position: "absolute",
              inset: 0,
              borderRadius: 2,
              background: b.blue ? L.accent : "#ffffff",
              boxShadow: b.blue ? `0 0 8px ${alpha(L.accent, 0.45)}` : `0 0 0 1px ${alpha(L.ink, 0.1)}, 0 3px 8px ${alpha(L.shadow, 0.25)}`,
              transform: `rotate(${(b.spin * pT).toFixed(1)}deg)`
            } })
          );
        }),
        ringOn && __hf4.h("div", { style: {
          position: "absolute",
          left: CX - ringR,
          top: CY - ringR,
          width: ringR * 2,
          height: ringR * 2,
          borderRadius: "50%",
          boxSizing: "border-box",
          opacity: ringOp,
          border: `${ringW.toFixed(2)}px solid ${alpha(L.accent, 0.9)}`,
          boxShadow: `0 0 ${(18 + ringP * 30).toFixed(0)}px ${alpha(L.accent, 0.35)}, inset 0 0 ${(18 + ringP * 30).toFixed(0)}px ${alpha(L.accent, 0.2)}`
        } })
      )
    );
  };

  window.HFScene = ImpactBurstKit;
})();
