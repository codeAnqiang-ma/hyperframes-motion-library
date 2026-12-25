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
  var clamp012 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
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
  var useId = __hf4.React.useId;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var interpolate = window.HFFrameMath.interpolate;
  var Easing = window.HFFrameMath.Easing;
  var CameraMotionBlur = __hf4.CameraMotionBlur;
  var L = LOOKS.midnight;
  var CARD_W = 380;
  var CARD_H = 540;
  var AX = CARD_W / Math.hypot(CARD_W, CARD_H);
  var AY = CARD_H / Math.hypot(CARD_W, CARD_H);
  var MAGICIAN_CARD_FLOURISH_DURATION = 156;
  var TAKEOFF = 9;
  var FLASH_END = 12;
  var FLIGHT = 48;
  var LAND = TAKEOFF + FLIGHT;
  var SHEEN_START = LAND + 8;
  var SHEEN_DUR = 26;
  var TURNS = 13;
  var FINAL_SCALE = 1.72;
  var CX = 700;
  var CY = 540;
  var TEXT_X = 1130;
  var CardFace = ({ theta }) => {
    const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
    const holo = theta * 0.9 % 360;
    return __hf4.h(
      "div",
      { style: {
        width: CARD_W,
        height: CARD_H,
        borderRadius: 24,
        boxSizing: "border-box",
        padding: "22px 24px 24px",
        position: "relative",
        overflow: "hidden",
        fontFamily: FONT.sans,
        color: L.ink,
        background: "linear-gradient(165deg, #16244a 0%, #0d1631 46%, #080d20 100%)",
        boxShadow: "inset 0 0 0 1px rgba(170,200,255,0.16), inset 0 1px 0 rgba(255,255,255,0.22)",
        display: "flex",
        flexDirection: "column"
      } },
      __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        mixBlendMode: "screen",
        opacity: 0.28,
        background: `conic-gradient(from ${holo}deg at 50% 40%, rgba(91,140,255,0.0), rgba(62,230,208,0.5), rgba(91,140,255,0.0), rgba(167,139,250,0.45), rgba(91,140,255,0.0))`,
        WebkitMaskImage: "radial-gradient(ellipse 70% 46% at 50% 40%, #000 0%, transparent 75%)"
      } }),
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8, position: "relative" } },
        __hf4.h(ShotcraftMark, { size: 22, tone: "dark" }),
        __hf4.h("div", { style: { fontFamily: BRAND.font, fontSize: 14, fontWeight: 700, letterSpacing: "0.03em" } }, BRAND.name),
        __hf4.h("div", { style: { marginLeft: "auto", fontFamily: FONT.mono, fontSize: 11, color: L.ink2, letterSpacing: "0.04em" } }, "SC 01 · TAKE 01")
      ),
      __hf4.h(
        "div",
        { style: { flex: 1, position: "relative" } },
        __hf4.h(
          "svg",
          { viewBox: "-190 -150 380 300", width: 332, height: 262, style: { position: "absolute", left: 0, top: 6 } },
          __hf4.h(
            "defs",
            null,
            __hf4.h(
              "radialGradient",
              { id: `halo${gid}` },
              __hf4.h("stop", { offset: "0", stopColor: "#5b8cff", stopOpacity: "0.55" }),
              __hf4.h("stop", { offset: "1", stopColor: "#5b8cff", stopOpacity: "0" })
            ),
            __hf4.h(
              "linearGradient",
              { id: `ray${gid}`, x1: "0", y1: "0", x2: "1", y2: "0" },
              __hf4.h("stop", { offset: "0", stopColor: "#bcd4ff", stopOpacity: "0.9" }),
              __hf4.h("stop", { offset: "1", stopColor: "#5b8cff", stopOpacity: "0" })
            )
          ),
          __hf4.h("circle", { r: 130, fill: `url(#halo${gid})` }),
          [68, 94, 120].map((r, i) => __hf4.h("circle", { key: r, r, fill: "none", stroke: `rgba(170,200,255,${0.18 - i * 0.04})`, strokeWidth: 0.8 })),
          [-38, 52, 142, 232].map((d, i) => __hf4.h("path", { key: d, transform: `rotate(${d})`, d: `M 62 -0.9 L ${i % 2 ? 110 : 180} 0 L 62 0.9 Z`, fill: `url(#ray${gid})` }))
        ),
        __hf4.h(ShotcraftMark, { size: 112, tone: "dark", style: { position: "absolute", left: 166 - 56, top: 6 + 131 - 56 } })
      ),
      __hf4.h(
        "div",
        { style: { position: "relative" } },
        __hf4.h("div", { style: { fontSize: 11, fontWeight: 700, letterSpacing: "0.24em", color: L.accent, marginBottom: 8 } }, "PREMIERE · REEL 01"),
        __hf4.h("div", { style: { fontSize: 58, fontWeight: 760, letterSpacing: "-0.045em", lineHeight: 0.92 } }, "Launch"),
        __hf4.h("div", { style: { fontSize: 58, fontWeight: 300, letterSpacing: "-0.04em", lineHeight: 0.98, color: "#c9d6f5" } }, "Film")
      ),
      __hf4.h(
        "div",
        { style: {
          position: "relative",
          display: "flex",
          alignItems: "center",
          marginTop: 18,
          paddingTop: 12,
          borderTop: "1px dashed rgba(170,200,255,0.22)",
          fontFamily: FONT.mono,
          fontSize: 11,
          color: L.ink2,
          letterSpacing: "0.06em"
        } },
        __hf4.h("span", null, "ADMIT ONE"),
        __hf4.h("span", { style: { marginLeft: "auto" } }, "1920×1080 · 30 FPS")
      )
    );
  };
  var CardBack = () => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      inset: 0,
      borderRadius: 24,
      overflow: "hidden",
      background: "linear-gradient(160deg, #1b2a55 0%, #101a3a 55%, #0a1028 100%)",
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12), inset 0 1px 0 rgba(255,255,255,0.18)"
    } },
    __hf4.h("div", { style: {
      position: "absolute",
      inset: 0,
      background: "repeating-linear-gradient(45deg, rgba(150,180,255,0.07) 0 1px, transparent 1px 12px), repeating-linear-gradient(-45deg, rgba(150,180,255,0.07) 0 1px, transparent 1px 12px)"
    } }),
    __hf4.h(
      "div",
      { style: {
        position: "absolute",
        inset: 22,
        borderRadius: 14,
        boxShadow: "inset 0 0 0 1px rgba(200,215,255,0.24)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      } },
      __hf4.h(ShotcraftMark, { size: 120, tone: "dark" })
    )
  );
  var SpawnFlash = ({ f }) => {
    const SPIKE_ID = `mcf-needle-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
    if (f > FLASH_END)
      return null;
    const grow = interpolate(f, [0, 2.5], [0.2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    const shrink = interpolate(f, [6, TAKEOFF, FLASH_END], [1, 0.3, 0.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
    const s = grow * shrink;
    const flicker = 0.94 + 0.06 * (0.5 + 0.5 * Math.sin(f * 1.9) * Math.sin(f * 0.83 + 1.7));
    const opacity = interpolate(f, [0, 1.5, 6, FLASH_END], [0.35, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * flicker;
    const rot = interpolate(f, [0, FLASH_END], [0, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
    const needle = (deg, len, w0) => __hf4.h(
      "g",
      { key: `${deg}-${len}-${w0}`, transform: `rotate(${deg})` },
      __hf4.h("path", { d: `M 0 ${-w0 / 2} L ${len} 0 L 0 ${w0 / 2} Z`, fill: `url(#${SPIKE_ID})` }),
      __hf4.h("path", { d: `M 0 ${-w0 / 2} L ${len} 0 L 0 ${w0 / 2} Z`, fill: `url(#${SPIKE_ID})`, transform: "scale(-1,1)" })
    );
    return __hf4.h(
      "div",
      { style: { position: "absolute", left: CX, top: CY, width: 0, height: 0, transform: `scale(${s})`, opacity, pointerEvents: "none" } },
      __hf4.h("div", { style: {
        position: "absolute",
        left: -13,
        top: -13,
        width: 26,
        height: 26,
        borderRadius: 13,
        background: "radial-gradient(circle, #ffffff 0%, rgba(225,245,255,0.95) 45%, rgba(140,215,255,0) 80%)",
        filter: "blur(0.6px)"
      } }),
      __hf4.h("div", { style: {
        position: "absolute",
        left: -70,
        top: -70,
        width: 140,
        height: 140,
        borderRadius: 70,
        background: "radial-gradient(circle, rgba(90,175,255,0.75) 0%, rgba(50,130,245,0.35) 45%, rgba(40,110,235,0) 75%)",
        filter: "blur(4px)"
      } }),
      __hf4.h("svg", { width: 260, height: 260, viewBox: "-130 -130 260 260", style: { position: "absolute", left: -130, top: -130, transform: `rotate(${-rot * 0.6}deg)` } }, [15, 52, 88, 123, 160, 197, 231, 268, 305, 341].map((deg, i) => {
        const ln = 46 + i * 37 % 3 * 16;
        return __hf4.h(
          "g",
          { key: deg, transform: `rotate(${deg})`, opacity: 0.75 },
          __hf4.h("path", { d: `M 8 -1.1 L ${ln} 0 L 8 1.1 Z`, fill: "rgba(150,210,255,0.85)", filter: "blur(0.8px)" })
        );
      })),
      __hf4.h(
        "svg",
        { width: 3200, height: 3200, viewBox: "-1600 -1600 3200 3200", style: { position: "absolute", left: -1600, top: -1600, transform: `rotate(${rot}deg)` } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "linearGradient",
            { id: SPIKE_ID, x1: "0", y1: "0", x2: "1", y2: "0" },
            __hf4.h("stop", { offset: "0", stopColor: "#eaf6ff", stopOpacity: "1" }),
            __hf4.h("stop", { offset: "0.05", stopColor: "#8cc8ff", stopOpacity: "0.95" }),
            __hf4.h("stop", { offset: "0.3", stopColor: "#3f9bff", stopOpacity: "0.88" }),
            __hf4.h("stop", { offset: "0.62", stopColor: "#2277f2", stopOpacity: "0.6" }),
            __hf4.h("stop", { offset: "0.88", stopColor: "#1b64e0", stopOpacity: "0.25" }),
            __hf4.h("stop", { offset: "1", stopColor: "#1a5fd8", stopOpacity: "0" })
          )
        ),
        __hf4.h("g", { filter: "blur(7px)", opacity: 0.75 }, needle(-38, 826, 26)),
        __hf4.h("g", { filter: "blur(1.8px)" }, needle(-38, 840, 8)),
        needle(-38, 819, 3),
        __hf4.h("g", { filter: "blur(5px)", opacity: 0.75 }, needle(52, 413, 20)),
        __hf4.h("g", { filter: "blur(1.5px)" }, needle(52, 420, 6.5)),
        needle(52, 410, 2.6)
      )
    );
  };
  var flight = (f) => {
    const tEff = Math.min(1, Math.max(0, (f - TAKEOFF) / FLIGHT));
    const spinP = tEff < 0.4 ? tEff * 1.55 : 0.62 + 0.38 * (1 - Math.pow(1 - (tEff - 0.4) / 0.6, 2.4));
    const theta = TURNS * 360 * Math.min(1, spinP);
    const tp = tEff < 0.14 ? 0.06 * (tEff / 0.14) ** 2 : 0.06 + 0.94 * (1 - Math.pow(1 - (tEff - 0.14) / 0.86, 3));
    const arc = Math.sin(tp * Math.PI);
    const cx = CX + arc * 470;
    const cy = CY - arc * 230;
    const FOCAL = 900;
    const z = 14e3 * (1 - tp);
    const scale = FINAL_SCALE * (FOCAL / (FOCAL + z));
    return { tEff, theta, cx, cy, scale };
  };
  var Card = () => {
    const f = useCurrentFrame3();
    const { theta, cx, cy, scale } = flight(f);
    const facingBack = Math.cos(theta * Math.PI / 180) < 0;
    const sheenP = ramp(f, SHEEN_START, SHEEN_DUR, EASE.smooth);
    const sheenOn = f >= SHEEN_START && f <= SHEEN_START + SHEEN_DUR;
    const W = CARD_W * FINAL_SCALE;
    const H = CARD_H * FINAL_SCALE;
    const R = 24 * FINAL_SCALE;
    const landed = f >= LAND;
    const sin = Math.sin(theta * Math.PI / 180);
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden" } },
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: cx - W / 2,
          top: cy - H / 2,
          width: W,
          height: H,
          transform: `scale(${scale / FINAL_SCALE})`,
          transformOrigin: "50% 50%",
          opacity: f >= TAKEOFF ? 1 : 0
        } },
        __hf4.h(
          "div",
          { style: {
            width: "100%",
            height: "100%",
            position: "relative",
            borderRadius: R,
            transform: `perspective(${1300 * FINAL_SCALE}px) rotate3d(${AX}, ${AY}, 0, ${theta}deg)`,
            transformOrigin: "50% 50%",
            // 定格后：深色带色相的两层投影 + 一圈极淡的蓝色轮廓光
            boxShadow: landed ? `0 40px 90px -20px rgba(0,2,10,0.9), 0 12px 30px rgba(0,2,10,0.6), 0 0 0 1px rgba(140,175,255,0.18), 0 0 80px ${alpha(L.accent, 0.22)}` : `0 0 70px ${alpha(L.accent, 0.55)}, 0 0 0 1px rgba(160,195,255,0.35)`
            // 飞行中：卡还带着变出来时的光（被运动模糊拖成光尾）
          } },
          __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, zoom: FINAL_SCALE } },
            __hf4.h(CardFace, { theta }),
            __hf4.h(
              "div",
              { style: { opacity: facingBack ? 1 : 0, position: "absolute", inset: 0 } },
              __hf4.h(CardBack, null)
            )
          ),
          __hf4.h("div", { style: {
            position: "absolute",
            inset: 0,
            borderRadius: R,
            pointerEvents: "none",
            mixBlendMode: "screen",
            background: `linear-gradient(${115 + sin * 30}deg, rgba(255,255,255,0) 30%, rgba(200,220,255,${0.08 + 0.16 * Math.abs(sin)}) 50%, rgba(255,255,255,0) 70%)`
          } }),
          sheenOn && __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, borderRadius: R, overflow: "hidden", pointerEvents: "none" } },
            __hf4.h("div", { style: {
              position: "absolute",
              top: "-45%",
              bottom: "-45%",
              left: `${-70 + sheenP * 215}%`,
              width: "34%",
              transform: "rotate(16deg)",
              background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(210,225,255,0.10) 35%, rgba(235,242,255,0.34) 50%, rgba(210,225,255,0.10) 65%, rgba(255,255,255,0) 100%)",
              mixBlendMode: "screen"
            } })
          )
        )
      )
    );
  };
  var LandPulse = () => {
    const f = useCurrentFrame3();
    if (f < LAND || f > LAND + 24)
      return null;
    const p = ramp(f, LAND, 22, EASE.out);
    const W = CARD_W * FINAL_SCALE;
    const H = CARD_H * FINAL_SCALE;
    const grow = 1 + p * 0.14;
    return __hf4.h("div", { style: {
      position: "absolute",
      left: CX - W / 2,
      top: CY - H / 2,
      width: W,
      height: H,
      borderRadius: 24 * FINAL_SCALE,
      transform: `scale(${grow})`,
      opacity: (1 - p) * 0.9,
      pointerEvents: "none",
      boxShadow: `0 0 0 ${(2.5 - p * 1.5).toFixed(2)}px ${alpha("#9cc0ff", 0.9)}, 0 0 40px ${alpha(L.accent, 0.7)}, inset 0 0 40px ${alpha(L.accent, 0.35)}`
    } });
  };
  var Copy = () => {
    const f = useCurrentFrame3();
    const rule = ramp(f, 62, 22, EASE.snappy);
    return __hf4.h(
      "div",
      { style: { position: "absolute", left: TEXT_X, top: 300, width: 700, color: L.ink } },
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 18, marginBottom: 34 } },
        __hf4.h("div", { style: { width: 56 * rule, height: 2, background: L.accent, boxShadow: `0 0 12px ${alpha(L.accent, 0.8)}` } }),
        __hf4.h(TextReveal, { text: "NOW SHOWING", variant: "track", start: 63, each: 20, gap: 0.8, style: { ...type(TYPE_LABEL, 700, { caps: true }), letterSpacing: "0.26em", color: L.accent } })
      ),
      __hf4.h(
        "div",
        { style: { ...type(132, 780), color: L.ink } },
        __hf4.h(TextReveal, { text: "Your\nline here.", by: "line", variant: "rise", start: 67, each: 22, gap: 7 })
      ),
      __hf4.h(
        "div",
        { style: { ...type(36, 420), color: L.ink2, marginTop: 40, maxWidth: 600, lineHeight: 1.38, letterSpacing: "-0.01em" } },
        __hf4.h(TextReveal, { text: "Placeholder product copy,\nwritten for a brand.", by: "word", variant: "blur", start: 86, each: 16, gap: 1.6 })
      )
    );
  };
  var TYPE_LABEL = 24;
  var MagicianCardFlourish = () => {
    const f = useCurrentFrame3();
    const moving = f >= TAKEOFF && f <= LAND;
    const lit = ramp(f, LAND - 6, 30, EASE.out);
    const back = lit * (1 + 0.06 * Math.sin((f - LAND) / 16));
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[2] } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: CX / 1920, y: 0.1 }, fill: null, intensity: 0.25 + 0.75 * lit, vignette: 0.6 },
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX - 620,
          top: CY - 560,
          width: 1240,
          height: 1120,
          opacity: back,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.light, 0.38)} 0%, ${alpha(L.light, 0.1)} 42%, ${alpha(L.light, 0)} 70%)`
        } }),
        __hf4.h(Dust, { look: L, count: 26, seed: 7, drift: 0.22, opacity: 0.35 + 0.35 * lit })
      ),
      moving ? __hf4.h(
        CameraMotionBlur,
        { shutterAngle: 150, samples: 7 },
        __hf4.h(Card, null)
      ) : __hf4.h(Card, null),
      __hf4.h(LandPulse, null),
      __hf4.h(Copy, null),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" } },
        __hf4.h(SpawnFlash, { f })
      )
    );
  };

  window.HFScene = MagicianCardFlourish;
})();
