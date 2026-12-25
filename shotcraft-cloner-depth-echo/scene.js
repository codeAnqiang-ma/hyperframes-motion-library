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
  var CLONER_DEPTH_ECHO_DURATION = 138;
  var L = LOOKS.lime;
  var N = 7;
  var GAP_Z = 250;
  var SPREAD = 24;
  var EACH = 2.2;
  var MERGE = 76;
  var MERGE_DUR = 10;
  var LAND = MERGE + MERGE_DUR;
  var CW = 660;
  var CH = 420;
  var CX = 1130;
  var CY = 352;
  var PERSP = 1500;
  var VP = { x: 360, y: 120 };
  var TYPE_H1 = 112;
  var REGIONS = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08"];
  var SPARK = [0.62, 0.58, 0.66, 0.52, 0.55, 0.44, 0.48, 0.36, 0.4, 0.3, 0.33, 0.26, 0.3, 0.22];
  var clamp013 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var spreadOf = (f, idx) => f < SPREAD + (idx - 1) * EACH ? 0 : springAt(f, SPREAD + (idx - 1) * EACH, { damping: 15, stiffness: 150, mass: 0.9 });
  var mergeOf = (f) => ramp(f, MERGE, MERGE_DUR, EASE.exit);
  var depthOf = (f, idx) => spreadOf(f, idx) * (1 - mergeOf(f));
  var InstanceCard = ({ region, clone, lit, frame, inP }) => {
    const c = clone / N;
    const fill = clone === 0 ? 1 : mix(0.55, 0.06, c);
    const rise = (k) => {
      const p = clone === 0 ? ramp(frame, 4 + k * 2, 14, EASE.snappy) : 1;
      return { opacity: p * inP + (1 - inP) * 0, transform: `translateY(${((1 - p) * 16).toFixed(2)}px)` };
    };
    const pts = SPARK.map((v, i) => `${i / (SPARK.length - 1) * 576},${(v * 120).toFixed(1)}`).join(" ");
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        inset: 0,
        borderRadius: 30,
        overflow: "hidden",
        background: `linear-gradient(160deg, ${alpha("#20241a", fill)} 0%, ${alpha(L.surface, fill)} 60%, ${alpha("#0f110c", fill)} 100%)`,
        border: `1.5px solid ${clone === 0 ? alpha("#ffffff", 0.12) : alpha(L.accent, mix(0.55, 0.85, c))}`,
        boxShadow: clone === 0 ? `inset 0 1px 0 ${alpha("#ffffff", 0.1)}, 0 40px 90px -30px ${alpha("#000000", 0.9)}, 0 12px 30px ${alpha("#000000", 0.5)}` : `0 0 ${(18 + 20 * c).toFixed(0)}px ${alpha(L.accent, 0.12 + 0.1 * c)}`,
        fontFamily: FONT.sans,
        color: L.ink
      } },
      clone === 0 && __hf4.h("div", { style: { position: "absolute", inset: 0, background: `radial-gradient(ellipse 70% 50% at 30% 0%, ${alpha(L.accent, 0.1)} 0%, transparent 70%)` } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 42, right: 42, top: 36, display: "flex", alignItems: "center", gap: 14, ...rise(0) } },
        __hf4.h(ShotcraftMark, { size: 34, tone: "dark", style: { margin: "-4px 0" } }),
        __hf4.h("div", { style: { ...type(32, 600, { mono: true }), color: clone === 0 ? L.ink : alpha(L.ink, 0.85) } }, "launch-film"),
        __hf4.h("div", { style: { flex: 1 } }),
        __hf4.h("div", { style: {
          ...type(26, 700, { mono: true }),
          height: 44,
          padding: "0 16px",
          borderRadius: 22,
          display: "flex",
          alignItems: "center",
          background: clone === 0 ? L.accent : alpha(L.accent, 0.14),
          color: clone === 0 ? L.onAccent : L.accent,
          border: clone === 0 ? "none" : `1.5px solid ${alpha(L.accent, 0.6)}`
        } }, region)
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 40, top: 104, display: clone === 0 ? "flex" : "none", alignItems: "baseline", gap: 16, ...rise(1) } },
        __hf4.h(
          "div",
          { style: {
            ...type(132, 750),
            letterSpacing: "-0.05em",
            color: clone === 0 ? L.ink : "transparent",
            WebkitTextStroke: clone === 0 ? void 0 : `1.5px ${alpha(L.accent, 0.7)}`
          } },
          "30",
          __hf4.h("span", { style: { fontSize: 72, letterSpacing: "-0.02em", color: clone === 0 ? L.ink2 : "transparent" } }, "fps")
        ),
        __hf4.h("div", { style: { ...type(26, 500, { caps: true }), color: L.ink3, letterSpacing: "0.12em", opacity: clone === 0 ? 1 : 0 } }, "1080p")
      ),
      __hf4.h(
        "svg",
        { width: 576, height: 130, style: { position: "absolute", left: 42, top: 246, overflow: "visible", ...rise(2) } },
        clone === 0 && __hf4.h("polygon", { points: `0,130 ${pts} 576,130`, fill: `url(#cdeFill)`, opacity: 0.9 }),
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "linearGradient",
            { id: "cdeFill", x1: "0", y1: "0", x2: "0", y2: "1" },
            __hf4.h("stop", { offset: "0", stopColor: L.accent, stopOpacity: 0.22 }),
            __hf4.h("stop", { offset: "1", stopColor: L.accent, stopOpacity: 0 })
          )
        ),
        __hf4.h("polyline", { points: pts, fill: "none", stroke: L.accent, strokeWidth: clone === 0 ? 4 : 2.5, strokeLinejoin: "round", strokeLinecap: "round", opacity: clone === 0 ? 1 : 0.8 })
      ),
      clone === 0 && __hf4.h("div", { style: { position: "absolute", left: 42, right: 42, bottom: 30, display: "flex", gap: 8, ...rise(3) } }, REGIONS.map((r, i) => {
        const on = i === 0 ? 1 : lit;
        return __hf4.h("div", { key: r, style: {
          flex: 1,
          height: 34,
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...type(18, 600, { mono: true }),
          background: alpha(L.accent, 0.06 + 0.84 * on),
          color: on > 0.5 ? L.onAccent : L.ink3,
          border: `1px solid ${alpha(L.accent, 0.18 + 0.5 * on)}`
        } }, r);
      }))
    );
  };
  var Counter = ({ value, tickAge, punch }) => {
    const roll = ramp(tickAge, 0, 5, EASE.snappy);
    const size = 260;
    return __hf4.h(
      "div",
      { style: { display: "flex", alignItems: "flex-start", transform: `scale(${(1 + 0.06 * punch).toFixed(4)})`, transformOrigin: "0% 70%" } },
      __hf4.h("span", { style: { ...type(size * 0.62, 500), color: alpha(L.accent, 0.55), marginTop: size * 0.2, marginRight: 8 } }, "×"),
      __hf4.h("div", { style: { position: "relative", height: size * 1.02, width: size * 0.62 } }, [value - 1, value].map((v, k) => {
        if (v < 1)
          return null;
        const y = k === 0 ? -roll * 45 : (1 - roll) * 45;
        const spd = roll < 1 ? 1 - roll : 0;
        return __hf4.h("div", { key: k, style: {
          position: "absolute",
          left: 0,
          top: 0,
          ...type(size, 800),
          letterSpacing: "-0.04em",
          color: L.accent,
          transform: `translateY(${y.toFixed(2)}%)`,
          textShadow: glow(L.accent, 0.35 + 0.5 * punch),
          opacity: k === 0 ? clamp013(1 - roll * 1.6) : clamp013(roll * 1.6),
          filter: spd > 0.05 ? `blur(${(spd * 6).toFixed(2)}px)` : void 0
        } }, v);
      }))
    );
  };
  var ClonerDepthEcho = () => {
    const frame = useCurrentFrame3();
    const enter = ramp(frame, 0, 16, EASE.snappy);
    const press = ramp(frame, 16, 8, EASE.swift) * (1 - ramp(frame, SPREAD, 10, EASE.overshoot));
    const popT = clamp013((frame - LAND) / 16);
    const pop = frame >= LAND ? Math.sin(popT * Math.PI) * Math.pow(1 - popT, 0.6) : 0;
    const heroScale = (1 - 0.04 * press) * (1 + 0.06 * pop) * mix(0.94, 1, enter);
    const rimFlash = frame >= LAND ? Math.max(0, 1 - (frame - LAND) / 14) : 0;
    const lit = ramp(frame, LAND - 1, 5, EASE.snappy);
    let count = 1;
    let lastTick = -99;
    for (let idx = 1; idx <= N; idx++) {
      const f0 = SPREAD + (idx - 1) * EACH + 2;
      if (frame >= f0) {
        count++;
        lastTick = f0;
      }
    }
    const counterPunch = frame >= LAND ? Math.sin(clamp013((frame - LAND) / 12) * Math.PI) : 0;
    const dolly = 1 + 0.02 * ramp(frame, 40, 40, EASE.smooth) + 6e-3 * ramp(frame, 100, 38, EASE.smooth);
    const drift = 14 * ramp(frame, 40, 40, EASE.smooth) * (1 - mergeOf(frame));
    const labelIn = ramp(frame, 6, 16, EASE.out);
    return __hf4.h(
      AbsoluteFill,
      { style: { fontFamily: FONT.sans, overflow: "hidden" } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.62, y: 0.42 }, fill: { x: 0.1, y: 0.95 }, breathe: 0.6, intensity: 0.45 },
        __hf4.h(Dust, { look: L, count: 26, seed: 5, drift: 0.18, opacity: 0.35, color: L.accent }),
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX - 160,
          top: CY + CH - 40,
          width: CW + 320,
          height: 220,
          background: `radial-gradient(ellipse 50% 50% at 50% 40%, ${alpha(L.accent, 0.14 + 0.12 * rimFlash)} 0%, transparent 70%)`,
          opacity: enter
        } })
      ),
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${dolly.toFixed(5)})`, transformOrigin: `${CX + CW / 2}px ${CY + CH / 2}px` } },
        __hf4.h(
          AbsoluteFill,
          { style: { perspective: PERSP, perspectiveOrigin: `${VP.x}px ${VP.y}px` } },
          __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, transformStyle: "preserve-3d" } },
            Array.from({ length: N }, (_, k) => N - k).map((idx) => {
              const d = depthOf(frame, idx);
              const sp = spreadOf(frame, idx);
              const op = (1 - idx / N * 0.72) * clamp013(sp * 2.5) * (1 - mergeOf(frame) * 0.4);
              if (op <= 5e-3 || d <= 2e-3)
                return null;
              const z = -GAP_Z * idx * d;
              const dx = (-58 * idx - drift * idx * 0.4) * d;
              const dy = -6 * idx * d;
              const v = Math.abs(depthOf(frame + 0.5, idx) - depthOf(frame - 0.5, idx)) * GAP_Z * idx;
              const blur = Math.min(10, v * 0.06);
              const born = clamp013(1 - (frame - (SPREAD + (idx - 1) * EACH)) / 8);
              return __hf4.h(
                "div",
                { key: idx, style: {
                  position: "absolute",
                  left: CX,
                  top: CY,
                  width: CW,
                  height: CH,
                  transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, ${z.toFixed(2)}px)`,
                  opacity: op,
                  filter: `blur(${(blur + idx / N * 1.6).toFixed(2)}px)${born > 0 ? ` drop-shadow(0 0 ${(14 * born).toFixed(1)}px ${alpha(L.accent, 0.7 * born)})` : ""}`
                } },
                __hf4.h(InstanceCard, { region: REGIONS[idx], clone: idx, lit: 0, frame, inP: 1 })
              );
            }),
            __hf4.h(
              "div",
              { style: {
                position: "absolute",
                left: CX,
                top: CY,
                width: CW,
                height: CH,
                transform: `translate3d(0px, ${((1 - enter) * 40).toFixed(2)}px, 0px) scale(${heroScale.toFixed(4)})`,
                opacity: clamp013(enter * 1.4),
                filter: enter < 1 ? `blur(${((1 - enter) * 10).toFixed(2)}px)` : void 0
              } },
              __hf4.h(InstanceCard, { region: REGIONS[0], clone: 0, lit, frame, inP: 1 }),
              __hf4.h("div", { style: {
                position: "absolute",
                inset: 0,
                borderRadius: 30,
                pointerEvents: "none",
                border: `2px solid ${alpha(L.accent, 0.25 * press + 0.9 * rimFlash)}`,
                boxShadow: `0 0 ${(50 * rimFlash).toFixed(1)}px ${alpha(L.accent, 0.45 * rimFlash)}, inset 0 0 ${(40 * rimFlash).toFixed(1)}px ${alpha(L.accent, 0.18 * rimFlash)}`
              } })
            )
          )
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 140, top: 168, ...type(TYPE_H1, 780), color: L.ink } },
        __hf4.h(TextReveal, { text: "One prompt.", by: "word", variant: "rise", start: 92, each: 16, gap: 4 }),
        __hf4.h("br", null),
        __hf4.h(TextReveal, { text: "Eight shots.", by: "word", variant: "rise", start: 98, each: 16, gap: 4, unitStyle: (i) => i === 1 ? { color: L.accent } : {} })
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 128, top: 622, opacity: labelIn, transform: `translateY(${((1 - labelIn) * 20).toFixed(2)}px)` } },
        __hf4.h(Counter, { value: count, tickAge: frame - lastTick, punch: counterPunch })
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: 140,
          top: 900,
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: labelIn,
          ...type(32, 600, { mono: true }),
          color: L.ink2,
          letterSpacing: "0.04em"
        } },
        __hf4.h("span", { style: { width: 40, height: 2, background: L.accent } }),
        count === 1 ? "shot rendered" : "shots rendered · one prompt"
      )
    );
  };

  window.HFScene = ClonerDepthEcho;
})();
