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
  var SHEEN_SWEEP_RETRY_DURATION = 150;
  var L = LOOKS.sand;
  var W = 900;
  var H = 567;
  var R = 38;
  var CX = 1262;
  var CY = 520;
  var SWEEP_START = 58;
  var SWEEP_END = 90;
  var TURN_END = 96;
  var ENGRAVE = "#57534d";
  var LIT = "#efe6d8";
  var BRUSH = "repeating-linear-gradient(180deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 3px),repeating-linear-gradient(180deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 1px, transparent 1px, transparent 7px)";
  var Mark = ({ color, size = 66 }) => __hf4.h(ShotcraftMark, { size, frameColor: color, cutColor: color });
  var Contactless = ({ color }) => __hf4.h("svg", { width: 46, height: 46, viewBox: "0 0 24 24", style: { display: "block" } }, [4.5, 8, 11.5].map((r, i) => __hf4.h("path", { key: i, d: `M${6 + i * 3.2} ${12 - r * 0.7}a${r} ${r} 0 0 1 0 ${r * 1.4}`, fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" })));
  var Face = ({ tone, lit }) => {
    const etch = lit ? `0 0 14px ${alpha(LIT, 0.5)}` : "0 1px 0 rgba(255,255,255,0.10), 0 -1px 0 rgba(0,0,0,0.6)";
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, padding: "52px 60px 50px", boxSizing: "border-box", display: "flex", flexDirection: "column", color: tone } },
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 16 } },
        __hf4.h(Mark, { color: tone }),
        __hf4.h("div", { style: { ...type(42, 620), fontFamily: BRAND.font, letterSpacing: "0.01em", textShadow: etch } }, BRAND.name),
        __hf4.h(
          "div",
          { style: { marginLeft: "auto", filter: lit ? `drop-shadow(0 0 8px ${alpha(LIT, 0.5)})` : void 0 } },
          __hf4.h(Contactless, { color: tone })
        )
      ),
      __hf4.h("div", { style: { flex: 1 } }),
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "flex-end" } },
        __hf4.h(
          "div",
          null,
          __hf4.h("div", { style: { ...type(22, 600, { caps: true }), letterSpacing: "0.3em", opacity: 0.8, textShadow: etch } }, "Director"),
          __hf4.h("div", { style: { ...type(36, 500, { mono: true }), letterSpacing: "0.16em", marginTop: 12, textShadow: etch } }, "A. MORENO")
        ),
        __hf4.h("div", { style: { marginLeft: "auto", ...type(30, 700, { caps: true }), letterSpacing: "0.34em", textShadow: etch } }, "Studio")
      )
    );
  };
  var Chip = () => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      left: 60,
      top: 212,
      width: 116,
      height: 88,
      borderRadius: 16,
      overflow: "hidden",
      background: "linear-gradient(135deg, #e9d3a6 0%, #b8955c 42%, #8c6a39 70%, #d9bd86 100%)",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -1px 0 rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.5)"
    } },
    __hf4.h(
      "svg",
      { width: 116, height: 88, viewBox: "0 0 116 88", style: { position: "absolute", inset: 0 } },
      __hf4.h(
        "g",
        { stroke: "rgba(70,48,18,0.55)", strokeWidth: 1.4, fill: "none" },
        __hf4.h("path", { d: "M0 30H38M0 58H38M78 30H116M78 58H116M38 0V88M78 0V88" }),
        __hf4.h("rect", { x: 38, y: 22, width: 40, height: 44, rx: 9 })
      )
    )
  );
  var SheenSweepRetry = () => {
    const frame = useCurrentFrame3();
    const enter = springAt(frame, 0, { damping: 24, stiffness: 70, mass: 1.1 });
    const shadowIn = springAt(frame, 4, { damping: 24, stiffness: 70, mass: 1.1 });
    const turn = ramp(frame, SWEEP_START - 4, TURN_END - SWEEP_START + 4, EASE.smooth);
    const drift = ramp(frame, TURN_END, 150 - TURN_END, EASE.out);
    const rotY = mix(36, 21, enter) - 7 * turn - 1.5 * drift;
    const rotX = mix(16, 9, enter) - 1.5 * turn;
    const lift = mix(120, 0, enter) - 6 * drift;
    const scale = mix(0.94, 1, enter);
    const appear = ramp(frame, 0, 8, EASE.out);
    const sweepOn = frame >= SWEEP_START && frame <= SWEEP_END;
    const p = ramp(frame, SWEEP_START, SWEEP_END - SWEEP_START, EASE.swift);
    const bandC = mix(-0.45 * W, 1.45 * W, p);
    const bandX = bandC - W;
    const bandMask = `linear-gradient(115deg, transparent 38%, #000 50%, transparent 62%)`;
    const topX = bandC + H / 2 * Math.cos(65 * Math.PI / 180) / Math.sin(115 * Math.PI / 180);
    const cta = ramp(frame, 92, 16, EASE.snappy);
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden", fontFamily: FONT.sans } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.3, y: 0.08 }, fill: { x: 0.9, y: 0.95 }, horizon: 0.86, intensity: 1 },
        __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 820, bottom: 0, background: `linear-gradient(180deg, ${alpha(L.shadow, 0)} 0%, ${alpha(L.shadow, 0.08)} 100%)` } })
      ),
      __hf4.h("div", { style: {
        position: "absolute",
        left: CX - W * 0.42 + 40,
        top: CY + H * 0.44 + mix(60, 0, shadowIn),
        width: W * 0.84,
        height: 70,
        borderRadius: "50%",
        background: alpha(L.shadow, mix(0.08, 0.34, shadowIn)),
        filter: "blur(26px)",
        opacity: appear
      } }),
      __hf4.h("div", { style: {
        position: "absolute",
        left: CX - W * 0.5 + 90,
        top: CY + H * 0.3,
        width: W,
        height: 220,
        borderRadius: "50%",
        background: alpha(L.shadow, mix(0.05, 0.2, shadowIn)),
        filter: "blur(70px)",
        opacity: appear
      } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, perspective: 2400, perspectiveOrigin: `${CX}px ${CY - 120}px` } },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: CX - W / 2,
            top: CY - H / 2,
            width: W,
            height: H,
            opacity: appear,
            transformStyle: "preserve-3d",
            transform: `translateY(${lift.toFixed(2)}px) rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg) scale(${scale.toFixed(4)})`
          } },
          Array.from({ length: 8 }, (_, i) => __hf4.h("div", { key: i, style: {
            position: "absolute",
            inset: 0,
            borderRadius: R,
            transform: `translateZ(${(-(i + 1) * 0.8).toFixed(1)}px)`,
            background: i < 2 ? "#8d877e" : mix(0, 1, i / 7) > 0.5 ? "#2a2826" : "#5c5852"
          } })),
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              inset: 0,
              borderRadius: R,
              overflow: "hidden",
              // 圆角裁剪：一切光都被卡边裁住
              background: "linear-gradient(140deg, #2d2b29 0%, #1b1a19 42%, #121110 72%, #1d1c1a 100%)",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 1.5px 0 rgba(255,255,255,0.16)"
            } },
            __hf4.h("div", { style: { position: "absolute", inset: 0, backgroundImage: BRUSH, opacity: 0.6 } }),
            __hf4.h("div", { style: { position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 90% at 12% 0%, rgba(255,240,220,0.09) 0%, rgba(255,240,220,0) 62%)" } }),
            __hf4.h(Chip, null),
            __hf4.h(Face, { tone: ENGRAVE }),
            sweepOn && __hf4.h(
              __hf4.Fragment,
              null,
              __hf4.h("div", { style: {
                position: "absolute",
                inset: 0,
                backgroundImage: BRUSH.replace(/0\.05\)/g, "0.22)"),
                mixBlendMode: "screen",
                WebkitMaskImage: bandMask,
                maskImage: bandMask,
                WebkitMaskSize: `${2 * W}px 100%`,
                maskSize: `${2 * W}px 100%`,
                WebkitMaskPosition: `${bandX.toFixed(1)}px 0`,
                maskPosition: `${bandX.toFixed(1)}px 0`,
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat"
              } }),
              __hf4.h(
                "div",
                { style: {
                  position: "absolute",
                  inset: 0,
                  WebkitMaskImage: bandMask,
                  maskImage: bandMask,
                  WebkitMaskSize: `${2 * W}px 100%`,
                  maskSize: `${2 * W}px 100%`,
                  WebkitMaskPosition: `${bandX.toFixed(1)}px 0`,
                  maskPosition: `${bandX.toFixed(1)}px 0`,
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat"
                } },
                __hf4.h(Face, { tone: LIT, lit: true })
              ),
              __hf4.h("div", { style: {
                position: "absolute",
                top: 0,
                left: bandX,
                width: 2 * W,
                height: H,
                mixBlendMode: "screen",
                pointerEvents: "none",
                background: "linear-gradient(115deg, transparent 36%, rgba(255,244,228,0.06) 43%, rgba(255,244,228,0.14) 47.5%, rgba(255,248,238,0.5) 50%, rgba(255,244,228,0.14) 52.5%, rgba(255,244,228,0.06) 57%, transparent 64%)"
              } }),
              __hf4.h("div", { style: {
                position: "absolute",
                left: 0,
                top: 0,
                right: 0,
                height: 2,
                background: `linear-gradient(90deg, transparent ${(topX - 170).toFixed(1)}px, rgba(255,250,240,0.85) ${topX.toFixed(1)}px, transparent ${(topX + 170).toFixed(1)}px)`
              } })
            )
          )
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 150, top: 256, width: 640 } },
        __hf4.h(
          "div",
          { style: {
            ...type(24, 700, { caps: true }),
            color: L.accent,
            opacity: ramp(frame, 6, 18, EASE.out),
            letterSpacing: `${mix(0.5, 0.28, ramp(frame, 6, 26, EASE.snappy)).toFixed(3)}em`,
            display: "flex",
            alignItems: "center",
            gap: 16
          } },
          __hf4.h("span", { style: { width: 10, height: 10, borderRadius: 5, background: L.accent, display: "inline-block" } }),
          BRAND.name
        ),
        __hf4.h(
          "div",
          { style: { marginTop: 34 } },
          __hf4.h(TextReveal, { text: "Cinematic,\nby default.", by: "line", variant: "rise", start: 12, each: 24, gap: 7, style: { ...type(118, 760), letterSpacing: "-0.045em", lineHeight: 1.06, color: L.ink } })
        ),
        __hf4.h(
          "div",
          { style: {
            marginTop: 40,
            ...type(34, 450),
            lineHeight: 1.38,
            color: L.ink2,
            opacity: ramp(frame, 30, 18, EASE.out),
            transform: `translateY(${mix(14, 0, ramp(frame, 30, 22, EASE.snappy)).toFixed(1)}px)`
          } },
          "Shot recipe cards for your agent.",
          __hf4.h("br", null),
          "From idea to launch."
        ),
        __hf4.h(
          "div",
          { style: {
            marginTop: 48,
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "18px 30px",
            borderRadius: 999,
            background: L.ink,
            color: L.surface,
            ...type(30, 600),
            boxShadow: `0 10px 26px -10px ${alpha(L.shadow, 0.5)}`,
            opacity: cta,
            transform: `translateY(${mix(22, 0, cta).toFixed(1)}px)`
          } },
          "Make your first film",
          __hf4.h("span", { style: { color: "#f0a07c" } }, "→")
        )
      )
    );
  };

  window.HFScene = SheenSweepRetry;
})();
