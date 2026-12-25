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
  var hash2 = (n) => {
    const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
    return x - Math.floor(x);
  };
  var Dust = ({ look, count = 40, seed = 1, drift = 0.25, opacity = 0.7, color }) => {
    const frame = useCurrentFrame2();
    const c = color ?? look.light;
    return __hf2.h("div", { style: { position: "absolute", inset: 0, pointerEvents: "none", opacity } }, Array.from({ length: count }, (_, i) => {
      const z = hash2(seed * 31 + i * 7.1);
      const size = 2 + z * z * 16;
      const x = ((hash2(seed * 13 + i * 3.7) * 2120 + frame * drift * (0.4 + z)) % 2120 + 2120) % 2120 - 100;
      const y = hash2(seed * 17 + i * 5.3) * 1080 - frame * drift * 0.3 * (0.5 + z);
      const tw = 0.5 + 0.5 * Math.sin(frame / (14 + z * 20) + i);
      return __hf2.h("div", { key: i, style: {
        position: "absolute",
        left: x,
        top: (y % 1180 + 1180) % 1180 - 50,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${alpha(c, 0.9)} 0%, ${alpha(c, 0)} 70%)`,
        opacity: (0.25 + 0.75 * tw) * (0.3 + z * 0.7),
        filter: z > 0.7 ? `blur(${((z - 0.7) * 10).toFixed(1)}px)` : void 0
      } });
    }));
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
  var TILT_REVEAL_DURATION = 120;
  var L = LOOKS.midnight;
  var HOLD = 20;
  var MOVE = 40;
  var SETTLE = 10;
  var FROM = 86;
  var CREEP = 3 / 86;
  var OVER = 1 + 2.2 / 86;
  var S0 = 2.5;
  var S1 = 0.84;
  var BOT0 = 600;
  var BOT1 = 540 + 1080 * S1 / 2 - 18;
  var PAGE_R = 26;
  var poseAt = (f) => {
    const creep = ramp(f, 0, HOLD, EASE.smooth) * CREEP;
    const lift = ramp(f, HOLD, MOVE, EASE.swift);
    const q = mix(creep, OVER, lift) - (OVER - 1) * ramp(f, HOLD + MOVE, SETTLE, EASE.smooth);
    const p = mix(creep, 1, lift);
    return {
      p,
      rotX: FROM * (1 - q),
      scale: mix(S0, S1, p),
      bot: mix(BOT0, BOT1, p),
      eye: mix(BOT0 - 300, 520, p),
      // 视点高度：平躺时在页面上方（俯视看到正面），落定时回到画面中心
      persp: mix(700, 1500, p)
    };
  };
  var SERIES = [22, 26, 24, 31, 35, 33, 38, 44, 41, 47, 52, 49, 55, 61, 58, 66, 71, 69, 78, 86];
  var CH = { x: 0, y: 0, w: 1600, h: 300 };
  var pt = (i) => {
    const x = CH.x + i / (SERIES.length - 1) * CH.w;
    const y = CH.y + CH.h - SERIES[i] / 100 * CH.h;
    return [x, y];
  };
  var linePath = (() => {
    let d = "";
    for (let i = 0; i < SERIES.length; i++) {
      const [x, y] = pt(i);
      if (i === 0) {
        d += `M${x},${y}`;
        continue;
      }
      const [x0, y0] = pt(Math.max(0, i - 2));
      const [x1, y1] = pt(i - 1);
      const [x3, y3] = pt(Math.min(SERIES.length - 1, i + 1));
      d += ` C${x1 + (x - x0) / 6},${y1 + (y - y0) / 6} ${x - (x3 - x1) / 6},${y - (y3 - y1) / 6} ${x},${y}`;
    }
    return d;
  })();
  var areaPath = `${linePath} L${CH.w},${CH.h} L0,${CH.h} Z`;
  var KPIS = [
    { k: "Frames rendered", v: "4.82M", d: "+38%" },
    { k: "Shots rendered", v: "12,480", d: "+2.1k" },
    { k: "Cuts on the beat", v: "99.1%", d: "+1.4 pts" }
  ];
  var DashboardPage = ({ draw, dot, rows }) => {
    const [lx, ly] = pt(SERIES.length - 1);
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        inset: 0,
        borderRadius: PAGE_R,
        overflow: "hidden",
        fontFamily: FONT.sans,
        background: `linear-gradient(180deg, #121a2e 0%, ${L.surface} 46%, #0c1222 100%)`,
        boxShadow: `inset 0 0 0 1.5px ${L.line}, inset 0 1.5px 0 rgba(200,215,255,0.16)`
      } },
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 104,
          display: "flex",
          alignItems: "center",
          padding: "0 64px",
          gap: 22,
          background: "rgba(160,190,255,0.035)"
        } },
        __hf4.h(ShotcraftMark, { size: 48, tone: "dark", style: { flex: "none" } }),
        __hf4.h("div", { style: { ...type(36, 700), fontFamily: BRAND.font, letterSpacing: "0.03em", color: L.ink } }, BRAND.name),
        __hf4.h(
          "div",
          { style: { display: "flex", gap: 44, marginLeft: 72, ...type(28, 550), color: L.ink3 } },
          __hf4.h("span", { style: { color: L.ink } }, "Overview"),
          __hf4.h("span", null, "Shots"),
          __hf4.h("span", null, "Renders"),
          __hf4.h("span", null, "Gallery")
        ),
        __hf4.h("div", { style: {
          marginLeft: "auto",
          padding: "12px 26px",
          borderRadius: 999,
          border: `1.5px solid ${L.line}`,
          ...type(26, 550),
          color: L.ink2,
          background: "rgba(160,190,255,0.05)"
        } }, "Last 12 months"),
        __hf4.h("div", { style: { width: 52, height: 52, borderRadius: 26, background: "linear-gradient(135deg,#5b8cff,#3ee6d0)", boxShadow: `0 0 0 3px ${L.surface}` } })
      ),
      __hf4.h("div", { style: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 103,
        height: 2,
        background: `linear-gradient(90deg, ${alpha(L.accent, 0)} 0%, ${L.accent} 22%, #b9cdff 50%, ${L.accent} 78%, ${alpha(L.accent, 0)} 100%)`,
        boxShadow: `0 0 18px ${alpha(L.accent, 0.8)}`
      } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 120, top: 168, opacity: rows[0], transform: `translateY(${(1 - rows[0]) * 18}px)` } },
        __hf4.h("div", { style: { ...type(26, 650, { caps: true }), color: L.accent, letterSpacing: "0.2em" } }, "Render studio · Q3 Overview"),
        __hf4.h(
          "div",
          { style: { ...type(TYPE_H1, 760), color: L.ink, marginTop: 26 } },
          "Renders are up ",
          __hf4.h("span", { style: { color: L.accent, textShadow: `0 0 40px ${alpha(L.accent, 0.45)}` } }, "38%")
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 160, top: 420, width: CH.w, height: CH.h + 60, opacity: rows[1] } },
        [0.25, 0.5, 0.75, 1].map((g) => __hf4.h("div", { key: g, style: { position: "absolute", left: 0, right: 0, top: CH.h * (1 - g), height: 1.5, background: L.line } })),
        __hf4.h(
          "svg",
          { width: CH.w, height: CH.h, viewBox: `0 0 ${CH.w} ${CH.h}`, style: { position: "absolute", left: 0, top: 0, overflow: "visible" } },
          __hf4.h(
            "defs",
            null,
            __hf4.h(
              "linearGradient",
              { id: "mer-area", x1: "0", y1: "0", x2: "0", y2: "1" },
              __hf4.h("stop", { offset: "0", stopColor: L.accent, stopOpacity: 0.38 }),
              __hf4.h("stop", { offset: "1", stopColor: L.accent, stopOpacity: 0 })
            ),
            __hf4.h(
              "clipPath",
              { id: "mer-clip" },
              __hf4.h("rect", { x: -10, y: -40, width: (CH.w + 20) * draw, height: CH.h + 80 })
            )
          ),
          __hf4.h(
            "g",
            { clipPath: "url(#mer-clip)" },
            __hf4.h("path", { d: areaPath, fill: "url(#mer-area)" }),
            __hf4.h("path", { d: linePath, fill: "none", stroke: alpha(L.accent, 0.35), strokeWidth: 14, strokeLinecap: "round", style: { filter: "blur(8px)" } }),
            __hf4.h("path", { d: linePath, fill: "none", stroke: "#a9c1ff", strokeWidth: 5, strokeLinecap: "round" })
          ),
          draw > 0.02 && draw < 0.995 && (() => {
            const i = Math.min(SERIES.length - 1, draw * (SERIES.length - 1));
            const i0 = Math.floor(i), i1 = Math.min(SERIES.length - 1, i0 + 1);
            const [ax, ay] = pt(i0), [bx, by] = pt(i1);
            const hx = ax + (bx - ax) * (i - i0), hy = ay + (by - ay) * (i - i0);
            return __hf4.h("circle", { cx: hx, cy: hy, r: 9, fill: "#e6edff", style: { filter: `drop-shadow(0 0 10px ${L.accent})` } });
          })(),
          dot > 0 && __hf4.h(
            "g",
            { opacity: dot },
            __hf4.h("circle", { cx: lx, cy: ly, r: 34 * dot, fill: alpha(L.accent, 0.18) }),
            __hf4.h("circle", { cx: lx, cy: ly, r: 11, fill: "#e6edff", stroke: L.accent, strokeWidth: 5 })
          )
        ),
        __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: CH.h + 22, display: "flex", justifyContent: "space-between", ...type(24, 550, { caps: true }), color: L.ink3, letterSpacing: "0.14em" } }, ["Oct", "Dec", "Feb", "Apr", "Jun", "Sep"].map((m) => __hf4.h("span", { key: m }, m)))
      ),
      __hf4.h("div", { style: { position: "absolute", left: 120, right: 120, top: 830, display: "flex", gap: 40 } }, KPIS.map((k, i) => __hf4.h(
        "div",
        { key: k.k, style: {
          flex: 1,
          height: 190,
          borderRadius: 22,
          padding: "30px 38px",
          boxSizing: "border-box",
          background: `linear-gradient(180deg, ${L.surface2} 0%, rgba(23,32,54,0.6) 100%)`,
          boxShadow: `inset 0 0 0 1.5px ${L.line}, inset 0 1.5px 0 rgba(200,215,255,0.1)`,
          opacity: 0.55 + 0.45 * rows[2 + i],
          transform: `translateY(${(1 - rows[2 + i]) * 26}px)`
        } },
        __hf4.h("div", { style: { ...type(26, 550), color: L.ink2 } }, k.k),
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "baseline", gap: 20, marginTop: 14 } },
          __hf4.h("div", { style: { ...type(76, 720), color: L.ink } }, k.v),
          __hf4.h("div", { style: { ...type(28, 650), color: L.accent2 } }, k.d)
        )
      )))
    );
  };
  var TYPE_H1 = 120;
  var TiltReveal = () => {
    const f = useCurrentFrame3();
    const { p, rotX, scale: s0, bot, eye, persp } = poseAt(f);
    const push = mix(1, 1.018, ramp(f, 70, 50, EASE.smooth));
    const scale = s0 * push;
    const botY = 540 + (bot - 540) * push;
    const topY = botY - 1080 * scale;
    const vRot = poseAt(f + 0.5).rotX - poseAt(f - 0.5).rotX;
    const vy = -vRot * 7;
    const rad = rotX * Math.PI / 180;
    const rEq = Math.atan2(Math.sin(rad), scale * Math.cos(rad)) * 180 / Math.PI;
    const kEq = Math.sqrt(scale * scale * Math.cos(rad) ** 2 + Math.sin(rad) ** 2) / scale;
    const vScale = kEq * Math.abs(Math.cos(rEq * Math.PI / 180));
    const sigma = vScale > 0.6 ? 0 : 0.55 / Math.max(0.05, vScale) * 1.6 - 1.2;
    const flat = Math.min(1, Math.abs(rotX) / 86);
    const Hs = 1080 * scale * kEq;
    const zFar = -Hs * Math.sin(rEq * Math.PI / 180);
    const farY = eye + (botY - Hs * Math.cos(rEq * Math.PI / 180) - eye) * (persp / (persp - zFar));
    const glowUp = ramp(f, 0, 26, EASE.out);
    const bgShift = mix(-150, 0, p);
    const sheen = ramp(f, 32, 30, EASE.swift);
    const draw = ramp(f, 38, 44, EASE.out);
    const dot = ramp(f, 80, 14, EASE.overshoot);
    const rows = [0, 1, 2, 3, 4].map((i) => ramp(f, 34 + i * 4, 22, EASE.out));
    const rim = glowUp * Math.pow(flat, 3);
    rows[0] = Math.max(rows[0], 0.85 + 0.15 * ramp(f, 30, 20, EASE.out));
    rows[1] = 1;
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden", background: L.bg[2] } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: 0 }, fill: { x: 0.82, y: 0.95 }, intensity: 0.75 + 0.25 * glowUp, breathe: 0.6, style: { transform: `translateY(${bgShift}px)`, inset: "-160px 0 -160px 0" } },
        __hf4.h(Dust, { look: L, count: 34, seed: 7, drift: 0.18, opacity: 0.5 })
      ),
      __hf4.h("div", { style: {
        position: "absolute",
        left: 960 - 900,
        width: 1800,
        top: mix(farY - 90, farY - 40, p),
        height: mix(180, 1e3, p),
        background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.light, 0.55 * glowUp)} 0%, ${alpha(L.light, 0)} 70%)`,
        filter: "blur(30px)",
        opacity: 0.9
      } }),
      __hf4.h("div", { style: {
        position: "absolute",
        left: 160,
        right: 160,
        top: 1080 - 150,
        height: 260,
        opacity: p,
        background: `radial-gradient(ellipse 50% 40% at 50% 30%, ${alpha(L.accent, 0.4)} 0%, ${alpha(L.accent, 0.08)} 55%, ${alpha(L.accent, 0)} 75%)`
      } }),
      __hf4.h(
        SpeedBlur,
        { vx: 0, vy, amount: 0.2, max: 9 },
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, perspective: persp, perspectiveOrigin: `50% ${eye / 1080 * 100}%` } },
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: 960 - 960 * scale,
              top: topY,
              width: 1920 * scale,
              height: 1080 * scale,
              transformOrigin: "50% 100%",
              transform: `rotateX(${rEq}deg) scaleY(${kEq})`,
              borderRadius: PAGE_R * scale,
              overflow: "hidden",
              boxShadow: `0 ${40 * scale}px ${120 * scale}px ${alpha(L.shadow, 0.7)}, 0 0 ${60 * scale}px ${alpha(L.light, 0.18 * (1 - flat))}`
            } },
            sigma > 0.5 && __hf4.h(
              "svg",
              { width: 0, height: 0, style: { position: "absolute" }, "aria-hidden": true },
              __hf4.h(
                "filter",
                { id: "tilt-aa", x: "0", y: "-5%", width: "100%", height: "110%", colorInterpolationFilters: "sRGB" },
                __hf4.h("feGaussianBlur", { stdDeviation: `0 ${sigma.toFixed(2)}` })
              )
            ),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 0, top: 0, width: 1920, height: 1080, zoom: scale, filter: sigma > 0.5 ? "url(#tilt-aa)" : void 0 } },
              __hf4.h(DashboardPage, { draw, dot, rows })
            ),
            __hf4.h("div", { style: {
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background: `linear-gradient(0deg, ${alpha(L.bg[2], 0.1 * flat)} 0%, ${alpha(L.bg[2], 0.5 * flat)} 45%, ${alpha(L.bg[2], 0.9 * flat ** 1.5)} 100%)`
            } }),
            sheen > 0 && sheen < 1 && __hf4.h("div", { style: {
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              mixBlendMode: "screen",
              background: `linear-gradient(180deg, transparent ${(sheen * 130 - 30).toFixed(1)}%, ${alpha("#9fb6ff", 0.16 * Math.sin(sheen * Math.PI))} ${(sheen * 130 - 12).toFixed(1)}%, transparent ${(sheen * 130 + 6).toFixed(1)}%)`
            } })
          )
        )
      ),
      rim > 0.01 && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: farY - 60,
          height: 120,
          opacity: rim,
          pointerEvents: "none",
          background: `radial-gradient(ellipse 46% 50% at 50% 50%, ${alpha(L.accent, 0.5)} 0%, ${alpha(L.accent, 0)} 70%)`,
          mixBlendMode: "screen"
        } }),
        __hf4.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: farY - 1.5,
          height: 3,
          opacity: rim,
          pointerEvents: "none",
          background: `linear-gradient(90deg, ${alpha("#cfdcff", 0)} 4%, #cfdcff 32%, #ffffff 50%, #cfdcff 68%, ${alpha("#cfdcff", 0)} 96%)`,
          boxShadow: `0 0 14px ${alpha(L.accent, 0.9)}, 0 0 40px ${alpha(L.accent, 0.6)}`
        } })
      )
    );
  };

  window.HFScene = TiltReveal;
})();
