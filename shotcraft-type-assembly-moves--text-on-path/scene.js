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
  var velocity = (f, frame) => f(frame + 0.5) - f(frame - 0.5);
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
  var springAt = (frame, start, opts = {}) => spring({ frame: frame - start, fps: 30, config: { damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 170, mass: opts.mass ?? 1 } });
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
  var useLayoutEffect = __hf3.React.useLayoutEffect;
  var useRef = __hf3.React.useRef;
  var useState = __hf3.React.useState;
  var AbsoluteFill = __hf3.AbsoluteFill;
  var useCurrentFrame3 = __hf3.getFrame;
  var TEXT_ON_PATH_DURATION = 160;
  var L = LOOKS.midnight;
  var P0 = { x: 150, y: 930 };
  var P1 = { x: 860, y: 920 };
  var P2 = { x: 1300, y: 780 };
  var P3 = { x: 1700, y: 400 };
  var bez = (t) => {
    const u = 1 - t;
    return {
      x: u * u * u * P0.x + 3 * u * u * t * P1.x + 3 * u * t * t * P2.x + t * t * t * P3.x,
      y: u * u * u * P0.y + 3 * u * u * t * P1.y + 3 * u * t * t * P2.y + t * t * t * P3.y
    };
  };
  var tangent = (t) => {
    const u = 1 - t;
    const dx = 3 * u * u * (P1.x - P0.x) + 6 * u * t * (P2.x - P1.x) + 3 * t * t * (P3.x - P2.x);
    const dy = 3 * u * u * (P1.y - P0.y) + 6 * u * t * (P2.y - P1.y) + 3 * t * t * (P3.y - P2.y);
    return Math.atan2(dy, dx) * 180 / Math.PI;
  };
  var SAMPLES = 300;
  var ARC = (() => {
    const a = [0];
    let prev = bez(0);
    for (let k = 1; k <= SAMPLES; k++) {
      const p = bez(k / SAMPLES);
      a.push(a[k - 1] + Math.hypot(p.x - prev.x, p.y - prev.y));
      prev = p;
    }
    return a;
  })();
  var LEN = ARC[SAMPLES];
  var tAtS = (s) => {
    const v = Math.max(0, Math.min(LEN, s));
    let lo = 0;
    let hi = SAMPLES;
    while (hi - lo > 1) {
      const mid = lo + hi >> 1;
      if (ARC[mid] < v)
        lo = mid;
      else
        hi = mid;
    }
    const seg = ARC[hi] - ARC[lo] || 1;
    return (lo + (v - ARC[lo]) / seg) / SAMPLES;
  };
  var TEXT = "UP AND TO THE RIGHT";
  var N = TEXT.length;
  var FS = 92;
  var TRACK = "-0.01em";
  var CHAR_W = 60;
  var FINAL = { x: 150, y: 250 };
  var T0 = 4;
  var TRAVEL = 60;
  var HOLD = 8;
  var SETTLE = 18;
  var SETTLE_STAG = 1.1;
  var END_S = LEN * 0.94;
  var TRAVEL_EASE = bezier(0.42, 0, 0.12, 1);
  var LIFT_EASE = bezier(0.3, 1.22, 0.6, 1);
  var GRID = [400, 577, 753, 930];
  var TICKS = ["$60M", "$40M", "$20M", "$0"];
  var QUARTERS = [[0.42, "Q2 · $11M"], [0.66, "Q3 · $24M"], [0.85, "Q4 · $37M"]];
  var MONTHS = ["JAN", "MAR", "MAY", "JUL", "SEP", "NOV"];
  var TextOnPath = () => {
    const frame = useCurrentFrame3();
    const measRef = useRef(null);
    const [centers, setCenters] = useState(() => TEXT.split("").map((_, i) => i * CHAR_W + CHAR_W / 2));
    useLayoutEffect(() => {
      const el = measRef.current;
      if (!el)
        return;
      const kids = Array.from(el.children);
      const c = kids.map((k) => k.offsetLeft + k.offsetWidth / 2);
      if (el.offsetWidth > 0)
        setCenters(c);
    }, []);
    const lastC = centers[N - 1];
    const headAt = (f) => -24 + (END_S + 24) * ramp(f, T0, TRAVEL, TRAVEL_EASE);
    const headS = headAt(frame);
    const headV = Math.abs(velocity(headAt, frame));
    const tail = ramp(frame, T0 + TRAVEL - 4, 30, EASE.out);
    const evolveS = Math.min(LEN, Math.max(headS + FS * 0.45, 0) * (1 - tail) + LEN * tail);
    const tip = bez(tAtS(evolveS));
    const evolveFrac = evolveS / LEN;
    const pathD = `M ${P0.x} ${P0.y} C ${P1.x} ${P1.y}, ${P2.x} ${P2.y}, ${P3.x} ${P3.y}`;
    const areaD = `${pathD} L ${P3.x} ${GRID[3]} L ${P0.x} ${GRID[3]} Z`;
    const areaFull = ramp(frame, 70, 34, EASE.out);
    const push = 1 + 0.015 * ramp(frame, 100, 60, EASE.swift);
    const badge = springAt(frame, 98, { damping: 15, stiffness: 190 });
    const badgeIn = ramp(frame, 98, 8, EASE.out);
    const pulse = ramp(frame, T0 + TRAVEL + 2, 24, EASE.out);
    return __hf3.h(
      AbsoluteFill,
      { style: { overflow: "hidden" } },
      __hf3.h(Stage, { look: L, keyLight: { x: 0.78, y: 0.28 }, fill: { x: 0.12, y: 0.95 }, breathe: 0.6 }),
      __hf3.h("div", { ref: measRef, style: { position: "absolute", visibility: "hidden", whiteSpace: "pre", display: "flex", ...type(FS, 800, { caps: true }), letterSpacing: TRACK } }, TEXT.split("").map((ch, i) => __hf3.h("span", { key: i }, ch === " " ? " " : ch))),
      __hf3.h(
        AbsoluteFill,
        { style: { transform: `scale(${push.toFixed(5)})`, transformOrigin: "70% 40%" } },
        __hf3.h(
          "svg",
          { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } },
          __hf3.h(
            "defs",
            null,
            __hf3.h(
              "linearGradient",
              { id: "top-area", x1: "0", y1: 400, x2: "0", y2: 930, gradientUnits: "userSpaceOnUse" },
              __hf3.h("stop", { offset: "0", stopColor: L.accent, stopOpacity: 0.34 }),
              __hf3.h("stop", { offset: "0.6", stopColor: L.accent, stopOpacity: 0.08 }),
              __hf3.h("stop", { offset: "1", stopColor: L.accent, stopOpacity: 0 })
            ),
            __hf3.h(
              "linearGradient",
              { id: "top-line", x1: P0.x, y1: "0", x2: P3.x, y2: "0", gradientUnits: "userSpaceOnUse" },
              __hf3.h("stop", { offset: "0", stopColor: alpha(L.accent, 0.35) }),
              __hf3.h("stop", { offset: "0.55", stopColor: L.accent }),
              __hf3.h("stop", { offset: "1", stopColor: "#9fc0ff" })
            ),
            __hf3.h(
              "clipPath",
              { id: "top-reveal" },
              __hf3.h("rect", { x: 0, y: 0, width: tip.x, height: 1080 })
            ),
            __hf3.h(
              "filter",
              { id: "top-glow", x: "-10%", y: "-30%", width: "120%", height: "160%" },
              __hf3.h("feGaussianBlur", { stdDeviation: "10" })
            )
          ),
          GRID.map((y, k) => {
            const g = ramp(frame, k * 3, 18, EASE.out);
            return __hf3.h(
              "g",
              { key: y, opacity: 0.4 + 0.6 * g },
              __hf3.h("line", { x1: 150, x2: 150 + 1560 * g, y1: y, y2: y, stroke: k === 3 ? alpha(L.ink, 0.22) : L.line, strokeWidth: 1.5, strokeDasharray: k === 3 ? void 0 : "2 10" }),
              __hf3.h("text", { x: 1740, y: y + 8, fontFamily: FONT.mono, fontSize: 22, fill: L.ink3, opacity: g }, TICKS[k])
            );
          }),
          MONTHS.map((m, k) => __hf3.h("text", { key: m, x: 150 + k * 300, y: 980, fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.12em", fill: L.ink3, opacity: ramp(frame, 6 + k * 2, 16, EASE.out) }, m)),
          __hf3.h("path", { d: areaD, fill: "url(#top-area)", clipPath: "url(#top-reveal)", opacity: 0.55 + 0.45 * areaFull }),
          __hf3.h("path", { d: pathD, fill: "none", stroke: L.accent, strokeWidth: 14, strokeLinecap: "round", opacity: 0.55, filter: "url(#top-glow)", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - evolveFrac }),
          __hf3.h("path", { d: pathD, fill: "none", stroke: "url(#top-line)", strokeWidth: 5, strokeLinecap: "round", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - evolveFrac }),
          QUARTERS.map(([tq, lab], k) => {
            const q = bez(tq);
            const on = ramp(frame, 100 + k * 4, 12, EASE.overshoot);
            if (evolveFrac < tq || on <= 0)
              return null;
            return __hf3.h(
              "g",
              { key: lab, opacity: Math.min(1, on) },
              __hf3.h("line", { x1: q.x, x2: q.x, y1: q.y + 14, y2: GRID[3], stroke: alpha(L.accent, 0.25), strokeWidth: 1.5, strokeDasharray: "2 6" }),
              __hf3.h("circle", { cx: q.x, cy: q.y, r: 7 * on, fill: L.bg[1], stroke: L.accent, strokeWidth: 3 }),
              __hf3.h("text", { x: q.x + 16, y: q.y + 34, fontFamily: FONT.mono, fontSize: 22, fill: L.ink2 }, lab)
            );
          }),
          evolveFrac > 2e-3 && __hf3.h(
            "g",
            null,
            pulse > 0 && pulse < 1 && __hf3.h("circle", { cx: tip.x, cy: tip.y, r: 12 + 60 * pulse, fill: "none", stroke: L.accent2, strokeWidth: 2, opacity: 1 - pulse }),
            __hf3.h("circle", { cx: tip.x, cy: tip.y, r: 22, fill: L.accent2, opacity: 0.18 }),
            __hf3.h("circle", { cx: tip.x, cy: tip.y, r: 9, fill: L.ink, stroke: L.accent2, strokeWidth: 4 })
          )
        ),
        __hf3.h(
          "div",
          { style: {
            position: "absolute",
            left: P3.x - 56,
            top: P3.y - 168,
            transform: `translateX(-100%) translateY(${((1 - badge) * 30).toFixed(2)}px) scale(${(0.9 + 0.1 * badge).toFixed(4)})`,
            transformOrigin: "100% 100%",
            opacity: badgeIn,
            textAlign: "right"
          } },
          __hf3.h("div", { style: { ...type(84, 760), color: L.ink, textShadow: glow(L.accent, 0.35) } }, "$48.6M"),
          __hf3.h(
            "div",
            { style: { display: "flex", justifyContent: "flex-end", gap: 18, marginTop: 10, alignItems: "baseline" } },
            __hf3.h("span", { style: { ...type(32, 500), color: L.ink2 } }, "ARR"),
            __hf3.h("span", { style: { ...type(32, 700), color: L.accent2 } }, "▲ 312%")
          )
        ),
        __hf3.h(
          "div",
          { style: { position: "absolute", left: FINAL.x + 4, top: FINAL.y - 112, ...type(26, 700, { caps: true, mono: true }), letterSpacing: "0.18em", color: L.accent } },
          __hf3.h(TextReveal, { text: "FY2026 · Annual report", start: 96, by: "word", variant: "rise", each: 14, gap: 3 })
        ),
        __hf3.h(
          "div",
          { style: { position: "absolute", left: FINAL.x + 4, top: FINAL.y + 70, ...type(40, 450), color: L.ink2 } },
          __hf3.h(TextReveal, { text: "Every quarter beat the last one.", start: 92, by: "word", variant: "blur", each: 16, gap: 2.5 })
        ),
        TEXT.split("").map((ch, i) => {
          if (ch === " ")
            return null;
          const s = headS - (lastC - centers[i]);
          const onPath = bez(tAtS(s));
          const pre = Math.min(0, s);
          const ang0 = tangent(0) * (Math.PI / 180);
          const px = onPath.x + Math.cos(ang0) * pre;
          const py = onPath.y + Math.sin(ang0) * pre;
          const angOnCurve = tangent(tAtS(s));
          const st = T0 + TRAVEL + HOLD + i * SETTLE_STAG;
          const sx = ramp(frame, st, SETTLE, EASE.swift);
          const sy = ramp(frame, st, SETTLE, LIFT_EASE);
          const sr = ramp(frame, st + 2, SETTLE, EASE.out);
          const x = mix(px, FINAL.x + centers[i], sx);
          const y = mix(py, FINAL.y, sy);
          const ang = angOnCurve * (1 - sr);
          const lift = -0.4 * FS * (1 - Math.min(1, sy));
          const op = ramp(s, -FS * 0.9, FS * 0.9, EASE.linear);
          const moving = frame < st ? Math.min(6, headV * 0.12) : 0;
          return __hf3.h("div", { key: i, style: {
            position: "absolute",
            left: x,
            top: y,
            opacity: op,
            transform: `translate(-50%, -50%) rotate(${ang.toFixed(3)}deg) translateY(${lift.toFixed(2)}px)`,
            ...type(FS, 800, { caps: true }),
            letterSpacing: TRACK,
            lineHeight: 1,
            color: L.ink,
            whiteSpace: "pre",
            textShadow: `${(-moving * 1.4).toFixed(1)}px 0 ${(moving * 2).toFixed(1)}px ${alpha(L.accent, 0.5)}, 0 0 24px ${alpha(L.accent, 0.25)}`
          } }, ch);
        })
      )
    );
  };

  window.HFScene = TextOnPath;
})();
