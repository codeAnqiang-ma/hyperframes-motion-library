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
  var clamp012 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var stagger = (i, n, span, ease = EASE.linear) => n <= 1 ? 0 : ease(i / (n - 1)) * span;
  var glow = (color, strength = 0.6) => `0 0 ${(6 * strength).toFixed(1)}px ${alpha(color, 0.55 * strength)}, 0 0 ${(24 * strength).toFixed(1)}px ${alpha(color, 0.45 * strength)}, 0 0 ${(70 * strength).toFixed(1)}px ${alpha(color, 0.3 * strength)}`;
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
  var GridFloor = ({ look, horizon = 0.62, cell = 1, scroll = 0, opacity = 0.5, color }) => {
    const W = 1920, H = 1080, hy = horizon * H, cam = (H - hy) * 1.1, focal = 1;
    const c = color ?? (look.dark ? look.accent : look.ink);
    const rows = [];
    const off = (scroll % 1 + 1) % 1;
    for (let i = 0; i < 40; i++) {
      const z = (0.9 + i - off) * cell;
      if (z > 0.2)
        rows.push(hy + cam * focal / z);
    }
    const cols = Array.from({ length: 41 }, (_, i) => (i - 20) * cell);
    const id = React2.useId().replace(/[^a-zA-Z0-9]/g, "");
    return __hf2.h(
      "svg",
      { width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: { position: "absolute", inset: 0, opacity, pointerEvents: "none" } },
      __hf2.h(
        "defs",
        null,
        __hf2.h(
          "linearGradient",
          { id: `gf${id}`, x1: "0", y1: hy, x2: "0", y2: H, gradientUnits: "userSpaceOnUse" },
          __hf2.h("stop", { offset: "0", stopColor: c, stopOpacity: 0 }),
          __hf2.h("stop", { offset: "0.35", stopColor: c, stopOpacity: look.dark ? 0.45 : 0.22 }),
          __hf2.h("stop", { offset: "1", stopColor: c, stopOpacity: look.dark ? 0.8 : 0.35 })
        )
      ),
      __hf2.h(
        "g",
        { stroke: `url(#gf${id})`, strokeWidth: 1.5, fill: "none" },
        rows.filter((y) => y <= H + 2).map((y, i) => __hf2.h("line", { key: `r${i}`, x1: 0, y1: y, x2: W, y2: y })),
        cols.map((xw, i) => {
          const zNear = 0.25;
          return __hf2.h("line", { key: `c${i}`, x1: W / 2 + xw * W * 0.18 / zNear, y1: hy + cam / zNear, x2: W / 2, y2: hy });
        })
      )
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
  var TextReveal = ({ text, start = 0, by = "char", variant = "rise", each = 18, gap, ease = EASE.snappy, style, unitStyle, out }) => {
    const frame = useCurrentFrame2();
    const units = by === "line" ? text.split("\n") : by === "word" ? text.split(/(\s+)/) : Array.from(text);
    const g = gap ?? (by === "char" ? 1.6 : by === "word" ? 4 : 7);
    let k = 0;
    const outT = out ? clamp012((frame - out.start) / (out.dur ?? 12)) : 0;
    const outE = EASE.exit(outT);
    return __hf2.h("span", { style: { display: by === "line" ? "block" : "inline", whiteSpace: "pre", ...style } }, units.map((u, i) => {
      if (by !== "line" && /^\s+$/.test(u))
        return __hf2.h("span", { key: i }, u);
      const idx = k++;
      const p = ease(clamp012((frame - start - idx * g) / each));
      const inner = { display: "inline-block", willChange: "transform" };
      if (variant === "rise") {
        inner.transform = `translateY(calc(${((1 - p) * 105 - outE * 105).toFixed(2)}% + ${((1 - p) * 0.3 - outE * 0.3).toFixed(3)}em))`;
      } else if (variant === "blur") {
        inner.opacity = p * (1 - outE);
        inner.filter = `blur(${((1 - p) * 14 + outE * 10).toFixed(2)}px)`;
        inner.transform = `translateY(${((1 - p) * 0.25 - outE * 0.15).toFixed(3)}em)`;
      } else if (variant === "drop") {
        const s = clamp012((frame - start - idx * g) / each);
        inner.opacity = clamp012(s * 3) * (1 - outE);
        inner.transform = `translateY(${((1 - EASE.overshoot(s)) * -0.6).toFixed(3)}em)`;
      } else if (variant === "scale") {
        inner.opacity = clamp012(p * 2) * (1 - outE);
        inner.transform = `scale(${(1 + (1 - p) * 0.6 + outE * 0.2).toFixed(3)})`;
        inner.filter = p < 1 ? `blur(${((1 - p) * 8).toFixed(2)}px)` : void 0;
      } else {
        inner.opacity = p * (1 - outE);
        inner.marginRight = `${((1 - p) * 0.5).toFixed(3)}em`;
      }
      const clip = variant === "rise";
      const body = __hf2.h("span", { style: { ...inner, ...unitStyle ? unitStyle(idx) : null } }, u);
      return clip ? __hf2.h("span", { key: i, style: { display: by === "line" ? "block" : "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0.06em 0.02em 0.22em", margin: "-0.06em -0.02em -0.22em" } }, body) : __hf2.h(React2.Fragment, { key: i }, body);
    }));
  };

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var useCurrentFrame3 = __hf3.getFrame;
  var TERMINAL_TYPEWRITER_DURATION = 150;
  var L = LOOKS.midnight;
  var PROMPT = "❯ ";
  var CMD = "npx ship deploy --prod";
  var KEY_TIMES = (() => {
    const out = [];
    let f = 10;
    for (let i = 0; i < CMD.length; i++) {
      const ch = CMD[i];
      if (ch === " ")
        f += 3;
      if (CMD.slice(i, i + 2) === "--")
        f += 4;
      out.push(f);
      f += 2;
    }
    return out;
  })();
  var TYPE_END = KEY_TIMES[KEY_TIMES.length - 1];
  var T = { enter: 66, anticipEnd: 72, cut: 82, total: TERMINAL_TYPEWRITER_DURATION };
  var TW = 1320;
  var TH = 430;
  var TL = (1920 - TW) / 2;
  var TT = (1080 - TH) / 2 - 10;
  var BAR = 64;
  var PAD = 52;
  var MONO = 56;
  var FOCUS = { x: TL + PAD + 13 * MONO * 0.6, y: TT + BAR + PAD + 132 + MONO * 0.75 };
  var Terminal = ({ frame }) => {
    const chars = KEY_TIMES.filter((t) => frame >= t).length;
    const typing = frame >= KEY_TIMES[0] && frame < TYPE_END + 4;
    const cursorOn = typing || frame < KEY_TIMES[0] ? true : Math.floor((frame - TYPE_END) / 7) % 2 === 0;
    const flash = frame >= T.enter ? 1 - ramp(frame, T.enter, 8, EASE.out) : 0;
    return __hf3.h(
      "div",
      { style: {
        position: "absolute",
        left: TL,
        top: TT,
        width: TW,
        height: TH,
        borderRadius: 22,
        overflow: "hidden",
        background: `linear-gradient(180deg, ${alpha("#16203a", 0.94)} 0%, ${alpha("#0d1324", 0.96)} 100%)`,
        border: `1px solid ${L.line}`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 40px 120px -20px ${alpha("#000000", 0.7)}, 0 0 0 1px rgba(0,0,0,0.4), 0 0 140px -30px ${alpha(L.accent, 0.35)}`
      } },
      __hf3.h(
        "div",
        { style: { height: BAR, display: "flex", alignItems: "center", padding: "0 26px", borderBottom: `1px solid ${L.line}`, background: alpha("#ffffff", 0.025) } },
        ["#ff5f57", "#febc2e", "#28c840"].map((c) => __hf3.h("div", { key: c, style: { width: 16, height: 16, borderRadius: 8, background: c, marginRight: 12, opacity: 0.85 } })),
        __hf3.h("div", { style: { flex: 1, textAlign: "center", ...type(24, 500, { mono: true }), color: L.ink3, marginRight: 84 } }, "acme-app — zsh")
      ),
      __hf3.h(
        "div",
        { style: { padding: PAD, fontFamily: FONT.mono } },
        __hf3.h(
          "div",
          { style: { ...type(32, 400, { mono: true }), color: L.ink3, lineHeight: "52px" } },
          __hf3.h("span", { style: { color: L.accent2 } }, "✓"),
          " 128 tests passed ",
          __hf3.h("span", { style: { color: L.ink3 } }, "· 4.2s")
        ),
        __hf3.h(
          "div",
          { style: { ...type(32, 400, { mono: true }), color: L.ink3, lineHeight: "52px", marginBottom: 28 } },
          __hf3.h("span", { style: { color: L.accent2 } }, "✓"),
          " build ready ",
          __hf3.h("span", { style: { color: L.ink3 } }, "· 2.1 MB")
        ),
        __hf3.h(
          "div",
          { style: {
            position: "relative",
            display: "flex",
            alignItems: "center",
            whiteSpace: "pre",
            height: MONO * 1.5,
            margin: "0 -18px",
            padding: "0 18px",
            borderRadius: 12,
            background: alpha(L.accent, 0.22 * flash)
          } },
          __hf3.h("span", { style: { ...type(MONO, 600, { mono: true }), color: L.accent2 } }, PROMPT),
          __hf3.h("span", { style: { ...type(MONO, 500, { mono: true }), color: L.ink } }, CMD.slice(0, chars)),
          __hf3.h("span", { style: {
            display: "inline-block",
            width: MONO * 0.58,
            height: MONO * 1.08,
            marginLeft: 3,
            borderRadius: 3,
            background: L.accent,
            boxShadow: glow(L.accent, 0.5),
            opacity: cursorOn ? 1 : 0
          } })
        )
      )
    );
  };
  var REGIONS = [
    { code: "IAD", ms: "18 ms" },
    { code: "FRA", ms: "24 ms" },
    { code: "HKG", ms: "31 ms" }
  ];
  var Result = ({ frame }) => {
    const f = frame - T.cut;
    const ring = ramp(f, 0, 16, EASE.snappy);
    const tick = ramp(f, 8, 12, EASE.snappy);
    const C = 2 * Math.PI * 70;
    return __hf3.h(
      "div",
      { style: { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" } },
      __hf3.h(
        "svg",
        { width: 180, height: 180, viewBox: "0 0 180 180", style: { marginBottom: 46, filter: `drop-shadow(0 0 30px ${alpha(L.accent2, 0.45 * ring)})` } },
        __hf3.h("circle", { cx: 90, cy: 90, r: 70, fill: alpha(L.accent2, 0.1 * ring), stroke: alpha(L.accent2, 0.2), strokeWidth: 6 }),
        __hf3.h("circle", { cx: 90, cy: 90, r: 70, fill: "none", stroke: L.accent2, strokeWidth: 6, strokeLinecap: "round", strokeDasharray: C, strokeDashoffset: C * (1 - ring), transform: "rotate(-90 90 90)" }),
        __hf3.h("path", { d: "M58 92 L80 113 L124 68", fill: "none", stroke: L.accent2, strokeWidth: 10, strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: 100, strokeDashoffset: 100 * (1 - tick) })
      ),
      __hf3.h(
        "div",
        { style: { ...type(132, 700), color: L.ink, filter: `drop-shadow(0 0 40px ${alpha(L.accent, 0.35)})` } },
        __hf3.h(TextReveal, { text: "Live in production", by: "word", variant: "rise", start: T.cut + 6, each: 16, gap: 4 })
      ),
      __hf3.h(
        "div",
        { style: { ...type(40, 500, { mono: true }), color: L.ink2, marginTop: 30 } },
        __hf3.h(TextReveal, { text: "acme.app  ·  deployed in 38s", by: "word", variant: "blur", start: T.cut + 18, each: 14, gap: 2 })
      ),
      __hf3.h("div", { style: { display: "flex", gap: 22, marginTop: 56 } }, REGIONS.map((r, i) => {
        const p = ramp(frame, T.cut + 26 + stagger(i, REGIONS.length, 10, EASE.out), 16, EASE.overshoot);
        return __hf3.h(
          "div",
          { key: r.code, style: {
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "16px 26px",
            borderRadius: 999,
            background: alpha(L.surface2, 0.9),
            border: `1px solid ${L.line}`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), 0 18px 40px -16px ${alpha("#000000", 0.8)}`,
            opacity: Math.min(1, p * 1.6),
            transform: `translateY(${mix(28, 0, p).toFixed(2)}px)`
          } },
          __hf3.h("div", { style: { width: 12, height: 12, borderRadius: 6, background: L.accent2, boxShadow: glow(L.accent2, 0.6) } }),
          __hf3.h("span", { style: { ...type(34, 650, { mono: true }), color: L.ink } }, r.code),
          __hf3.h("span", { style: { ...type(32, 400, { mono: true }), color: L.ink3 } }, r.ms)
        );
      }))
    );
  };
  var TerminalTypewriter = () => {
    const frame = useCurrentFrame3();
    const cut = frame >= T.cut;
    const intro = ramp(frame, 0, 12, EASE.out);
    const anticip = ramp(frame, T.enter + 2, T.anticipEnd - T.enter - 2, EASE.smooth);
    const push = ramp(frame, T.anticipEnd, T.cut - T.anticipEnd, EASE.exit);
    const scale = mix(0.96, 1, intro) * mix(1, 0.97, anticip) * mix(1, 5.4, push);
    const blur = push > 0.35 ? (push - 0.35) * 22 : 0;
    const settle = ramp(frame, T.cut, 16, EASE.snappy);
    const drift = ramp(frame, T.cut + 30, T.total - T.cut - 30, EASE.smooth);
    const resultScale = mix(1.06, 1, settle) * mix(1, 1.015, drift);
    const scroll = push * 3 + (cut ? 3 + ramp(frame, T.cut, 40, EASE.out) * 1.2 : 0);
    return __hf3.h(
      "div",
      { style: { width: 1920, height: 1080, position: "relative", overflow: "hidden", background: L.bg[2] } },
      __hf3.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: cut ? 0.3 : 0.05 }, fill: { x: 0.82, y: 0.92 }, horizon: 0.74, breathe: 1 },
        __hf3.h(GridFloor, { look: L, horizon: 0.74, scroll, opacity: cut ? 0.32 : 0.22 }),
        __hf3.h(Dust, { look: L, count: 28, seed: 3, drift: 0.2, opacity: 0.45 })
      ),
      !cut ? __hf3.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `scale(${scale.toFixed(4)})`,
          transformOrigin: `${FOCUS.x}px ${FOCUS.y}px`,
          opacity: mix(0.5, 1, intro),
          filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : void 0
        } },
        __hf3.h(Terminal, { frame })
      ) : __hf3.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${resultScale.toFixed(4)})`, transformOrigin: "960px 560px" } },
        __hf3.h(Result, { frame })
      )
    );
  };

  window.HFScene = TerminalTypewriter;
})();
