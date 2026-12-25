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
  var clamp012 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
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
  var SCORE_SLAM_DURATION = 135;
  var L = LOOKS.graphite;
  var GOLD = L.accent2;
  var IMPACT = 15;
  var SLAM0 = 9;
  var CW = 1240;
  var CH = 400;
  var CX = 960;
  var CY = 500;
  var EASE_IN_QUAD = bezier(0.55, 0.085, 0.68, 0.53);
  var rnd = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var SHARDS = Array.from({ length: 14 }, (_, i) => {
    const ang = i / 14 * Math.PI * 2 + (rnd(i + 3) - 0.5) * 0.5;
    return {
      ang,
      dist: 280 + rnd(i + 11) * 300,
      size: 22 + rnd(i + 23) * 26,
      spin: (rnd(i + 31) - 0.5) * 620,
      gold: i % 3 === 0,
      poly: [0, 1, 2, 3].map((k) => `${(50 + Math.cos(k * 1.7 + i) * (30 + rnd(i * 4 + k) * 20)).toFixed(0)}% ${(50 + Math.sin(k * 1.7 + i) * (30 + rnd(i * 5 + k) * 20)).toFixed(0)}%`).join(", ")
    };
  });
  var SPARKS = Array.from({ length: 16 }, (_, i) => ({
    ang: i / 16 * Math.PI * 2 + (rnd(i + 61) - 0.5) * 0.4,
    dist: 360 + rnd(i + 71) * 320,
    len: 40 + rnd(i + 81) * 50
  }));
  var LIGHTS = [250, 600, 1320, 1670];
  var Crest = ({ code, filled }) => __hf4.h("div", { style: {
    width: 108,
    height: 108,
    borderRadius: 54,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: filled ? "linear-gradient(180deg, #f6f5f1, #cfcdc6)" : "transparent",
    border: filled ? "none" : `3px solid ${alpha(L.ink, 0.55)}`,
    boxShadow: filled ? `0 8px 20px -8px #000, inset 0 -3px 0 ${alpha("#000", 0.12)}` : "none",
    font: `850 30px ${FONT.sans}`,
    letterSpacing: "0.02em",
    color: filled ? "#141416" : L.ink
  } }, code);
  var ScoreSlam = () => {
    const frame = useCurrentFrame3();
    const hover = ramp(frame, 0, SLAM0, EASE.smooth);
    const drop = ramp(frame, SLAM0, IMPACT - SLAM0, EASE_IN_QUAD);
    const preScale = mix(2.75, 2.6, hover);
    const settle = springAt(frame, IMPACT, { damping: 14, stiffness: 260 });
    const scale = frame < IMPACT ? mix(preScale, 0.965, drop) : mix(0.965, 1, settle);
    const rot = mix(5, 0, drop);
    const dy = frame < IMPACT ? mix(-40 - 30 * hover, 0, drop) : 0;
    const cardOp = ramp(frame, 0, 6, EASE.out) * mix(0.6, 1, drop);
    const height01 = Math.min(1, Math.max(0, (scale - 1) / 1.75));
    const dof = height01 * 10;
    const cardShadow = `0 ${(2 + height01 * 14).toFixed(1)}px ${(6 + height01 * 24).toFixed(1)}px ${alpha("#000", 0.5 - height01 * 0.25)}, 0 ${(40 + height01 * 80).toFixed(1)}px ${(90 + height01 * 120).toFixed(1)}px -20px ${alpha("#000", 0.85 - height01 * 0.3)}, inset 0 1px 0 ${alpha("#ffffff", 0.14)}, inset 0 0 0 1px ${alpha("#ffffff", 0.09)}`;
    let shakeX = 0;
    let shakeY = 0;
    if (frame >= IMPACT && frame < IMPACT + 5) {
      const t = frame - IMPACT;
      const amp = 18 * Math.exp(-t * 0.85);
      shakeX = amp * 0.4 * (rnd(frame * 7 + 1) * 2 - 1);
      shakeY = amp * (t === 0 ? 1 : rnd(frame * 13 + 2) * 2 - 1);
    }
    const flash = frame >= IMPACT && frame < IMPACT + 3 ? [0.22, 0.12, 0.04][frame - IMPACT] : 0;
    const ringT = ramp(frame, IMPACT, 16, EASE.snappy);
    const ringLin = ramp(frame, IMPACT, 16, EASE.linear);
    const ringOn = frame >= IMPACT && frame < IMPACT + 16;
    const ringD = mix(120, 1500, ringT);
    const ringOp = ringLin < 0.6 ? mix(1, 0.65, ringLin / 0.6) : mix(0.65, 0, (ringLin - 0.6) / 0.4);
    const ringW = mix(9, 1.5, ringT);
    const shT = ramp(frame, IMPACT, 20, EASE.out);
    const shLin = ramp(frame, IMPACT, 20, EASE.linear);
    const shOn = frame >= IMPACT && frame < IMPACT + 20;
    const spT = ramp(frame, IMPACT, 10, bezier(0.1, 0.9, 0.2, 1));
    const spLin = ramp(frame, IMPACT, 10, EASE.linear);
    const spOn = frame >= IMPACT && frame < IMPACT + 10;
    const digitPop = (start) => frame < start ? 0 : springAt(frame, start, { damping: 13, stiffness: 300 });
    const d1 = digitPop(IMPACT + 3);
    const d2 = digitPop(IMPACT + 6);
    const tag = ramp(frame, IMPACT + 9, 12, EASE.snappy);
    const underline = ramp(frame, IMPACT + 13, 14, EASE.snappy);
    const push = 1 + 0.02 * ramp(frame, IMPACT, 120, EASE.swift);
    const breathe = 0.92 + 0.08 * Math.sin(frame / 22);
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden" } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: -0.05 }, fill: null, intensity: 0.8, horizon: 0.8 },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, right: 0, top: 640, height: 440, filter: "blur(3px)" } },
          __hf4.h(Dust, { look: L, count: 60, seed: 7, drift: 0.08, opacity: 0.55, color: "#f2d9a8" })
        )
      ),
      LIGHTS.map((x, i) => {
        const t0 = i * 2;
        const on = frame < t0 ? 0 : frame < t0 + 1 ? 1 : frame < t0 + 2 ? 0.35 : 1;
        const o = on * breathe;
        return __hf4.h(
          React4.Fragment,
          { key: i },
          __hf4.h("div", { style: {
            position: "absolute",
            left: x - 380,
            top: -40,
            width: 760,
            height: 1100,
            opacity: o,
            background: `radial-gradient(ellipse 34% 100% at 50% 0%, ${alpha("#fff4dc", 0.13)} 0%, ${alpha("#fff4dc", 0.05)} 45%, ${alpha("#fff4dc", 0)} 80%)`
          } }),
          __hf4.h("div", { style: {
            position: "absolute",
            left: x - 160,
            top: -150,
            width: 320,
            height: 300,
            borderRadius: "50%",
            opacity: o,
            background: `radial-gradient(circle, ${alpha("#ffffff", 0.95)} 0%, ${alpha("#fff1d2", 0.45)} 18%, ${alpha("#fff1d2", 0)} 66%)`
          } })
        );
      }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: -40, transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px)` } },
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 40, transform: `scale(${push.toFixed(5)})` } },
          ringOn && __hf4.h(
            __hf4.Fragment,
            null,
            __hf4.h("div", { style: {
              position: "absolute",
              left: CX - ringD / 2,
              top: CY - ringD / 2,
              width: ringD,
              height: ringD,
              borderRadius: "50%",
              opacity: ringOp,
              boxShadow: `0 0 ${(30 + ringT * 40).toFixed(0)}px ${(6 + ringT * 8).toFixed(0)}px ${alpha(GOLD, 0.35)}, inset 0 0 ${(30 + ringT * 40).toFixed(0)}px ${alpha(GOLD, 0.22)}`
            } }),
            __hf4.h("div", { style: {
              position: "absolute",
              left: CX - ringD / 2,
              top: CY - ringD / 2,
              width: ringD,
              height: ringD,
              borderRadius: "50%",
              opacity: ringOp,
              border: `${ringW.toFixed(2)}px solid ${alpha("#fffaf0", 0.95)}`,
              boxSizing: "border-box"
            } })
          ),
          spOn && SPARKS.map((s, i) => {
            const r = 160 + s.dist * spT;
            const len = s.len * (1 - spLin) + 6;
            return __hf4.h("div", { key: i, style: {
              position: "absolute",
              left: CX + Math.cos(s.ang) * r - len / 2,
              top: CY + Math.sin(s.ang) * r * 0.8 - 2,
              width: len,
              height: 4,
              borderRadius: 2,
              background: `linear-gradient(90deg, ${alpha("#fff3d6", 0)}, #fffaf0)`,
              transform: `rotate(${(s.ang * 180 / Math.PI).toFixed(1)}deg)`,
              opacity: 1 - spLin,
              boxShadow: `0 0 10px ${alpha(GOLD, 0.8)}`
            } });
          }),
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: CX - CW / 2,
              top: CY - CH / 2,
              width: CW,
              height: CH,
              borderRadius: 34,
              background: `linear-gradient(180deg, #1f2024 0%, ${L.surface} 100%)`,
              boxShadow: cardShadow,
              opacity: cardOp,
              transform: `translateY(${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
              filter: dof > 0.4 ? `blur(${dof.toFixed(2)}px)` : void 0,
              fontFamily: FONT.sans,
              color: L.ink
            } },
            __hf4.h("div", { style: { position: "absolute", left: 120, right: 120, top: 0, height: 2, background: `linear-gradient(90deg, ${alpha(GOLD, 0)}, ${alpha(GOLD, 0.8)}, ${alpha(GOLD, 0)})` } }),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 0, right: 0, top: -26, display: "flex", justifyContent: "center", overflow: "hidden", height: 60 } },
              __hf4.h("div", { style: {
                height: 52,
                padding: "0 24px",
                borderRadius: 26,
                background: GOLD,
                color: "#17130a",
                display: "flex",
                alignItems: "center",
                font: `800 24px ${FONT.mono}`,
                letterSpacing: "0.12em",
                transform: `translateY(${mix(64, 0, tag).toFixed(2)}px)`,
                boxShadow: `0 10px 30px -10px ${alpha(GOLD, 0.8)}`
              } }, "FULL TIME · 90+4′")
            ),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 70, top: 88, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: 220 } },
              __hf4.h(Crest, { code: __hf4.h(ShotcraftMark, { size: 64, tone: "light" }), filled: true }),
              __hf4.h("div", { style: { font: `750 44px ${FONT.sans}`, letterSpacing: "-0.03em" } }, BRAND.short)
            ),
            __hf4.h(
              "div",
              { style: { position: "absolute", right: 70, top: 88, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: 220 } },
              __hf4.h(Crest, { code: "KEY", filled: false }),
              __hf4.h("div", { style: { font: `750 44px ${FONT.sans}`, letterSpacing: "-0.03em", color: L.ink2, whiteSpace: "nowrap" } }, "Keyframes")
            ),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 0, right: 0, top: 58, display: "flex", justifyContent: "center", alignItems: "center", gap: 56, font: `860 220px ${FONT.sans}`, letterSpacing: "-0.05em", lineHeight: 1, fontVariantNumeric: "tabular-nums" } },
              __hf4.h(
                "div",
                { style: { position: "relative", transform: `scale(${mix(1.16, 1, d1).toFixed(4)})` } },
                "3",
                __hf4.h("div", { style: { position: "absolute", left: 6, right: 6, bottom: -6, height: 8, borderRadius: 4, background: GOLD, transformOrigin: "0 50%", transform: `scaleX(${underline.toFixed(4)})`, boxShadow: `0 0 18px ${alpha(GOLD, 0.6)}` } })
              ),
              __hf4.h("div", { style: { width: 54, height: 12, borderRadius: 6, background: alpha(L.ink, 0.35) } }),
              __hf4.h("div", { style: { transform: `scale(${mix(1.16, 1, d2).toFixed(4)})`, color: L.ink2 } }, "2")
            ),
            __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", font: `600 26px ${FONT.mono}`, letterSpacing: "0.14em", color: L.ink3 } }, "MOTION CUP FINAL · BUILT FOR MOTION")
          ),
          shOn && SHARDS.map((d, i) => {
            const dx = Math.cos(d.ang) * d.dist * shT;
            const dyy = Math.sin(d.ang) * d.dist * 0.75 * shT + 260 * shLin * shLin;
            const s = d.size * (1 - 0.55 * shLin);
            const flip = Math.abs(Math.cos(shLin * Math.PI * 1.6 + i));
            return __hf4.h("div", { key: i, style: {
              position: "absolute",
              left: CX + Math.cos(d.ang) * 300 + dx - s / 2,
              top: CY + Math.sin(d.ang) * 120 + dyy - s / 2,
              width: s,
              height: s,
              clipPath: `polygon(${d.poly})`,
              background: d.gold ? `linear-gradient(135deg, #8a6a2a, ${GOLD} 45%, #fff3cf 55%, #9c7a34)` : `linear-gradient(135deg, ${alpha("#ffffff", 0.9)}, ${alpha("#c9ccd4", 0.55)})`,
              opacity: shLin < 0.7 ? 1 : 1 - (shLin - 0.7) / 0.3,
              transform: `rotate(${(d.spin * shT).toFixed(1)}deg) scaleY(${Math.max(0.15, flip).toFixed(3)})`,
              filter: i % 4 === 0 ? "blur(2px)" : void 0
            } });
          }),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 0, right: 0, top: CY + CH / 2 + 92, textAlign: "center", font: `800 84px ${FONT.sans}`, letterSpacing: "-0.04em", color: L.ink, lineHeight: 1 } },
            __hf4.h(TextReveal, { text: "Brand lifts the", by: "word", variant: "rise", start: 36, each: 16, gap: 4 }),
            __hf4.h(
              "span",
              { style: { color: GOLD } },
              __hf4.h(TextReveal, { text: " Cup.", by: "word", variant: "rise", start: 48, each: 16, gap: 4 })
            )
          ),
          __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: CY + CH / 2 + 200, textAlign: "center", font: `500 36px ${FONT.sans}`, color: L.ink2, letterSpacing: "-0.01em", opacity: ramp(frame, 52, 14, EASE.out), transform: `translateY(${mix(12, 0, ramp(frame, 52, 16, EASE.out)).toFixed(2)}px)` } }, "A second placeholder quote goes right here.")
        )
      ),
      flash > 0 && __hf4.h("div", { style: { position: "absolute", inset: 0, background: "#fffaf0", opacity: flash, mixBlendMode: "screen" } })
    );
  };

  window.HFScene = ScoreSlam;
})();
