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
  var interpolate = window.HFFrameMath.interpolate;
  var Easing = window.HFFrameMath.Easing;
  var DRAW_SVG_TRACE_DURATION = 132;
  var L = LOOKS.paper;
  var CW = 1120;
  var CH = 660;
  var CX = (1920 - CW) / 2;
  var CY = (1080 - CH) / 2;
  var RX = 28;
  var PEN = 0.04;
  var INK = L.ink;
  var TRACE0 = 10;
  var TRACE1 = 50;
  var rrPoint = (u, x, y, w, h, r) => {
    const sx = w - 2 * r, sy = h - 2 * r, arc = Math.PI * r / 2;
    const Ltot = 2 * sx + 2 * sy + 4 * arc;
    let s = (u % 1 + 1) % 1 * Ltot;
    const segs = [
      [sx, (k) => [x + r + k * sx, y]],
      [arc, (k) => [x + w - r + r * Math.sin(k * Math.PI / 2), y + r - r * Math.cos(k * Math.PI / 2)]],
      [sy, (k) => [x + w, y + r + k * sy]],
      [arc, (k) => [x + w - r + r * Math.cos(k * Math.PI / 2), y + h - r + r * Math.sin(k * Math.PI / 2)]],
      [sx, (k) => [x + w - r - k * sx, y + h]],
      [arc, (k) => [x + r - r * Math.sin(k * Math.PI / 2), y + h - r + r * Math.cos(k * Math.PI / 2)]],
      [sy, (k) => [x, y + h - r - k * sy]],
      [arc, (k) => [x + r - r * Math.cos(k * Math.PI / 2), y + r - r * Math.sin(k * Math.PI / 2)]]
    ];
    for (const [len, f] of segs) {
      if (s <= len)
        return f(len > 0 ? s / len : 0);
      s -= len;
    }
    return [x + r, y];
  };
  var BARS = [34, 40, 37, 48, 45, 54, 58, 56, 66, 74, 81, 96];
  var MONTHS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
  var UL_PATH = "M4,14 C70,6 150,18 230,9 S290,10 300,8";
  var DrawSvgTrace = () => {
    const frame = useCurrentFrame3();
    const p = interpolate(frame, [TRACE0, TRACE1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    const flash = frame < 52 ? ramp(frame, 50, 2, EASE.linear) : 1 - ramp(frame, 52, 6, EASE.out);
    const strokeW = 6 + flash * 5;
    const strokeColor = flash > 0.5 ? "#000000" : INK;
    const traceOp = 1 - ramp(frame, 56, 10, EASE.linear);
    const borderOp = 1 - traceOp;
    const lift = ramp(frame, 50, 22, EASE.out);
    const inkIn = (k) => ramp(frame, 52 + k * 3, 12, EASE.out);
    const rise = (k) => {
      const t = inkIn(k);
      return { opacity: t, transform: `translateY(${((1 - t) * 14).toFixed(2)}px)`, filter: t < 1 ? `blur(${((1 - t) * 6).toFixed(2)}px)` : void 0 };
    };
    const penOp = interpolate(p, [0, 0.02, 0.97, 0.995], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const [nx, ny] = rrPoint(p, 0, 0, CW, CH, RX);
    const marksIn = (k) => ramp(frame, k * 2, 12, EASE.snappy);
    const marksPop = ramp(frame, 50, 10, EASE.out);
    const marksOp = 1 - ramp(frame, 52, 12, EASE.out);
    const up = interpolate(frame, [74, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const upenOp = interpolate(up, [0, 0.04, 0.92, 0.99], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const push = 1 + 9e-3 * ramp(frame, 60, 72, EASE.smooth);
    return __hf4.h(
      AbsoluteFill,
      { style: { fontFamily: FONT.sans, overflow: "hidden" } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.42, y: 0.12 }, fill: { x: 0.9, y: 0.9 } },
        __hf4.h("div", { style: {
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(circle, ${alpha(L.ink, 0.24)} 2px, transparent 2.4px)`,
          backgroundSize: "48px 48px",
          backgroundPosition: "24px 18px",
          WebkitMaskImage: "radial-gradient(ellipse 62% 66% at 50% 50%, #000 30%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 62% 66% at 50% 50%, #000 30%, transparent 100%)"
        } })
      ),
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${push.toFixed(5)})`, transformOrigin: "960px 540px" } },
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX,
          top: CY,
          width: CW,
          height: CH,
          borderRadius: RX,
          background: `linear-gradient(180deg, #fffefb 0%, ${L.surface} 100%)`,
          boxShadow: `inset 0 1px 0 #ffffff, ${softShadow(4 + lift * 26, { color: L.shadow, strength: 0.9 })}`,
          opacity: ramp(frame, 50, 10, EASE.out)
        } }),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: CX, top: CY, width: CW, height: CH, padding: "52px 64px 46px", boxSizing: "border-box" } },
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 14, ...rise(0) } },
            __hf4.h("div", { style: { width: 12, height: 12, borderRadius: 6, background: L.accent } }),
            __hf4.h("div", { style: { ...type(26, 600, { mono: true }), letterSpacing: "0.14em", color: L.ink2 } }, "LAUNCH FILM · RENDER"),
            __hf4.h("div", { style: { flex: 1 } }),
            __hf4.h("div", { style: { ...type(26, 500, { mono: true }), color: L.ink3 } }, "v3 · 1080p30")
          ),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 64, top: 128, width: 560 } },
            __hf4.h("div", { style: { ...type(72, 650), color: L.ink2, ...rise(1) } }, "Cuts on the beat"),
            __hf4.h(
              "div",
              { style: { position: "relative", display: "inline-block", marginTop: 2, ...rise(2) } },
              __hf4.h("div", { style: { ...type(188, 820), letterSpacing: "-0.055em", color: L.ink, lineHeight: 0.92 } }, "100%"),
              up > 1e-3 && __hf4.h(
                "svg",
                { width: 300, height: 24, viewBox: "0 0 300 24", style: { position: "absolute", left: 6, bottom: -26, width: "calc(100% - 12px)", overflow: "visible" }, preserveAspectRatio: "none" },
                __hf4.h("path", { d: UL_PATH, fill: "none", stroke: L.accent, strokeWidth: 12, strokeLinecap: "round", pathLength: 1, strokeDasharray: "1", strokeDashoffset: 1 - up, opacity: 0.92 }),
                upenOp > 0 && __hf4.h("path", { d: UL_PATH, fill: "none", stroke: L.accent, strokeWidth: 16, strokeLinecap: "round", pathLength: 1, strokeDasharray: `${0.06} ${0.94}`, strokeDashoffset: 0.06 - up, opacity: upenOp })
              )
            ),
            __hf4.h("div", { style: { marginTop: 44, ...type(32, 450), lineHeight: 1.35, color: L.ink2, ...rise(3) } }, "Every cut snaps to the downbeat. Rendered by Brand.")
          ),
          __hf4.h("div", { style: { position: "absolute", left: 680, top: 150, width: 376, height: 300, display: "flex", alignItems: "flex-end", gap: 10, opacity: inkIn(3) > 0 ? 1 : 0 } }, BARS.map((v, i) => {
            const g = ramp(frame, 56 + i * 1.5, 14, EASE.snappy);
            const hot = i >= 9;
            return __hf4.h(
              "div",
              { key: i, style: { flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center" } },
              __hf4.h("div", { style: {
                width: "100%",
                height: `${(v * g).toFixed(2)}%`,
                borderRadius: 8,
                background: hot ? `linear-gradient(180deg, #f2674f 0%, ${L.accent} 100%)` : alpha(L.ink, 0.1),
                opacity: hot ? 0.6 + (i - 9) * 0.2 : 1
              } })
            );
          })),
          __hf4.h("div", { style: { position: "absolute", left: 680, top: 462, width: 376, display: "flex", gap: 10, ...rise(4) } }, MONTHS.map((m, i) => __hf4.h("div", { key: i, style: { flex: 1, textAlign: "center", ...type(20, 600, { mono: true }), color: i >= 9 ? L.accent : L.ink3 } }, m))),
          __hf4.h("div", { style: { position: "absolute", left: 680, top: 128, ...type(22, 600, { mono: true }), letterSpacing: "0.1em", color: L.ink3, ...rise(4) } }, "ENERGY · PER SHOT"),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 64, right: 64, bottom: 44, display: "flex", alignItems: "center", gap: 16, ...rise(5) } },
            __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: -26, height: 1, background: L.line } }),
            __hf4.h(ShotcraftMark, { size: 52, tone: "light" }),
            __hf4.h("div", { style: { ...type(28, 700), fontFamily: BRAND.font, letterSpacing: "0.03em", color: L.ink } }, BRAND.name),
            __hf4.h("div", { style: { ...type(28, 450), color: L.ink3 } }, "agent · rendered 2m ago")
          )
        ),
        __hf4.h("div", { style: { position: "absolute", left: CX, top: CY, width: CW, height: CH, borderRadius: RX, border: `1.5px solid ${alpha(L.ink, 0.14)}`, boxSizing: "border-box", opacity: borderOp } }),
        marksOp > 1e-3 && __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", left: 0, top: 0, overflow: "visible", opacity: marksOp } }, [[CX, CY, -1, -1], [CX + CW, CY, 1, -1], [CX + CW, CY + CH, 1, 1], [CX, CY + CH, -1, 1]].map(([x, y, sx, sy], k) => {
          const t = marksIn(k);
          const off = 26 + 22 * marksPop;
          const len = 54 * t;
          const ox = x + sx * off, oy = y + sy * off;
          return __hf4.h(
            "g",
            { key: k, stroke: L.ink2, strokeWidth: 2.5, strokeLinecap: "round" },
            __hf4.h("line", { x1: ox, y1: oy, x2: ox - sx * len, y2: oy, opacity: t }),
            __hf4.h("line", { x1: ox, y1: oy, x2: ox, y2: oy - sy * len, opacity: t }),
            __hf4.h("circle", { cx: ox, cy: oy, r: 3.5, fill: L.accent, stroke: "none", opacity: t })
          );
        })),
        traceOp > 1e-3 && __hf4.h(
          "svg",
          { width: CW, height: CH, style: { position: "absolute", left: CX, top: CY, overflow: "visible", opacity: traceOp } },
          __hf4.h("rect", { x: 0, y: 0, width: CW, height: CH, rx: RX, fill: "none", stroke: strokeColor, strokeWidth: strokeW, pathLength: 1, strokeDasharray: "1", strokeDashoffset: 1 - p, strokeLinecap: "round" }),
          penOp > 0 && [
            { len: PEN, w: 6.4 },
            { len: PEN * 0.6, w: 8 },
            { len: PEN * 0.28, w: 9.6 }
          ].map(({ len, w }, k) => __hf4.h("rect", { key: k, x: 0, y: 0, width: CW, height: CH, rx: RX, fill: "none", stroke: INK, strokeWidth: w, opacity: penOp, pathLength: 1, strokeDasharray: `${len} ${1 - len}`, strokeDashoffset: len - p, strokeLinecap: "round" })),
          penOp > 0 && __hf4.h(
            "g",
            { opacity: penOp },
            __hf4.h("circle", { cx: nx + 1.5, cy: ny + 4, r: 10, fill: alpha(L.shadow, 0.16) }),
            __hf4.h("circle", { cx: nx, cy: ny, r: 7.5, fill: INK }),
            __hf4.h("circle", { cx: nx - 2.2, cy: ny - 2.4, r: 2, fill: "rgba(255,255,255,0.4)" })
          )
        )
      )
    );
  };

  window.HFScene = DrawSvgTrace;
})();
