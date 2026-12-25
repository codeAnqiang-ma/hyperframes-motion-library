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
  var CURSOR_FLYOVER_DURATION = 240;
  var L = LOOKS.porcelain;
  var ACC = L.accent;
  var UP = "#0f9d76";
  var WW = 2400;
  var WH = 1500;
  var MOD = {
    rev: { x: 60, y: 150, w: 1120, h: 640 },
    users: { x: 1220, y: 150, w: 1120, h: 640 },
    flags: { x: 1220, y: 830, w: 1120, h: 640 },
    accts: { x: 60, y: 830, w: 1120, h: 640 }
  };
  var center = (m) => ({ x: m.x + m.w / 2, y: m.y + m.h / 2 });
  var CH = { x: 64, y: 190, w: 992, h: 360 };
  var LY = [0.62, 0.55, 0.58, 0.46, 0.5, 0.4, 0.44, 0.33, 0.37, 0.24, 0.3, 0.18];
  var ptX = (i) => CH.x + i / (LY.length - 1) * CH.w;
  var ptY = (i) => CH.y + LY[i] * CH.h;
  var HOT = 9;
  var TARGETS = [
    { x: MOD.rev.x + MOD.rev.w - 40 - 60, y: MOD.rev.y + 40 + 30 },
    // 90D 分段
    { x: MOD.users.x + ptX(HOT), y: MOD.users.y + ptY(HOT) },
    // 数据点
    { x: MOD.flags.x + MOD.flags.w - 64 - 46, y: MOD.flags.y + 196 + 31 },
    // 第一行开关
    { x: MOD.accts.x + 100, y: MOD.accts.y + 196 + 104 + 50 }
    // 第二行勾选框
  ];
  var CAMS = [
    { x: WW / 2, y: WH / 2 + 30, s: 0.66 },
    { ...center(MOD.rev), s: 1.3 },
    { ...center(MOD.users), s: 1.3 },
    { ...center(MOD.flags), s: 1.3 },
    { ...center(MOD.accts), s: 1.3 }
  ];
  var LEG0 = 22;
  var LEG = 44;
  var legStart = (k) => LEG0 + k * LEG;
  var clickAt = (k) => legStart(k) + 22;
  var BACK = 198;
  var CAM_EASE = bezier(0.55, 0, 0.18, 1);
  var camAt = (f) => {
    let { x, y, s } = CAMS[0];
    s *= mix(0.94, 1, ramp(f, 0, 22, EASE.snappy));
    let hop = 0;
    for (let k = 0; k < 4; k++) {
      const u = ramp(f, legStart(k) + 2, 20, CAM_EASE);
      const to = CAMS[k + 1];
      x = mix(x, to.x, u);
      y = mix(y, to.y, u);
      s = mix(s, to.s, u);
      if (k > 0 && u > 0 && u < 1)
        hop = 0.08 * Math.sin(Math.PI * u);
    }
    const b = ramp(f, BACK, 24, EASE.smooth);
    x = mix(x, CAMS[0].x, b);
    y = mix(y, CAMS[0].y, b);
    s = mix(s, CAMS[0].s, b);
    s *= (1 - hop) * (1 + 0.01 * ramp(f, 222, 18, EASE.smooth));
    return { x, y, s };
  };
  var cursorAt = (f) => {
    let x = WW / 2 + 40, y = WH / 2 + 80;
    for (let k = 0; k < 4; k++) {
      const u = ramp(f, legStart(k), 16, EASE.swift);
      const to = TARGETS[k];
      const dx = to.x - x, dy = to.y - y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const bow = Math.sin(Math.PI * u) * Math.min(90, len * 0.12);
      const nx = mix(x, to.x, u) + -dy / len * bow;
      const ny = mix(y, to.y, u) + dx / len * bow;
      x = nx;
      y = ny;
    }
    return { x, y };
  };
  var resp = (f, k, dur = 16, ease = EASE.snappy) => ramp(f, clickAt(k) + 2, dur, ease);
  var Module = ({ m, title, meta, active, children }) => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      left: m.x,
      top: m.y,
      width: m.w,
      height: m.h,
      borderRadius: 28,
      background: L.surface,
      overflow: "hidden",
      border: `1.5px solid ${active > 0.01 ? alpha(ACC, 0.18 * active) : L.line}`,
      boxShadow: `inset 0 1.5px 0 #ffffff, ${softShadow(6 + 14 * active, { color: L.shadow, strength: 0.9 })}`
    } },
    __hf4.h("div", { style: { position: "absolute", left: 64, top: 56, ...type(34, 650), color: L.ink } }, title),
    __hf4.h("div", { style: { position: "absolute", left: 64, top: 104, ...type(26, 500), color: L.ink3 } }, meta),
    children
  );
  var REV_BARS_A = [0.42, 0.5, 0.46, 0.58, 0.52, 0.6, 0.55, 0.64, 0.6, 0.7, 0.66, 0.74];
  var REV_BARS_B = [0.3, 0.38, 0.45, 0.42, 0.55, 0.62, 0.58, 0.7, 0.76, 0.82, 0.88, 0.96];
  var Revenue = ({ f }) => {
    const r = resp(f, 0);
    const seg = ["7D", "30D", "90D"];
    const sel = ramp(f, clickAt(0), 8, EASE.snappy);
    return __hf4.h(
      Module,
      { m: MOD.rev, title: "Frames rendered", meta: sel > 0.5 ? "Last 90 days" : "Last 30 days", active: r },
      __hf4.h(
        "div",
        { style: { position: "absolute", right: 40, top: 40, width: 360, height: 60, borderRadius: 16, background: L.surface2, border: `1.5px solid ${L.line}` } },
        __hf4.h("div", { style: { position: "absolute", top: 5, left: 5 + mix(118, 236, sel), width: 114, height: 47, borderRadius: 12, background: "#ffffff", boxShadow: softShadow(3, { color: L.shadow }) } }),
        seg.map((s, i) => __hf4.h("div", { key: s, style: {
          position: "absolute",
          top: 0,
          left: 5 + i * 118,
          width: 114,
          height: 57,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...type(26, 650),
          color: i === 1 && sel < 0.5 || i === 2 && sel >= 0.5 ? L.ink : L.ink3
        } }, s))
      ),
      __hf4.h("div", { style: { position: "absolute", left: 60, top: 168, height: 170, width: 700, overflow: "hidden" } }, [{ v: "2.48M", p: -r }, { v: "7.31M", p: 1 - r }].map(({ v, p }, i) => __hf4.h("div", { key: i, style: {
        position: "absolute",
        left: 0,
        top: 0,
        ...type(150, 720),
        color: L.ink,
        transform: `translateY(${(p * 150).toFixed(1)}px)`,
        opacity: 1 - Math.abs(p) * 0.9
      } }, v))),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          right: 64,
          top: 236,
          height: 52,
          padding: "0 20px",
          borderRadius: 26,
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: alpha(UP, 0.1),
          color: UP,
          ...type(30, 700)
        } },
        "▲ ",
        r > 0.5 ? "24.6%" : "18.2%"
      ),
      __hf4.h("div", { style: { position: "absolute", left: 64, right: 64, bottom: 64, height: 200, display: "flex", alignItems: "flex-end", gap: 18 } }, REV_BARS_A.map((a, i) => {
        const sp = f < clickAt(0) + 2 ? 0 : springAt(f, clickAt(0) + 2 + i * 1.4, { damping: 15, stiffness: 190 });
        const h = mix(a, REV_BARS_B[i], sp);
        const last = i === REV_BARS_A.length - 1;
        return __hf4.h("div", { key: i, style: {
          flex: 1,
          height: `${(h * 100).toFixed(2)}%`,
          borderRadius: 10,
          background: last ? `linear-gradient(180deg, ${ACC}, #5c80ff)` : alpha(ACC, 0.14 + 0.1 * r * (i / 11))
        } });
      }))
    );
  };
  var smoothPath = (pts) => {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  };
  var PTS = LY.map((_, i) => [ptX(i), ptY(i)]);
  var LINE = smoothPath(PTS);
  var Users = ({ f }) => {
    const r = resp(f, 1);
    const tip = f < clickAt(1) + 2 ? 0 : springAt(f, clickAt(1) + 2, { damping: 14, stiffness: 210 });
    const guide = resp(f, 1, 12, EASE.snappy);
    const hx = ptX(HOT), hy = ptY(HOT);
    const base = CH.y + CH.h;
    return __hf4.h(
      Module,
      { m: MOD.users, title: "Shot previews", meta: "Weekly · Sep", active: r },
      __hf4.h("div", { style: { position: "absolute", right: 64, top: 56, ...type(34, 700), color: L.ink } }, "48.2k"),
      __hf4.h(
        "svg",
        { width: MOD.users.w, height: MOD.users.h, style: { position: "absolute", left: 0, top: 0 } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "linearGradient",
            { id: "cf2-area", x1: "0", y1: "0", x2: "0", y2: "1" },
            __hf4.h("stop", { offset: "0", stopColor: ACC, stopOpacity: 0.2 }),
            __hf4.h("stop", { offset: "1", stopColor: ACC, stopOpacity: 0 })
          )
        ),
        [0, 1, 2, 3].map((k) => __hf4.h("line", { key: k, x1: CH.x, x2: CH.x + CH.w, y1: CH.y + k * CH.h / 3, y2: CH.y + k * CH.h / 3, stroke: L.line, strokeWidth: 1.5 })),
        __hf4.h("path", { d: `${LINE} L${CH.x + CH.w},${base} L${CH.x},${base} Z`, fill: "url(#cf2-area)" }),
        __hf4.h("path", { d: LINE, fill: "none", stroke: ACC, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" }),
        __hf4.h("line", { x1: hx, x2: hx, y1: hy, y2: hy + (base - hy) * guide, stroke: ACC, strokeWidth: 2, strokeDasharray: "6 6", opacity: 0.8 }),
        __hf4.h("circle", { cx: hx, cy: hy, r: 9 + 7 * tip, fill: "#ffffff", stroke: ACC, strokeWidth: 5 }),
        ["Sep 1", "Sep 8", "Sep 15", "Sep 22", "Sep 29"].map((m, i) => __hf4.h("text", { key: m, x: CH.x + i * CH.w / 4, y: base + 48, fill: L.ink3, fontSize: 24, fontFamily: FONT.sans, textAnchor: i === 0 ? "start" : i === 4 ? "end" : "middle" }, m))
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: hx - 150,
          top: hy - 168,
          width: 300,
          height: 124,
          borderRadius: 20,
          padding: "20px 26px",
          boxSizing: "border-box",
          background: L.ink,
          color: "#ffffff",
          boxShadow: softShadow(24, { color: L.shadow, strength: 1.4 }),
          opacity: Math.min(1, tip * 2),
          transform: `translateY(${((1 - tip) * 16).toFixed(1)}px) scale(${(0.86 + 0.14 * tip).toFixed(3)})`,
          transformOrigin: "50% 100%"
        } },
        __hf4.h("div", { style: { ...type(22, 600), letterSpacing: "0.06em", color: alpha("#ffffff", 0.6), textTransform: "uppercase" } }, "Sep 22"),
        __hf4.h(
          "div",
          { style: { marginTop: 8, display: "flex", alignItems: "baseline", gap: 14 } },
          __hf4.h("span", { style: { ...type(46, 720) } }, "51,204"),
          __hf4.h("span", { style: { ...type(26, 700), color: "#5ee0b8" } }, "+12%")
        )
      )
    );
  };
  var FLAGS = [
    { n: "Beat-synced cuts", d: "Snap every cut to the music grid" },
    { n: "Film-grade SFX", d: "Layer whooshes and hits per shot" },
    { n: "Project export", d: "Open the edit as an editor draft" }
  ];
  var Toggle = ({ on }) => __hf4.h(
    "div",
    { style: { position: "relative", width: 92, height: 54, borderRadius: 27, background: on > 0.5 ? ACC : "#d5dbe6" } },
    __hf4.h("div", { style: { position: "absolute", inset: 0, borderRadius: 27, background: ACC, opacity: Math.min(1, Math.max(0, on)) } }),
    __hf4.h("div", { style: { position: "absolute", top: 5, left: 5 + 38 * on, width: 44, height: 44, borderRadius: 22, background: "#ffffff", boxShadow: "0 2px 6px rgba(12,26,58,0.25)" } })
  );
  var Flags = ({ f }) => {
    const on = f < clickAt(2) + 1 ? 0 : springAt(f, clickAt(2) + 1, { damping: 16, stiffness: 240 });
    const roll = resp(f, 2, 26, EASE.out);
    return __hf4.h(Module, { m: MOD.flags, title: "Release · v4.2", meta: "Feature flags", active: resp(f, 2) }, FLAGS.map((fl, i) => {
      const first = i === 0;
      const v = first ? on : i === 1 ? 1 : 0;
      return __hf4.h(
        "div",
        { key: fl.n, style: { position: "absolute", left: 64, right: 64, top: 196 + i * 140, height: first ? 132 : 100, borderTop: i ? `1.5px solid ${L.line}` : void 0 } },
        __hf4.h("div", { style: { position: "absolute", left: 0, top: i ? 22 : 6, ...type(36, 650), color: L.ink } }, fl.n),
        __hf4.h("div", { style: { position: "absolute", left: 0, top: i ? 70 : 54, ...type(26, 450), color: L.ink3 } }, fl.d),
        __hf4.h(
          "div",
          { style: { position: "absolute", right: 0, top: i ? 22 : 4 } },
          __hf4.h(Toggle, { on: v })
        ),
        first && __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, right: 0, top: 104, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, roll * 3) } },
          __hf4.h(
            "div",
            { style: { flex: 1, height: 8, borderRadius: 4, background: L.surface2, overflow: "hidden" } },
            __hf4.h("div", { style: { width: `${(roll * 25).toFixed(2)}%`, height: "100%", borderRadius: 4, background: ACC } })
          ),
          __hf4.h(
            "div",
            { style: { ...type(24, 650), color: ACC, width: 210, textAlign: "right" } },
            "Rolling out · ",
            Math.round(roll * 25),
            "%"
          )
        )
      );
    }));
  };
  var ACCTS = [
    { n: "Crash zoom", p: "Camera", v: "4,280" },
    { n: "Cursor flyover", p: "Camera", v: "3,125" },
    { n: "Text as mask", p: "Opening", v: "1,890" },
    { n: "Logo sting", p: "Outro", v: "941" }
  ];
  var Accounts = ({ f }) => {
    const r = resp(f, 3, 14);
    const tick = resp(f, 3, 12, EASE.out);
    return __hf4.h(Module, { m: MOD.accts, title: "Top shots", meta: "By renders this month", active: r }, ACCTS.map((a, i) => {
      const sel = i === 1 ? r : 0;
      return __hf4.h(
        "div",
        { key: a.n, style: {
          position: "absolute",
          left: 40,
          right: 40,
          top: 196 + i * 104,
          height: 100,
          borderRadius: 18,
          background: sel > 0 ? alpha(ACC, 0.08 * sel) : "transparent",
          borderTop: i && sel < 0.01 && i !== 2 ? `1.5px solid ${L.line}` : "1.5px solid transparent"
        } },
        __hf4.h("div", { style: { position: "absolute", left: 0, top: 22, width: 6, height: 56, borderRadius: 3, background: ACC, transform: `scaleY(${sel.toFixed(3)})` } }),
        __hf4.h("div", { style: {
          position: "absolute",
          left: 42,
          top: 32,
          width: 36,
          height: 36,
          borderRadius: 10,
          boxSizing: "border-box",
          border: `2.5px solid ${sel > 0.3 ? ACC : "#c4cbd8"}`,
          background: sel > 0.3 ? ACC : "#ffffff"
        } }, i === 1 && __hf4.h(
          "svg",
          { width: 36, height: 36, viewBox: "0 0 36 36", style: { position: "absolute", left: -2.5, top: -2.5 } },
          __hf4.h("path", { d: "M10 18.5 L15.5 24 L26 12.5", fill: "none", stroke: "#ffffff", strokeWidth: 3.5, strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: 26, strokeDashoffset: 26 * (1 - tick) })
        )),
        __hf4.h("div", { style: { position: "absolute", left: 112, top: 28, ...type(36, sel > 0.5 ? 700 : 560), color: L.ink } }, a.n),
        __hf4.h("div", { style: { position: "absolute", left: 600, top: 30, height: 40, padding: "0 16px", borderRadius: 20, display: "flex", alignItems: "center", background: L.surface2, ...type(24, 600), color: L.ink2 } }, a.p),
        __hf4.h("div", { style: { position: "absolute", right: 32, top: 28, ...type(36, 650), color: L.ink } }, a.v)
      );
    }));
  };
  var Cursor = ({ press }) => __hf4.h(
    "svg",
    { viewBox: "0 0 24 24", width: 40, height: 40, style: {
      position: "absolute",
      left: -3,
      top: -2,
      overflow: "visible",
      filter: "drop-shadow(0 2px 2px rgba(12,26,58,0.35)) drop-shadow(0 8px 12px rgba(12,26,58,0.25))",
      transform: `scale(${(1 - 0.16 * press).toFixed(3)})`,
      transformOrigin: "3px 2px"
    } },
    __hf4.h("path", { d: "M4.5 2.5 L4.5 19.2 L8.9 15 L11.9 21.6 L14.9 20.3 L11.9 13.8 L18.2 13.4 Z", fill: "#0d1324", stroke: "#ffffff", strokeWidth: 1.6, strokeLinejoin: "round" })
  );
  var CursorFlyover = () => {
    const frame = useCurrentFrame3();
    const cam = camAt(frame);
    const scr = (f) => {
      const c = camAt(f);
      return { x: 960 - c.x * c.s, y: 540 - c.y * c.s };
    };
    const a = scr(frame + 0.5), b = scr(frame - 0.5);
    const cur = cursorAt(frame);
    const cx = 960 + (cur.x - cam.x) * cam.s;
    const cy = 540 + (cur.y - cam.y) * cam.s;
    let press = 0;
    let ripple = -1;
    for (let k = 0; k < 4; k++) {
      const pf = frame - clickAt(k);
      if (pf > -2 && pf < 8)
        press = Math.max(press, pf < 1 ? ramp(pf, -2, 3, EASE.swift) : 1 - ramp(pf, 1, 6, EASE.overshoot));
      if (pf >= 0 && pf < 18)
        ripple = pf / 18;
    }
    const intro = ramp(frame, 0, 14, EASE.out);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1] } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: -0.1 }, fill: { x: 0.1, y: 1 } }),
      __hf4.h(
        SpeedBlur,
        { vx: a.x - b.x, vy: a.y - b.y, amount: 0.09, max: 8 },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 0,
            top: 0,
            width: WW,
            height: WH,
            transformOrigin: "0 0",
            transform: `translate(${(960 - cam.x * cam.s).toFixed(2)}px, ${(540 - cam.y * cam.s).toFixed(2)}px) scale(${cam.s.toFixed(5)})`,
            opacity: intro
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            left: -40,
            top: -30,
            width: WW + 80,
            height: WH + 60,
            borderRadius: 48,
            background: `linear-gradient(180deg, #f4f7fb, #edf1f7)`,
            border: `1.5px solid ${L.line}`,
            boxShadow: `inset 0 2px 0 #ffffff, ${softShadow(40, { color: L.shadow, strength: 1.2 })}`
          } }),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 60, top: 36, right: 60, height: 76, display: "flex", alignItems: "center" } },
            __hf4.h(ShotcraftMark, { size: 60, tone: "light" }),
            __hf4.h("div", { style: { marginLeft: 18, fontFamily: BRAND.font, fontSize: 38, fontWeight: 700, letterSpacing: "0.03em", lineHeight: 1, color: BRAND.ink } }, BRAND.name),
            __hf4.h("div", { style: { marginLeft: 72, display: "flex", gap: 14 } }, ["Overview", "Shots", "Renders", "Releases"].map((t, i) => __hf4.h("div", { key: t, style: { height: 56, padding: "0 26px", borderRadius: 16, display: "flex", alignItems: "center", ...type(28, i ? 520 : 650), color: i ? L.ink3 : L.ink, background: i ? "transparent" : "#ffffff", boxShadow: i ? void 0 : softShadow(3, { color: L.shadow }) } }, t))),
            __hf4.h(
              "div",
              { style: { marginLeft: "auto", display: "flex", alignItems: "center", gap: 18 } },
              __hf4.h("div", { style: { height: 56, width: 360, borderRadius: 16, background: "#ffffff", border: `1.5px solid ${L.line}`, display: "flex", alignItems: "center", padding: "0 22px", boxSizing: "border-box", ...type(26, 450), color: L.ink3 } }, "Search shots  ⌘K"),
              __hf4.h("div", { style: { width: 56, height: 56, borderRadius: 28, background: "linear-gradient(135deg, #ffd2a8, #ff9f7a)", border: "3px solid #ffffff", boxShadow: softShadow(3, { color: L.shadow }) } })
            )
          ),
          __hf4.h(Revenue, { f: frame }),
          __hf4.h(Users, { f: frame }),
          __hf4.h(Flags, { f: frame }),
          __hf4.h(Accounts, { f: frame })
        )
      ),
      ripple >= 0 && __hf4.h("div", { style: {
        position: "absolute",
        left: cx - 40,
        top: cy - 40,
        width: 80,
        height: 80,
        borderRadius: 40,
        border: `3px solid ${alpha(ACC, (1 - ripple) * 0.9)}`,
        background: alpha(ACC, (1 - ripple) * 0.12),
        transform: `scale(${(0.3 + EASE.out(ripple) * 1.2).toFixed(3)})`
      } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: cx, top: cy, opacity: intro } },
        __hf4.h(Cursor, { press })
      )
    );
  };

  window.HFScene = CursorFlyover;
})();
