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
  var TEXT_AS_MASK_DURATION = 165;
  var L = LOOKS.porcelain;
  var WORD = "SCALE";
  var FONT_STACK = "system-ui, -apple-system, Helvetica Neue, Arial, sans-serif";
  var FS = 470;
  var BASE_Y = 712;
  var TEXT_ATTRS = `x="960" y="${BASE_Y}" font-family="${FONT_STACK}" font-size="${FS}" font-weight="900" letter-spacing="-22" text-anchor="middle"`;
  var MASK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><text ${TEXT_ATTRS} fill="white">${WORD}</text></svg>`;
  var MASK_URL = `url("data:image/svg+xml,${encodeURIComponent(MASK_SVG)}")`;
  var SHADOW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><text ${TEXT_ATTRS} fill="#0c1a3a">${WORD}</text></svg>`;
  var SHADOW_URL = `data:image/svg+xml,${encodeURIComponent(SHADOW_SVG)}`;
  var ORIGIN_X = 1236;
  var ORIGIN_Y = 546;
  var ORIGIN = `${ORIGIN_X}px ${ORIGIN_Y}px`;
  var MAX_S = 46;
  var IN_END = 18;
  var DRIFT0 = 18;
  var DRIFT1 = 96;
  var BREATH0 = 96;
  var RUSH0 = 104;
  var RUSH1 = 128;
  var LAND1 = 132;
  var DASH_S0 = 1.32;
  var D = { bg: "#0a0f1e", panel: "#0f1730", panel2: "#131d3b", line: "rgba(150,180,255,0.12)", ink: "#eef3ff", ink2: "#9aa8c8", ink3: "#5d6a8a", blue: "#4d7cff", teal: "#19d3b4" };
  var wave = (u) => 0.52 + 0.17 * Math.sin(u * 0.11) + 0.09 * Math.sin(u * 0.31 + 1.3) + 0.05 * Math.sin(u * 0.73 + 0.4) + 0.12 * Math.max(0, Math.sin(u * 0.045 - 0.6));
  var Dashboard = ({ frame }) => {
    const flow = frame * 0.55;
    const CW = 1560, CH = 380, N = 96;
    const pts = Array.from({ length: N + 1 }, (_, i) => {
      const x = i / N * CW;
      const y = CH - wave(i + flow) * CH * 0.92;
      return [x, y];
    });
    const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const area = `${line} L${CW} ${CH} L0 ${CH} Z`;
    const last = pts[pts.length - 1];
    const reqs = 1.92 + 0.56 * ramp(frame, 10, 96, EASE.out);
    const bars = Array.from({ length: 24 }, (_, i) => 0.3 + 0.6 * Math.abs(Math.sin(i * 1.7 + frame * 0.05)) * (0.6 + 0.4 * Math.sin(i * 0.45)));
    const regions = [["opening", 0.92], ["camera", 0.74], ["transition", 0.58], ["outro", 0.41]];
    const Card = ({ x, y, w, h, children }) => __hf4.h("div", { style: { position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 22, background: `linear-gradient(180deg, ${D.panel2}, ${D.panel})`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), 0 0 0 1px ${D.line}`, boxSizing: "border-box", padding: "26px 30px", overflow: "hidden" } }, children);
    const Label = ({ children }) => __hf4.h("div", { style: { fontSize: 22, fontWeight: 650, letterSpacing: "0.14em", color: D.ink2, textTransform: "uppercase" } }, children);
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, background: `radial-gradient(ellipse 70% 60% at 60% 30%, #12204a 0%, ${D.bg} 70%)`, fontFamily: FONT.sans, color: D.ink } },
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 0, top: 0, bottom: 0, width: 230, borderRight: `1px solid ${D.line}`, padding: "36px 30px", boxSizing: "border-box" } },
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 12 } },
          __hf4.h(ShotcraftMark, { size: 40, tone: "dark" }),
          __hf4.h("div", { style: { fontFamily: BRAND.font, fontSize: 28, fontWeight: 700, letterSpacing: "0.01em" } }, BRAND.short)
        ),
        ["Overview", "Renders", "Shots", "Timeline", "Gallery"].map((t, i) => __hf4.h("div", { key: t, style: { marginTop: i ? 14 : 54, fontSize: 24, fontWeight: i === 1 ? 650 : 500, color: i === 1 ? D.ink : D.ink3, padding: "10px 14px", borderRadius: 10, background: i === 1 ? "rgba(77,124,255,0.16)" : "transparent" } }, t))
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 290, top: 44, display: "flex", alignItems: "center", gap: 20 } },
        __hf4.h("div", { style: { ...type(56, 720), color: D.ink } }, "Render throughput"),
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", borderRadius: 999, background: "rgba(25,211,180,0.14)", color: D.teal, fontSize: 24, fontWeight: 650 } },
          __hf4.h("div", { style: { width: 10, height: 10, borderRadius: 5, background: D.teal, boxShadow: `0 0 12px ${D.teal}`, opacity: 0.6 + 0.4 * Math.sin(frame / 5) } }),
          "Live"
        )
      ),
      __hf4.h("div", { style: { position: "absolute", right: 60, top: 54, fontSize: 24, color: D.ink2, padding: "10px 18px", borderRadius: 12, boxShadow: `0 0 0 1px ${D.line}` } }, "Last 24 hours"),
      __hf4.h(
        Card,
        { x: 290, y: 150, w: 520, h: 200 },
        __hf4.h(Label, null, "Frames rendered"),
        __hf4.h(
          "div",
          { style: { ...type(96, 760), marginTop: 14 } },
          reqs.toFixed(2),
          "M"
        )
      ),
      __hf4.h(
        Card,
        { x: 834, y: 150, w: 500, h: 200 },
        __hf4.h(Label, null, "Avg shot render"),
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "baseline", gap: 16, marginTop: 14 } },
          __hf4.h(
            "div",
            { style: { ...type(96, 760) } },
            "42",
            __hf4.h("span", { style: { fontSize: 48, color: D.ink2, marginLeft: 6 } }, "s")
          ),
          __hf4.h("div", { style: { fontSize: 26, fontWeight: 650, color: D.teal } }, "−18%")
        )
      ),
      __hf4.h(
        Card,
        { x: 1358, y: 150, w: 502, h: 200 },
        __hf4.h(Label, null, "Render queue"),
        __hf4.h("svg", { width: 440, height: 100, style: { marginTop: 16 } }, bars.map((b, i) => __hf4.h("rect", { key: i, x: i * 18.5, y: 100 - b * 100, width: 12, height: b * 100, rx: 3, fill: i > 17 ? D.teal : D.blue, opacity: 0.5 + 0.5 * b })))
      ),
      __hf4.h(
        Card,
        { x: 290, y: 376, w: 1570, h: 470 },
        __hf4.h(
          "div",
          { style: { display: "flex", justifyContent: "space-between" } },
          __hf4.h(Label, null, "Frames / sec"),
          __hf4.h("div", { style: { fontSize: 22, color: D.ink3, fontFamily: FONT.mono } }, "fps · 1s buckets")
        ),
        __hf4.h(
          "svg",
          { width: CW, height: CH, style: { position: "absolute", left: 4, top: 70, overflow: "visible" } },
          __hf4.h(
            "defs",
            null,
            __hf4.h(
              "linearGradient",
              { id: "tam-area", x1: "0", y1: "0", x2: "0", y2: "1" },
              __hf4.h("stop", { offset: "0", stopColor: D.blue, stopOpacity: 0.55 }),
              __hf4.h("stop", { offset: "1", stopColor: D.blue, stopOpacity: 0 })
            ),
            __hf4.h(
              "linearGradient",
              { id: "tam-line", x1: "0", y1: "0", x2: "1", y2: "0" },
              __hf4.h("stop", { offset: "0", stopColor: D.blue }),
              __hf4.h("stop", { offset: "1", stopColor: D.teal })
            )
          ),
          [0.25, 0.5, 0.75].map((g) => __hf4.h("line", { key: g, x1: 0, x2: CW, y1: CH * g, y2: CH * g, stroke: D.line, strokeWidth: 1.5 })),
          __hf4.h("path", { d: area, fill: "url(#tam-area)" }),
          __hf4.h("path", { d: line, fill: "none", stroke: "url(#tam-line)", strokeWidth: 5, strokeLinejoin: "round" }),
          __hf4.h("circle", { cx: last[0], cy: last[1], r: 10, fill: D.teal }),
          __hf4.h("circle", { cx: last[0], cy: last[1], r: 22, fill: D.teal, opacity: 0.22 })
        )
      ),
      __hf4.h(
        Card,
        { x: 290, y: 870, w: 1570, h: 170 },
        __hf4.h("div", { style: { display: "flex", gap: 48, alignItems: "center", height: "100%" } }, regions.map(([name, v]) => __hf4.h(
          "div",
          { key: name, style: { flex: 1 } },
          __hf4.h(
            "div",
            { style: { display: "flex", justifyContent: "space-between", fontSize: 24 } },
            __hf4.h("span", { style: { color: D.ink2, fontFamily: FONT.mono } }, name),
            __hf4.h(
              "span",
              { style: { fontWeight: 650 } },
              Math.round(v * 100),
              "%"
            )
          ),
          __hf4.h(
            "div",
            { style: { marginTop: 14, height: 12, borderRadius: 6, background: "rgba(150,180,255,0.1)" } },
            __hf4.h("div", { style: { width: `${v * 100}%`, height: "100%", borderRadius: 6, background: `linear-gradient(90deg, ${D.blue}, ${D.teal})` } })
          )
        )))
      )
    );
  };
  var TextAsMask = () => {
    const f = useCurrentFrame3();
    const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
    const intro = ramp(f, 0, IN_END, EASE.snappy);
    const wipe = ramp(f, 0, 16, EASE.out);
    const introS = 1.04 - 0.04 * intro;
    const breath = ramp(f, BREATH0, RUSH0 - BREATH0, EASE.swift);
    const rush = Math.pow(ramp(f, RUSH0, RUSH1 - RUSH0, EASE.linear), 1.8);
    const s0 = introS * (1 - 0.035 * breath);
    const maskS = s0 * Math.pow(MAX_S / s0, rush);
    const cdx = (960 - ORIGIN_X) * rush;
    const cdy = (540 - ORIGIN_Y) * rush;
    const wrapT = `translate(${cdx.toFixed(2)}px, ${cdy.toFixed(2)}px) scale(${maskS})`;
    const innerT = `scale(${1 / maskS}) translate(${(-cdx).toFixed(2)}px, ${(-cdy).toFixed(2)}px)`;
    const drift = ramp(f, DRIFT0, DRIFT1 - DRIFT0, bezier(0.3, 0, 0.7, 1));
    const land = ramp(f, RUSH0, LAND1 - RUSH0, EASE.snappy);
    const dx = (150 - 300 * drift) * (1 - land);
    const dy = -110 * (1 - land);
    const dashS = DASH_S0 + (1 - DASH_S0) * land;
    const cover = interpolate(rush, [0.86, 0.95], [0, 1], clamp);
    const rim = 1 - interpolate(rush, [0, 0.25], [0, 1], clamp);
    const eyebrow = ramp(f, 6, 20, EASE.out);
    const sub = ramp(f, 14, 18, EASE.out);
    const out = 1 - ramp(f, BREATH0, 10, EASE.exit);
    const dash = __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${dashS.toFixed(4)})`, transformOrigin: "50% 50%" } },
      __hf4.h(Dashboard, { frame: f })
    );
    const clipBottom = `inset(0 0 ${((1 - wipe) * (1080 - BASE_Y + FS * 0.72)).toFixed(1)}px 0)`;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], overflow: "hidden" } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.42, y: 0.12 }, fill: { x: 0.85, y: 0.9 }, vignette: 0.22 }),
      __hf4.h("img", { src: SHADOW_URL, style: {
        position: "absolute",
        left: 0,
        top: 26,
        width: 1920,
        height: 1080,
        opacity: 0.2 * rim * intro,
        filter: "blur(22px)",
        transform: wrapT,
        transformOrigin: ORIGIN,
        clipPath: clipBottom
      } }),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: wrapT,
          transformOrigin: ORIGIN,
          clipPath: clipBottom,
          WebkitMaskImage: MASK_URL,
          maskImage: MASK_URL,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskSize: "1920px 1080px",
          maskSize: "1920px 1080px"
        } },
        __hf4.h("div", { style: { position: "absolute", inset: 0, transform: innerT, transformOrigin: ORIGIN } }, dash)
      ),
      cover > 0 && __hf4.h("div", { style: { position: "absolute", inset: 0, opacity: cover } }, dash),
      __hf4.h(
        "div",
        { style: { position: "absolute", top: 214, width: "100%", textAlign: "center", opacity: eyebrow * out } },
        __hf4.h(
          "span",
          { style: { display: "inline-flex", alignItems: "center", gap: 14, verticalAlign: "middle" } },
          __hf4.h(ShotcraftMark, { size: 44, tone: "light" }),
          __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 30, fontWeight: 700, color: L.ink, letterSpacing: `${(0.03 + (1 - eyebrow) * 0.3).toFixed(3)}em` } }, BRAND.name)
        )
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          top: BASE_Y + 92,
          width: "100%",
          textAlign: "center",
          fontFamily: FONT.sans,
          fontSize: 40,
          fontWeight: 500,
          letterSpacing: "-0.015em",
          color: L.ink2,
          opacity: sub * out,
          transform: `translateY(${((1 - sub) * 16).toFixed(2)}px)`
        } },
        "From one prompt to ",
        __hf4.h("span", { style: { color: L.ink, fontWeight: 700 } }, "a finished launch film"),
        "."
      )
    );
  };

  window.HFScene = TextAsMask;
})();
