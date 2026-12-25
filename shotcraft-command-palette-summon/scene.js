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
  var useCurrentFrame3 = __hf3.getFrame;
  var COMMAND_PALETTE_SUMMON_DURATION = 160;
  var L = LOOKS.graphite;
  var GOLD = L.accent2;
  var T = { keys: 6, press: 16, dim: 16, panel: 18, rows: 28, k1: 58, k2: 70, k3: 80, hl: 92, enter: 108, total: COMMAND_PALETTE_SUMMON_DURATION };
  var QUERY = "dep";
  var KEY_AT = [T.k1, T.k2, T.k3];
  var ITEMS = [
    { title: "Deploy to production", icon: "rocket", keys: ["⌘", "D"], keep: 3 },
    { title: "Deploy preview branch", icon: "branch", keys: ["⌘", "P"], keep: 3 },
    { title: "Open deployments", icon: "list", keys: ["G", "D"], keep: 3 },
    { title: "Invite a teammate", icon: "user", keys: ["⌘", "I"], keep: 0 },
    { title: "Toggle dark mode", icon: "moon", keys: ["⌘", "M"], keep: 2 },
    { title: "Create new issue", icon: "plus", keys: ["C"], keep: 0 }
  ];
  var ICONS = {
    rocket: "M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9-.8-.8-2.1-.8-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2zM9 12H4s.5-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.5 4-2c1.1-1.6 0-5 0-5",
    branch: "M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9",
    list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    user: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6",
    moon: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z",
    plus: "M12 5v14M5 12h14"
  };
  var Icon = ({ name, color, size = 34 }) => __hf3.h(
    "svg",
    { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" },
    __hf3.h("path", { d: ICONS[name] })
  );
  var Key = ({ label, size = 26, pressed = 0, style }) => __hf3.h("span", { style: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: size * 1.5,
    height: size * 1.5,
    padding: `0 ${size * 0.35}px`,
    borderRadius: size * 0.32,
    background: L.surface2,
    border: `1px solid ${alpha("#ffffff", 0.12)}`,
    color: L.ink2,
    ...type(size, 550),
    boxShadow: `0 ${(size * 0.18 * (1 - pressed)).toFixed(1)}px 0 ${alpha("#000000", 0.6)}, inset 0 1px 0 rgba(255,255,255,0.08)`,
    transform: `translateY(${(size * 0.14 * pressed).toFixed(1)}px)`,
    ...style
  } }, label);
  var Workspace = () => __hf3.h(
    "div",
    { style: { position: "absolute", inset: 0, display: "flex" } },
    __hf3.h(
      "div",
      { style: { width: 340, padding: "64px 40px", borderRight: `1px solid ${L.line}`, background: alpha("#ffffff", 0.015) } },
      __hf3.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 16, marginBottom: 56 } },
        __hf3.h("div", { style: { width: 44, height: 44, borderRadius: 12, background: L.ink } }),
        __hf3.h("span", { style: { ...type(34, 650), color: L.ink } }, "Northwind")
      ),
      ["Overview", "Deployments", "Issues", "Analytics", "Settings"].map((t, i) => __hf3.h("div", { key: t, style: { ...type(30, i === 0 ? 600 : 450), color: i === 0 ? L.ink : L.ink3, padding: "16px 18px", borderRadius: 12, background: i === 0 ? alpha("#ffffff", 0.06) : void 0, marginBottom: 6 } }, t))
    ),
    __hf3.h(
      "div",
      { style: { flex: 1, padding: "84px 96px" } },
      __hf3.h("div", { style: { ...type(26, 600, { caps: true }), color: L.ink3, marginBottom: 16 } }, "Overview"),
      __hf3.h("div", { style: { ...type(84, 700), color: L.ink, marginBottom: 64 } }, "Launch week"),
      __hf3.h("div", { style: { display: "flex", gap: 32 } }, [["Deploys", "128"], ["Uptime", "99.98%"], ["Open issues", "7"]].map(([k, v]) => __hf3.h(
        "div",
        { key: k, style: { flex: 1, padding: "36px 40px", borderRadius: 24, background: L.surface, border: `1px solid ${L.line}` } },
        __hf3.h("div", { style: { ...type(30, 500), color: L.ink3, marginBottom: 18 } }, k),
        __hf3.h("div", { style: { ...type(72, 700), color: L.ink } }, v)
      )))
    )
  );
  var ROW_H = 92;
  var CommandPaletteSummon = () => {
    const frame = useCurrentFrame3();
    const typed = KEY_AT.filter((k) => frame >= k).length;
    const dim = ramp(frame, T.dim, 14, EASE.smooth);
    const bgScale = mix(1, 0.95, dim) * mix(1, 1.01, ramp(frame, 0, 20, EASE.smooth));
    const keysIn = ramp(frame, T.keys, 10, EASE.snappy);
    const keysPress = frame >= T.press && frame < T.press + 5 ? 1 : 0;
    const keysOut = ramp(frame, T.panel + 8, 10, EASE.exit);
    const sp = springAt(frame, T.panel, { damping: 15, stiffness: 190 });
    const panelOn = frame >= T.panel;
    const hl = ramp(frame, T.hl, 10, EASE.snappy);
    const enterPress = frame >= T.enter && frame < T.enter + 5 ? 1 : 0;
    const enterFlash = frame >= T.enter ? 1 - ramp(frame, T.enter, 14, EASE.out) : 0;
    const caretOn = frame < T.k3 + 4 || Math.floor(frame / 8) % 2 === 0;
    let y = 0;
    return __hf3.h(
      "div",
      { style: { width: 1920, height: 1080, position: "relative", overflow: "hidden", background: L.bg[1] } },
      __hf3.h(Stage, { look: L, keyLight: { x: 0.55, y: 0 }, fill: { x: 0.1, y: 0.95 } }),
      __hf3.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `scale(${bgScale.toFixed(4)})`,
          transformOrigin: "960px 540px",
          filter: dim > 0.01 ? `blur(${(dim * 12).toFixed(2)}px) brightness(${mix(1, 0.45, dim).toFixed(3)})` : void 0
        } },
        __hf3.h(Workspace, null)
      ),
      keysOut < 1 && __hf3.h(
        "div",
        { style: {
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 120,
          display: "flex",
          justifyContent: "center",
          gap: 22,
          opacity: keysIn * (1 - keysOut),
          transform: `translateY(${mix(40, 0, keysIn).toFixed(2)}px) scale(${mix(1, 0.9, keysOut).toFixed(3)})`
        } },
        __hf3.h(Key, { label: "⌘", size: 64, pressed: keysPress }),
        __hf3.h(Key, { label: "K", size: 64, pressed: keysPress })
      ),
      panelOn && __hf3.h(
        "div",
        { style: {
          position: "absolute",
          left: 460,
          top: 250,
          width: 1e3,
          borderRadius: 30,
          overflow: "hidden",
          background: alpha("#1b1c20", 0.92),
          border: `1px solid ${alpha("#ffffff", 0.12)}`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), 0 60px 140px -20px rgba(0,0,0,0.85), 0 0 0 1px rgba(0,0,0,0.5)`,
          opacity: Math.min(1, sp * 2),
          transform: `translateY(${mix(-50, 0, sp).toFixed(2)}px) scale(${mix(0.96, 1, sp).toFixed(4)})`
        } },
        __hf3.h(
          "div",
          { style: { height: 116, display: "flex", alignItems: "center", gap: 22, padding: "0 40px", borderBottom: `1px solid ${L.line}` } },
          __hf3.h(
            "svg",
            { width: 40, height: 40, viewBox: "0 0 24 24", fill: "none", stroke: L.ink2, strokeWidth: 2, strokeLinecap: "round" },
            __hf3.h("circle", { cx: "11", cy: "11", r: "7" }),
            __hf3.h("path", { d: "m20 20-3.5-3.5" })
          ),
          __hf3.h("span", { style: { ...type(48, 500), color: L.ink, whiteSpace: "pre" } }, QUERY.slice(0, typed)),
          __hf3.h("span", { style: { width: 4, height: 54, marginLeft: -16, borderRadius: 2, background: L.ink, opacity: caretOn ? 1 : 0 } }),
          typed === 0 && __hf3.h("span", { style: { ...type(44, 400), color: L.ink3, marginLeft: -16 } }, "Search or run a command…"),
          __hf3.h(Key, { label: "esc", size: 24, style: { marginLeft: "auto" } })
        ),
        __hf3.h(
          "div",
          { style: { position: "relative", padding: "14px 18px 18px" } },
          __hf3.h("div", { style: {
            position: "absolute",
            left: 18,
            right: 18,
            top: 14,
            height: ROW_H,
            borderRadius: 18,
            background: alpha("#ffffff", 0.07 + 0.08 * enterFlash),
            boxShadow: `inset 4px 0 0 ${GOLD}`,
            opacity: hl,
            transform: `translateY(${mix(ROW_H * 2, 0, hl).toFixed(2)}px)`
          } }),
          ITEMS.map((it, i) => {
            const inP = ramp(frame, T.rows + stagger(i, ITEMS.length, 16, EASE.out), 12, EASE.snappy);
            const outAt = it.keep < 3 ? KEY_AT[it.keep] : Infinity;
            const outP = ramp(frame, outAt + 1, 10, EASE.smooth);
            const h = ROW_H * (1 - outP);
            const top = y;
            y += h;
            if (outP >= 1)
              return null;
            const active = i === 0 && hl > 0.5;
            const q = QUERY.slice(0, typed);
            const at = q ? it.title.toLowerCase().indexOf(q) : -1;
            const hit = at >= 0 ? [it.title.slice(0, at), it.title.slice(at, at + q.length), it.title.slice(at + q.length)] : [it.title, "", ""];
            return __hf3.h(
              "div",
              { key: it.title, style: { position: "absolute", left: 18, right: 18, top: 14 + top, height: h, overflow: "hidden" } },
              __hf3.h(
                "div",
                { style: {
                  height: ROW_H,
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  padding: "0 28px",
                  opacity: inP * (1 - outP),
                  transform: `translateY(${mix(18, 0, inP).toFixed(2)}px)`
                } },
                __hf3.h(Icon, { name: it.icon, color: active ? L.ink : L.ink2 }),
                __hf3.h(
                  "span",
                  { style: { ...type(36, active ? 600 : 500), color: active ? L.ink : L.ink2, flex: 1 } },
                  hit[0],
                  __hf3.h("span", { style: { color: GOLD } }, hit[1]),
                  hit[2]
                ),
                active ? __hf3.h(Key, { label: "↵", size: 26, pressed: enterPress, style: { color: L.ink, borderColor: alpha(GOLD, 0.6) } }) : it.keys.map((k) => __hf3.h(Key, { key: k, label: k, size: 22 }))
              )
            );
          }),
          __hf3.h("div", { style: { height: Math.max(ROW_H * 3, y) } })
        )
      )
    );
  };

  window.HFScene = CommandPaletteSummon;
})();
