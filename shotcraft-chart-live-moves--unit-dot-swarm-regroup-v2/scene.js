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
  var spring2 = window.HFFrameMath.spring;
  var useCurrentFrame3 = __hf4.getFrame;
  var UNIT_DOT_SWARM_REGROUP_V2_DURATION = 192;
  var L = LOOKS.porcelain;
  var N = 320;
  var R = 10;
  var M1 = 24;
  var M2 = 62;
  var M3 = 100;
  var DUR = 24;
  var STAG = 8;
  var GROUP_N = [180, 102, 38];
  var GROUP_NAME = ["Promo", "Launch film", "Explainer"];
  var GROUP_VAL = ["7,210", "4,102", "1,535"];
  var COL = [
    ["#b9c3da", "#97a3c0"],
    // Promo：雾蓝灰
    ["#5b80ff", "#2348e8"],
    // Launch film：钴蓝（主角）
    ["#2b3554", "#121a33"]
    // Explainer：深海军蓝
  ];
  var groupOf = (i) => i < 180 ? 0 : i < 282 ? 1 : 2;
  var idxIn = (i) => i < 180 ? i : i < 282 ? i - 180 : i - 282;
  var rnd = (i, salt) => {
    const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  var scatter = (i) => [
    200 + (rnd(i, 1) + rnd(i, 11)) / 2 * 1520,
    330 + (rnd(i, 2) + rnd(i, 12)) / 2 * 640
  ];
  var drift = (i, f) => [9 * Math.sin(f / 21 + rnd(i, 8) * 6.28), 7 * Math.cos(f / 27 + rnd(i, 9) * 6.28)];
  var CC = [[520, 650], [1e3, 650], [1420, 650]];
  var VOGEL = 12.6;
  var CR = GROUP_N.map((n) => VOGEL * Math.sqrt(n) + R);
  var cluster = (i) => {
    const g = groupOf(i);
    const k = idxIn(i) + 0.5;
    const r = VOGEL * Math.sqrt(k);
    const a = k * 2.39996 + g;
    return [CC[g][0] + r * Math.cos(a), CC[g][1] + r * Math.sin(a)];
  };
  var BASE = 900;
  var BX = [520, 1e3, 1420];
  var SP = 23;
  var row = (i) => Math.floor(idxIn(i) / 8);
  var bar = (i) => [BX[groupOf(i)] + (idxIn(i) % 8 - 3.5) * SP, BASE - R - row(i) * SP];
  var barTop = (g) => BASE - R - (Math.ceil(GROUP_N[g] / 8) - 1) * SP;
  var arc = (cx, cy, r, a0, a1, n = 48) => Array.from({ length: n + 1 }, (_, k) => {
    const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  var GS = 1.08;
  var GLYPHS = [
    { x0: 0, strokes: [[[58, 64], [112, 22], [112, 258]], [[52, 258], [172, 258]]] },
    { x0: 228, strokes: [[...arc(100, 86, 64, 198, 378), [36, 258], [172, 258]]] },
    { x0: 462, strokes: [[[22, 236], [4, 290]]] },
    { x0: 540, strokes: [arc(100, 76, 53, -90, 270, 56), arc(100, 198, 62, -90, 270, 64)] },
    { x0: 772, strokes: [[[142, 258], [142, 22], [26, 188], [118, 188]], [[164, 188], [200, 188]]] },
    { x0: 1004, strokes: [[[26, 24], [176, 24], [84, 258]]] }
  ];
  var GW = (1004 + 200) * GS;
  var GX = (1920 - GW) / 2;
  var GY = 372;
  var DIGIT = (() => {
    const segs = [];
    GLYPHS.forEach(({ x0, strokes }) => strokes.forEach((s) => {
      for (let k = 0; k < s.length - 1; k++) {
        const a = [GX + (x0 + s[k][0]) * GS, GY + s[k][1] * GS];
        const b = [GX + (x0 + s[k + 1][0]) * GS, GY + s[k + 1][1] * GS];
        segs.push({ a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) });
      }
    }));
    const total = segs.reduce((s, x) => s + x.len, 0);
    const out = [];
    const half = N / 2;
    let si = 0;
    let acc = 0;
    for (let k = 0; k < half; k++) {
      const target = (k + 0.5) / half * total;
      while (si < segs.length - 1 && acc + segs[si].len < target)
        acc += segs[si++].len;
      const { a, b, len } = segs[si];
      const u = len > 0 ? (target - acc) / len : 0;
      const nx = -(b[1] - a[1]) / (len || 1);
      const ny = (b[0] - a[0]) / (len || 1);
      const x = a[0] + (b[0] - a[0]) * u;
      const y = a[1] + (b[1] - a[1]) * u;
      out.push([x + nx * 10.5, y + ny * 10.5], [x - nx * 10.5, y - ny * 10.5]);
    }
    return out;
  })();
  var mixHex = (a, b, t) => {
    const q = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
    const A = q(a);
    const B = q(b);
    return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(",")})`;
  };
  var lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  var stagOf = (i, phase) => {
    if (phase === 0)
      return rnd(i, 7) * STAG;
    if (phase === 1) {
      const rows = Math.ceil(GROUP_N[groupOf(i)] / 8);
      return Math.sqrt(row(i) / Math.max(1, rows - 1)) * STAG + rnd(i, 13) * 2;
    }
    return (DIGIT[i][0] - GX) / GW * (STAG + 4) + rnd(i, 14) * 1.5;
  };
  var posAt = (i, f) => {
    const mig = (start, phase) => spring2({ frame: f - start - stagOf(i, phase), fps: 30, config: { damping: 13, stiffness: 150, mass: 0.8 }, durationInFrames: DUR, durationRestThreshold: 1e-4 });
    const d = drift(i, f);
    const s = scatter(i);
    let p = [s[0] + d[0], s[1] + d[1]];
    p = lerp2(p, cluster(i), mig(M1, 0));
    p = lerp2(p, bar(i), mig(M2, 1));
    p = lerp2(p, DIGIT[i], mig(M3, 2));
    return p;
  };
  var popDelay = (i) => {
    const s = scatter(i);
    const d = Math.hypot(s[0] - 960, (s[1] - 650) * 1.6) / 900;
    return EASE.out(Math.min(1, d)) * 10;
  };
  var Headline = ({ text, inF, outF }) => __hf4.h(
    "div",
    { style: { position: "absolute", left: 0, top: 0, whiteSpace: "nowrap" } },
    __hf4.h(TextReveal, { text, by: "word", variant: "rise", start: inF, each: 16, gap: 3, out: outF !== void 0 ? { start: outF, dur: 10 } : void 0 })
  );
  var UnitDotSwarmRegroupV2 = () => {
    const frame = useCurrentFrame3();
    const cam = mix(1, 1.02, ramp(frame, M3 + 20, UNIT_DOT_SWARM_REGROUP_V2_DURATION - M3 - 20, EASE.smooth));
    const clusterOp = Math.min(ramp(frame, 38, 12, EASE.out), 1 - ramp(frame, M2 - 2, 8, EASE.exit));
    const barOp = Math.min(ramp(frame, 78, 12, EASE.out), 1 - ramp(frame, M3 - 2, 8, EASE.exit));
    const legendIn = (k) => ramp(frame, 120 + k * 4, 14, EASE.snappy);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], overflow: "hidden" } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: 0.3 }, fill: null }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${cam.toFixed(5)})`, transformOrigin: "50% 52%" } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 96, top: 92, display: "flex", alignItems: "center", gap: 12, ...type(32, 650, { caps: true }), color: L.ink3, opacity: ramp(frame, 0, 12, EASE.out) } },
          __hf4.h(ShotcraftMark, { size: 38, tone: "light", style: { marginTop: -2 } }),
          __hf4.h("span", { style: { fontFamily: BRAND.font, fontWeight: 700, textTransform: "none", letterSpacing: "0.03em", color: L.ink } }, BRAND.name),
          __hf4.h("span", null, "· Renders · Q3 2026")
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 90, top: 152, ...type(84, 760), color: L.ink } },
          __hf4.h(Headline, { text: "Every dot is 40 renders", inF: 2, outF: M1 + 4 }),
          __hf4.h(Headline, { text: "Split by format", inF: M1 + 14, outF: M2 + 2 }),
          __hf4.h(Headline, { text: "Stacked by format", inF: M2 + 12, outF: M3 + 2 }),
          __hf4.h(Headline, { text: "Total renders", inF: M3 + 14 })
        ),
        clusterOp > 0.01 && GROUP_NAME.map((n, g) => __hf4.h(
          "div",
          { key: n, style: {
            position: "absolute",
            left: CC[g][0] - 200,
            top: CC[g][1] - CR[g] - 128,
            width: 400,
            textAlign: "center",
            opacity: clusterOp,
            transform: `translateY(${mix(14, 0, ramp(frame, 38 + g * 3, 14, EASE.snappy)).toFixed(2)}px)`
          } },
          __hf4.h("div", { style: { ...type(32, 650, { caps: true }), color: g === 1 ? L.accent : L.ink2 } }, n),
          __hf4.h("div", { style: { ...type(60, 750), color: g === 1 ? L.accent : L.ink, marginTop: 4 } }, GROUP_VAL[g])
        )),
        __hf4.h("div", { style: {
          position: "absolute",
          left: 300,
          width: 1340,
          top: BASE + 2,
          height: 3,
          borderRadius: 2,
          background: L.ink,
          transform: `scaleX(${Math.min(ramp(frame, M2 + 4, 18, EASE.snappy), 1 - ramp(frame, M3 - 2, 10, EASE.exit))})`,
          transformOrigin: "0% 50%",
          opacity: 0.85
        } }),
        barOp > 0.01 && GROUP_NAME.map((n, g) => __hf4.h(
          React4.Fragment,
          { key: n },
          __hf4.h("div", { style: {
            position: "absolute",
            left: BX[g] - 200,
            top: barTop(g) - R - 92,
            width: 400,
            textAlign: "center",
            ...type(60, 750),
            color: g === 1 ? L.accent : L.ink,
            opacity: barOp,
            transform: `translateY(${mix(16, 0, ramp(frame, 78 + g * 3, 14, EASE.snappy)).toFixed(2)}px)`
          } }, GROUP_VAL[g]),
          __hf4.h("div", { style: {
            position: "absolute",
            left: BX[g] - 200,
            top: BASE + 22,
            width: 400,
            textAlign: "center",
            ...type(32, 650, { caps: true }),
            color: g === 1 ? L.accent : L.ink2,
            opacity: barOp
          } }, n)
        )),
        Array.from({ length: N }, (_, i) => {
          const p = posAt(i, frame);
          const q = posAt(i, frame - 1);
          const vx = p[0] - q[0];
          const vy = p[1] - q[1];
          const sp = Math.hypot(vx, vy);
          const stretch = Math.min(sp * 0.45, 20);
          const ang = Math.atan2(vy, vx) * 180 / Math.PI;
          const pop = spring2({ frame: frame - popDelay(i), fps: 30, config: { damping: 12, stiffness: 200 } });
          const g = groupOf(i);
          const w = 2 * R + stretch;
          const land = ramp(frame, M3 + stagOf(i, 2) + 10, 12, EASE.out);
          const c0 = land > 0 ? mixHex(COL[g][0], "#6a8bff", land) : COL[g][0];
          const c1 = land > 0 ? mixHex(COL[g][1], "#2348e8", land) : COL[g][1];
          return __hf4.h("div", { key: i, style: {
            position: "absolute",
            left: p[0] - w / 2,
            top: p[1] - R,
            width: w,
            height: 2 * R,
            borderRadius: R,
            background: `linear-gradient(180deg, ${c0}, ${c1})`,
            boxShadow: `0 ${(2 + stretch * 0.05).toFixed(1)}px ${(4 + stretch * 0.1).toFixed(1)}px ${alpha(L.shadow, 0.16)}, inset 0 1px 0 rgba(255,255,255,0.35)`,
            transform: `rotate(${sp > 0.3 ? ang.toFixed(2) : 0}deg) scale(${pop.toFixed(4)}, ${(pop * (1 - Math.min(stretch / 120, 0.18))).toFixed(4)})`
          } });
        }),
        __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center", gap: 64 } }, GROUP_NAME.map((n, g) => __hf4.h(
          "div",
          { key: n, style: {
            display: "flex",
            alignItems: "center",
            gap: 16,
            opacity: legendIn(g),
            transform: `translateY(${mix(18, 0, legendIn(g)).toFixed(2)}px)`
          } },
          __hf4.h("span", { style: { width: 22, height: 22, borderRadius: 11, background: `linear-gradient(180deg, ${COL[g][0]}, ${COL[g][1]})` } }),
          __hf4.h("span", { style: { ...type(36, 650), color: g === 1 ? L.accent : L.ink } }, n),
          __hf4.h("span", { style: { ...type(36, 450), color: L.ink2 } }, GROUP_VAL[g])
        ))),
        __hf4.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: 862,
          textAlign: "center",
          ...type(32, 500),
          color: L.ink3,
          opacity: ramp(frame, 132, 14, EASE.out)
        } }, "Each dot ≈ 40 renders")
      )
    );
  };

  window.HFScene = UnitDotSwarmRegroupV2;
})();
