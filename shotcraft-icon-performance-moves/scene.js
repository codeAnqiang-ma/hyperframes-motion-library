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
  var ATTENTION_BOUNCE_DURATION = 156;
  var L = LOOKS.sand;
  var ICON = 360;
  var RAD = 82;
  var CX = 600;
  var GROUND = 960;
  var DOCK_TOP = GROUND - ICON - 30;
  var JUMPS = [
    { start: 12, dur: 14, peak: 0.35 },
    { start: 28, dur: 18, peak: 0.6 },
    { start: 48, dur: 22, peak: 0.85 },
    { start: 72, dur: 26, peak: 1.2 }
  ];
  var LAND = 100;
  var LAND_FINAL = JUMPS[3].start + JUMPS[3].dur;
  var hs = (n) => {
    const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
    return x - Math.floor(x);
  };
  var body = (f) => {
    let y = 0, v = 0, squash = 0;
    JUMPS.forEach((j, ji) => {
      const t = (f - j.start) / j.dur;
      if (t > 0 && t < 1) {
        y = j.peak * ICON * 4 * t * (1 - t);
        v = 1 - 2 * t;
      }
      const land = j.start + j.dur;
      const q = 0.1 + 0.1 * (ji / 3);
      if (ji < 3 && f >= land && f < land + 2)
        squash = q * (1 - (f - land) / 2) + q * 0.4;
    });
    if (f >= 6 && f < 12)
      squash = 0.08 * EASE.out((f - 6) / 6);
    if (f >= LAND_FINAL) {
      const k = f - LAND_FINAL;
      squash = 0.2 * Math.exp(-k * 0.38) * Math.cos(k * 0.72);
    }
    return { y, v, squash };
  };
  var LANDINGS = JUMPS.map((j, i) => ({ at: j.start + j.dur, k: i }));
  var ShotcraftIcon = ({ size }) => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      inset: 0,
      borderRadius: RAD * (size / ICON),
      overflow: "hidden",
      background: "linear-gradient(180deg, #fffaf2 0%, #f6ecdd 100%)",
      boxShadow: "inset 0 2px 0 rgba(255,255,255,0.95), inset 0 -6px 14px rgba(120,80,40,0.12), inset 0 0 0 1px rgba(70,45,20,0.08)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    } },
    __hf4.h(ShotcraftMark, { size: size * 0.62, tone: "light", style: { transform: `translateX(${(-size * 0.62 * 4 / 128).toFixed(2)}px)` } }),
    __hf4.h("div", { style: {
      position: "absolute",
      inset: 0,
      background: "radial-gradient(ellipse closest-side at 38% 0%, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 100%)"
    } })
  );
  var Neighbor = ({ kind }) => {
    const bgs = [
      "linear-gradient(180deg, #9db59a 0%, #6f8f70 100%)",
      "linear-gradient(180deg, #6b7e9c 0%, #44567a 100%)",
      "linear-gradient(180deg, #e9dcc4 0%, #cdb894 100%)",
      "linear-gradient(180deg, #4a4741 0%, #2b2925 100%)"
    ];
    const ink = kind === 2 ? "#6d5d4c" : "#fbf6ef";
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        inset: 0,
        borderRadius: RAD,
        overflow: "hidden",
        background: bgs[kind],
        boxShadow: "inset 0 2px 0 rgba(255,255,255,0.35), inset 0 -6px 14px rgba(0,0,0,0.12)"
      } },
      __hf4.h(
        "svg",
        { width: ICON, height: ICON, viewBox: "0 0 360 360", style: { position: "absolute", inset: 0 } },
        __hf4.h(
          "g",
          { fill: "none", stroke: ink, strokeWidth: 20, strokeLinecap: "round", strokeLinejoin: "round" },
          kind === 0 && __hf4.h("path", { d: "M110 250 C 110 150, 190 100, 260 100 C 260 190, 210 250, 110 250 Z M110 250 L 200 160" }),
          kind === 1 && __hf4.h(
            "g",
            null,
            __hf4.h("rect", { x: 90, y: 120, width: 180, height: 130, rx: 18 }),
            __hf4.h("path", { d: "M95 130 L180 195 L265 130" })
          ),
          kind === 2 && __hf4.h(
            "g",
            null,
            __hf4.h("rect", { x: 95, y: 130, width: 170, height: 120, rx: 22 }),
            __hf4.h("circle", { cx: 180, cy: 190, r: 36 }),
            __hf4.h("path", { d: "M140 130 L150 108 L210 108 L220 130" })
          ),
          kind === 3 && __hf4.h(
            "g",
            null,
            __hf4.h("path", { d: "M150 240 L150 110 L250 92 L250 222" }),
            __hf4.h("circle", { cx: 128, cy: 242, r: 24, fill: ink }),
            __hf4.h("circle", { cx: 228, cy: 224, r: 24, fill: ink })
          )
        )
      )
    );
  };
  var SLOTS = [
    { time: "00:00", title: "Hero push-in", meta: "2.5D", c: "#3d5a80" },
    { time: "00:04", title: "Beat-synced cuts", meta: "12 cuts", c: "#7d9a7e" },
    { time: "00:09", title: "Logo sting", meta: "+ SFX", c: L.accent }
  ];
  var AttentionBounce = () => {
    const f = useCurrentFrame3();
    const { y, v, squash } = body(f);
    const stretch = Math.abs(v) * 0.1 * (y > 0 ? 1 : 0);
    const sx = 1 + squash - stretch * 0.5;
    const sy = 1 - squash + stretch;
    const lift = y / (1.2 * ICON);
    const zoom = 1 + 0.015 * ramp(f, 0, 72, EASE.smooth) + 0.065 * ramp(f, 72, 18, EASE.smooth) + 0.012 * ramp(f, 110, 46, EASE.smooth);
    const focus = { x: CX + 120, y: 700 };
    const defocus = ramp(f, 30, 66, EASE.swift);
    const badge = f >= LAND ? springAt(f, LAND, { damping: 11, stiffness: 260 }) : 0;
    const dot = ramp(f, LAND + 2, 8, EASE.out);
    const panel = f >= 106 ? springAt(f, 106, { damping: 17, stiffness: 150 }) : 0;
    const row = (i) => ramp(f, 114 + i * 3, 16, EASE.snappy);
    const shaft = Math.sin(f / 70) * 14;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1] } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.3, y: 0.05 }, fill: { x: 0.85, y: 0.2 }, style: { background: "linear-gradient(180deg, #e6d9c6 0%, #dccdb8 60%, #d3c3ac 100%)" } },
        __hf4.h("div", { style: {
          position: "absolute",
          left: -400 + shaft,
          top: -200,
          width: 2800,
          height: 1500,
          transform: "rotate(-24deg)",
          transformOrigin: "0 0",
          background: `repeating-linear-gradient(90deg, transparent 0px, transparent 250px, ${alpha("#fffaf0", 0.85)} 280px, ${alpha("#fff6e6", 0.7)} 400px, transparent 430px, transparent 620px)`,
          filter: "blur(6px)",
          opacity: 0.9,
          mixBlendMode: "soft-light",
          WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 45%, transparent 75%)",
          maskImage: "linear-gradient(180deg, #000 0%, #000 45%, transparent 75%)"
        } })
      ),
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${zoom})`, transformOrigin: `${focus.x}px ${focus.y}px` } },
        __hf4.h("div", { style: {
          position: "absolute",
          left: -80,
          right: -80,
          top: DOCK_TOP,
          height: ICON + 64,
          borderRadius: 72,
          background: "linear-gradient(180deg, rgba(255,251,244,0.72) 0%, rgba(250,242,230,0.6) 100%)",
          boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.95), inset 0 0 0 1px rgba(70,45,20,0.07), ${softShadow(30, { color: L.shadow, strength: 1.1 })}`
        } }),
        [CX - 420, CX + 420, CX + 840, CX + 1260].map((x, i) => __hf4.h(
          "div",
          { key: i, style: {
            position: "absolute",
            left: x - ICON / 2,
            top: GROUND - ICON,
            width: ICON,
            height: ICON,
            filter: `blur(${(defocus * 7).toFixed(2)}px) saturate(${1 - 0.3 * defocus})`,
            opacity: 1 - 0.4 * defocus,
            boxShadow: softShadow(8, { color: L.shadow }),
            borderRadius: RAD
          } },
          __hf4.h(Neighbor, { kind: i === 0 ? 0 : i })
        )),
        __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", inset: 0, overflow: "visible" } }, LANDINGS.map(({ at, k }) => {
          const t = (f - at) / 18;
          if (t <= 0 || t >= 1)
            return null;
          const e = EASE.snappy(t);
          const strength = 0.5 + k * 0.17;
          return __hf4.h(
            "g",
            { key: at },
            __hf4.h("ellipse", { cx: CX, cy: GROUND + 6, rx: mix(ICON * 0.48, ICON * (0.85 + 0.15 * k), e), ry: mix(14, 34 + 6 * k, e), fill: "none", stroke: L.ink2, strokeWidth: mix(10, 3, e), opacity: (1 - t) * strength * 0.3, style: { filter: "blur(2.5px)" } }),
            Array.from({ length: 4 }, (_, i) => {
              const side = i % 2 ? 1 : -1;
              const dx = side * (ICON * 0.5 + (40 + 60 * hs(k * 7 + i)) * e * (0.7 + k * 0.25));
              const dy = -(30 + 40 * hs(k * 11 + i)) * 4 * t * (1 - t) * (0.6 + k * 0.2);
              return __hf4.h("circle", { key: i, cx: CX + dx, cy: GROUND - 4 + dy, r: 4 + 3 * hs(i + k), fill: L.ink3, opacity: (1 - t) * 0.7 });
            })
          );
        })),
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX - ICON * 0.42 * sx * (1 - lift * 0.4),
          width: ICON * 0.84 * sx * (1 - lift * 0.4),
          top: GROUND - 10,
          height: 22,
          borderRadius: "50%",
          background: alpha(L.shadow, 0.34),
          filter: "blur(7px)",
          opacity: Math.max(0, 1 - lift * 1.8)
        } }),
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX - ICON * 0.52 * (1 - lift * 0.25),
          width: ICON * 1.04 * (1 - lift * 0.25),
          top: GROUND - 16,
          height: 46,
          borderRadius: "50%",
          background: alpha(L.shadow, 0.16),
          filter: "blur(16px)",
          opacity: 1 - lift * 0.6
        } }),
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX - 7,
          top: GROUND + 16,
          width: 14,
          height: 14,
          borderRadius: 7,
          background: L.ink2,
          opacity: dot,
          transform: `scale(${dot})`
        } }),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: CX - ICON / 2,
            top: GROUND - ICON - y,
            width: ICON,
            height: ICON,
            transform: `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
            transformOrigin: "50% 100%",
            borderRadius: RAD,
            boxShadow: softShadow(10 + lift * 40, { color: L.shadow, strength: 1.2 })
          } },
          __hf4.h(ShotcraftIcon, { size: ICON }),
          badge > 0 && __hf4.h("div", { style: {
            position: "absolute",
            right: -34,
            top: -34,
            width: 104,
            height: 104,
            borderRadius: 52,
            background: "linear-gradient(180deg, #e0603a 0%, #c4452a 100%)",
            color: "#fff8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            ...type(56, 700),
            letterSpacing: "-0.02em",
            boxShadow: `0 0 0 7px ${L.bg[0]}, 0 10px 22px ${alpha("#7a2a10", 0.35)}`,
            transform: `scale(${badge})`
          } }, "1")
        ),
        panel > 1e-3 && __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 880,
            top: 148,
            width: 860,
            height: 392,
            boxSizing: "border-box",
            transform: `translate(${(1 - panel) * -120}px, ${(1 - panel) * 260}px) scale(${mix(0.2, 1, panel)})`,
            transformOrigin: "0% 100%",
            opacity: Math.min(1, panel * 2.5),
            background: "linear-gradient(180deg, #fffdf9 0%, #fbf5ec 100%)",
            borderRadius: 36,
            padding: "36px 46px",
            boxShadow: `inset 0 1.5px 0 rgba(255,255,255,1), inset 0 0 0 1px rgba(70,45,20,0.08), ${softShadow(44, { color: L.shadow, strength: 1.25 })}`
          } },
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 16 } },
            __hf4.h(
              "div",
              { style: { ...type(24, 700, { caps: true }), letterSpacing: "0.16em", color: L.accent } },
              "New in ",
              BRAND.short
            ),
            __hf4.h("div", { style: { flex: 1, height: 1.5, background: L.line } })
          ),
          __hf4.h("div", { style: { ...type(68, 700), color: L.ink, marginTop: 18 } }, "Every shot, tuned."),
          __hf4.h("div", { style: { marginTop: 22, display: "flex", flexDirection: "column", gap: 8 } }, SLOTS.map((s, i) => {
            const r = row(i);
            return __hf4.h(
              "div",
              { key: i, style: {
                display: "flex",
                alignItems: "center",
                gap: 24,
                height: 58,
                opacity: r,
                transform: `translateY(${(1 - r) * 22}px)`
              } },
              __hf4.h("div", { style: { fontFamily: FONT.mono, fontSize: 32, color: L.ink3, width: 112, fontVariantNumeric: "tabular-nums" } }, s.time),
              __hf4.h("div", { style: { width: 8, height: 50, borderRadius: 4, background: s.c } }),
              __hf4.h("div", { style: { ...type(36, 600), color: L.ink } }, s.title),
              __hf4.h("div", { style: { marginLeft: "auto", ...type(32, 450), color: L.ink2 } }, s.meta)
            );
          }))
        )
      )
    );
  };

  window.HFScene = AttentionBounce;
})();
