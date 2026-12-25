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
  var useCurrentFrame3 = __hf4.getFrame;
  var AXIS_RESCALE_SHOCK_V2_DURATION = 168;
  var L = LOOKS.sand;
  var ACC = L.accent;
  var INK = L.ink;
  var M = 96;
  var X0 = 268;
  var X1 = 1800;
  var PW = X1 - X0;
  var CEIL = 362;
  var BASE = 902;
  var PH = BASE - CEIL;
  var SHOCK_TOP = CEIL - 226;
  var DATA = [22, 30, 26, 38, 35, 47, 44, 58, 55, 66, 72, 340];
  var N = DATA.length;
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DRAW0 = 14;
  var DRAW1 = 56;
  var WARN = 50;
  var SHOCK0 = 62;
  var SHOCK1 = 76;
  var BEAT = 94;
  var RESCALE1 = 108;
  var MARK = 106;
  var easeShock = bezier(0.7, 0, 0.36, 1.06);
  var xOf = (i) => X0 + i / (N - 1) * PW;
  var AxisRescaleShockV2 = () => {
    const frame = useCurrentFrame3();
    const rescaleP = ramp(frame, BEAT, RESCALE1 - BEAT, EASE.snappy);
    const range = mix(100, 400, rescaleP);
    const yOf = (v) => BASE - v / range * PH;
    const drawT = ramp(frame, DRAW0, DRAW1 - DRAW0, EASE.swift) * (N - 2);
    const pts = [];
    for (let i = 0; i <= Math.floor(drawT); i++)
      pts.push([xOf(i), yOf(DATA[i])]);
    if (drawT < N - 2 && drawT > Math.floor(drawT)) {
      const i = Math.floor(drawT);
      const f = drawT - i;
      pts.push([mix(xOf(i), xOf(i + 1), f), mix(yOf(DATA[i]), yOf(DATA[i + 1]), f)]);
    }
    const lineD = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
    const shockT = ramp(frame, SHOCK0, SHOCK1 - SHOCK0, easeShock);
    const nx = xOf(N - 2);
    const ny = yOf(DATA[N - 2]);
    const topY = mix(SHOCK_TOP, yOf(DATA[N - 1]), rescaleP);
    const hx = mix(nx, X1, Math.min(1, shockT));
    const hy = mix(ny, topY, shockT);
    const shockOn = frame >= SHOCK0;
    const all = shockOn ? [...pts, [hx, hy]] : pts;
    const areaD = all.length > 1 ? `M${all[0][0]},${BASE} ` + all.map(([x, y]) => `L${x.toFixed(2)},${y.toFixed(2)}`).join(" ") + ` L${all[all.length - 1][0].toFixed(2)},${BASE} Z` : "";
    const crossX = nx + (ny - CEIL) / (ny - SHOCK_TOP) * (X1 - nx);
    const pierced = shockOn && hy <= CEIL + 0.5 && rescaleP < 0.02;
    let PIERCE = SHOCK1;
    for (let f = SHOCK0; f <= SHOCK1; f += 0.25) {
      if (mix(ny, SHOCK_TOP, ramp(f, SHOCK0, SHOCK1 - SHOCK0, easeShock)) <= CEIL) {
        PIERCE = f;
        break;
      }
    }
    const sinceP = frame - PIERCE;
    const crack = sinceP >= 0 ? ramp(frame, PIERCE, 8, EASE.snappy) * (1 - ramp(frame, BEAT, 14, EASE.smooth)) : 0;
    const kick = sinceP >= 0 && sinceP < 14 ? 10 * Math.exp(-sinceP / 3.4) * Math.sin(sinceP * 1.8) : 0;
    const sinceTop = frame - (SHOCK1 - 2);
    const kpiKick = sinceTop >= 0 && sinceTop < 16 ? -14 * Math.exp(-sinceTop / 3.8) * Math.cos(sinceTop * 1.5) : 0;
    const warn = ramp(frame, WARN, 10, EASE.out) * (1 - ramp(frame, BEAT, 12, EASE.out));
    const hang = shockOn ? ramp(frame, SHOCK1 - 4, 8, EASE.out) * (1 - ramp(frame, BEAT, 14, EASE.out)) : 0;
    const shockW = mix(12, 7, ramp(frame, BEAT, 16, EASE.out));
    const markS = ramp(frame, MARK, 12, EASE.overshoot);
    const ripple = ramp(frame, MARK + 2, 20, EASE.out);
    const valS = ramp(frame, MARK + 4, 14, EASE.overshoot);
    const totalP = ramp(frame, MARK + 2, 20, EASE.snappy);
    const rule = (d) => ramp(frame, d, 20, EASE.snappy);
    const cam = mix(1, 1.018, ramp(frame, 0, AXIS_RESCALE_SHOCK_V2_DURATION, EASE.smooth));
    const OLD = ["25k", "50k", "75k", "100k"];
    const NEW = ["100k", "200k", "300k", "400k"];
    const tickY = (i) => BASE - (i + 1) / 4 * PH;
    const shard = (k) => {
      if (sinceP < 0 || sinceP > 32)
        return null;
      const t = sinceP / 32;
      const dir = k % 2 === 0 ? -1 : 1;
      const sp = [1, 0.75, 0.55][k];
      const x = crossX + dir * (18 + 190 * sp * EASE.out(t));
      const y = CEIL - (170 - k * 40) * EASE.out(t) + 300 * t * t;
      const w = [40, 30, 18][k];
      return __hf4.h("rect", { key: k, x: x - w / 2, y: y - 2, width: w, height: 4, fill: ACC, opacity: 1 - EASE.exit(t), transform: `rotate(${dir * (240 - k * 50) * t} ${x} ${y})` });
    };
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], overflow: "hidden" } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.3, y: 0 }, fill: { x: 0.95, y: 0.95 } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${cam})`, transformOrigin: "60% 45%" } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: M, top: 92, display: "flex", alignItems: "center", gap: 12, ...type(32, 650, { caps: true }), color: L.ink2, opacity: ramp(frame, 0, 12, EASE.out) } },
          __hf4.h(ShotcraftMark, { size: 38, tone: "light", style: { marginTop: -2 } }),
          __hf4.h("span", { style: { fontFamily: BRAND.font, fontWeight: 700, textTransform: "none", letterSpacing: "0.03em", color: INK } }, BRAND.name),
          __hf4.h(
            "span",
            null,
            __hf4.h("span", { style: { color: L.ink3 } }, "·"),
            " Renders ",
            __hf4.h("span", { style: { color: L.ink3 } }, "· FY2026")
          )
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: M - 6, top: 140, ...type(124, 850), color: INK } },
          __hf4.h(TextReveal, { text: "Monthly renders", by: "word", variant: "rise", start: 2, each: 18, gap: 5 })
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", right: 1920 - 1824, top: 92, textAlign: "right", opacity: ramp(frame, 6, 14, EASE.out) } },
          __hf4.h("div", { style: { ...type(32, 650, { caps: true }), color: totalP > 0.5 ? ACC : L.ink2 } }, "FY total")
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            right: 1920 - 1824,
            top: 140,
            ...type(124, 850),
            textAlign: "right",
            color: totalP > 0.5 ? ACC : INK,
            transform: `translateY(${kpiKick.toFixed(2)}px)`,
            opacity: ramp(frame, 8, 14, EASE.out)
          } },
          Math.round(mix(493, 833, totalP)),
          "k"
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, transform: `translateY(${kick.toFixed(2)}px)` } },
          __hf4.h("div", { style: { position: "absolute", left: M, top: BASE - 48, width: 200, ...type(32, 500), color: L.ink2, opacity: rule(4) } }, "0"),
          OLD.map((v, i) => {
            const sw = ramp(frame, BEAT + (3 - i) * 2, 12, EASE.snappy);
            const top = i === 3;
            return __hf4.h(
              "div",
              { key: i, style: { position: "absolute", left: M, top: tickY(i) - 48, width: 200, height: 40, opacity: rule(4 + i * 2) } },
              __hf4.h("div", { style: {
                position: "absolute",
                inset: 0,
                ...type(32, top ? mix(500, 750, warn) : 500),
                color: top && warn > 0.02 ? ACC : L.ink2,
                opacity: 1 - sw,
                transform: `translateY(${(sw * 46).toFixed(2)}px)`,
                filter: sw > 0.02 && sw < 0.98 ? `blur(${(Math.sin(Math.PI * sw) * 3).toFixed(2)}px)` : void 0
              } }, v),
              __hf4.h("div", { style: {
                position: "absolute",
                inset: 0,
                ...type(32, 500),
                color: L.ink2,
                opacity: sw,
                transform: `translateY(${((sw - 1) * 46).toFixed(2)}px)`,
                filter: sw > 0.02 && sw < 0.98 ? `blur(${(Math.sin(Math.PI * sw) * 3).toFixed(2)}px)` : void 0
              } }, NEW[i])
            );
          }),
          MONTHS.map((m, i) => __hf4.h("div", { key: m, style: {
            position: "absolute",
            left: xOf(i) - 50,
            top: BASE + 22,
            width: 100,
            textAlign: "center",
            ...type(32, i === N - 1 && shockOn ? 750 : 500),
            color: i === N - 1 && shockOn ? ACC : L.ink2,
            opacity: ramp(frame, 6 + i, 12, EASE.out)
          } }, m)),
          __hf4.h(
            "svg",
            { width: 1920, height: 1080, style: { position: "absolute", inset: 0, overflow: "visible" } },
            __hf4.h(
              "defs",
              null,
              __hf4.h(
                "pattern",
                { id: "arsHatch", width: 12, height: 12, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" },
                __hf4.h("line", { x1: 0, y1: 0, x2: 0, y2: 12, stroke: INK, strokeOpacity: 0.16, strokeWidth: 2 })
              ),
              __hf4.h(
                "filter",
                { id: "arsGlow", x: "-50%", y: "-50%", width: "200%", height: "200%" },
                __hf4.h("feGaussianBlur", { stdDeviation: "10" })
              )
            ),
            [0, 1, 2].map((i) => __hf4.h("line", { key: `g${i}`, x1: M, x2: mix(M, 1824, rule(2 + i * 2)), y1: tickY(i), y2: tickY(i), stroke: INK, strokeOpacity: 0.14, strokeWidth: 1.5 })),
            [0, 1, 2, 3].map((k) => {
              const d = ramp(frame, BEAT + 1 + k * 2, 12, EASE.snappy);
              const y = BASE - (2 * k + 1) / 8 * PH;
              return d > 0 ? __hf4.h("line", { key: `d${k}`, x1: M, x2: mix(M, 1824, d), y1: y, y2: y, stroke: INK, strokeOpacity: 0.08, strokeWidth: 1.5, strokeDasharray: "2 8" }) : null;
            }),
            areaD && __hf4.h("path", { d: areaD, fill: "url(#arsHatch)" }),
            __hf4.h("line", { x1: M, x2: mix(M, 1824, rule(0)), y1: BASE, y2: BASE, stroke: INK, strokeWidth: 3 }),
            (() => {
              const c = warn > 0.02 ? ACC : INK;
              const xr = mix(M, 1824, rule(2));
              const gap = 26 * crack;
              const op = 0.85 + 0.15 * warn;
              if (crack <= 1e-3)
                return __hf4.h("line", { x1: M, x2: xr, y1: CEIL, y2: CEIL, stroke: c, strokeOpacity: op, strokeWidth: 3 });
              return __hf4.h(
                __hf4.Fragment,
                null,
                __hf4.h("line", { x1: M, x2: crossX - gap, y1: CEIL, y2: CEIL, stroke: c, strokeOpacity: op, strokeWidth: 3 }),
                __hf4.h("line", { x1: crossX + gap, x2: xr, y1: CEIL, y2: CEIL, stroke: c, strokeOpacity: op, strokeWidth: 3 })
              );
            })(),
            shard(0),
            shard(1),
            shard(2),
            lineD && __hf4.h("path", { d: lineD, fill: "none", stroke: INK, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" }),
            pts.map(([x, y], i) => i < pts.length - (drawT < N - 2 ? 1 : 0) ? __hf4.h("circle", { key: i, cx: x, cy: y, r: 6, fill: L.bg[0], stroke: INK, strokeWidth: 3.5 }) : null),
            frame >= DRAW0 && frame < DRAW1 + 1 && pts.length > 0 && __hf4.h("circle", { cx: pts[pts.length - 1][0], cy: pts[pts.length - 1][1], r: 9, fill: INK }),
            frame >= WARN && frame < SHOCK0 + 6 && (() => {
              const t = ramp(frame, WARN, 16, EASE.out);
              return __hf4.h("circle", { cx: nx, cy: ny, r: mix(10, 46, t), fill: "none", stroke: ACC, strokeWidth: 3, opacity: 0.7 * (1 - t) });
            })(),
            shockOn && __hf4.h(
              __hf4.Fragment,
              null,
              hang > 0.01 && __hf4.h("line", { x1: nx, y1: ny, x2: hx, y2: hy, stroke: ACC, strokeWidth: shockW + 16, strokeLinecap: "round", opacity: 0.35 * hang, filter: "url(#arsGlow)" }),
              __hf4.h("line", { x1: nx, y1: ny, x2: hx, y2: hy, stroke: ACC, strokeWidth: shockW, strokeLinecap: "round" }),
              markS <= 0 && __hf4.h("circle", { cx: hx, cy: hy, r: 12, fill: L.bg[0], stroke: ACC, strokeWidth: 5 })
            ),
            pierced && sinceP < 10 && __hf4.h("circle", { cx: crossX, cy: CEIL, r: mix(8, 70, ramp(frame, PIERCE, 10, EASE.out)), fill: "none", stroke: ACC, strokeWidth: 2.5, opacity: 0.8 * (1 - ramp(frame, PIERCE, 10, EASE.out)) }),
            markS > 0 && __hf4.h(
              __hf4.Fragment,
              null,
              ripple < 1 && __hf4.h("circle", { cx: hx, cy: hy, r: mix(16, 64, ripple), fill: "none", stroke: ACC, strokeWidth: 3, opacity: 0.6 * (1 - ripple) }),
              __hf4.h("circle", { cx: hx, cy: hy, r: 15 * markS, fill: ACC, stroke: L.bg[0], strokeWidth: 5 * markS })
            )
          ),
          valS > 0 && __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: hx - 40 - 330,
              top: hy - 70,
              width: 330,
              height: 140,
              transform: `scale(${valS.toFixed(4)})`,
              transformOrigin: "100% 50%",
              opacity: Math.min(1, valS * 1.6)
            } },
            __hf4.h(
              "div",
              { style: {
                position: "absolute",
                inset: 0,
                background: ACC,
                borderRadius: 6,
                color: L.onAccent,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                paddingLeft: 30,
                boxShadow: `0 18px 40px -12px ${alpha(L.shadow, 0.45)}`
              } },
              __hf4.h("div", { style: { ...type(76, 850) } }, "340k"),
              __hf4.h("div", { style: { ...type(32, 600), opacity: 0.9 * ramp(frame, MARK + 10, 10, EASE.out), marginTop: 4 } }, "▲ 372% vs Nov")
            ),
            __hf4.h("div", { style: { position: "absolute", right: -10, top: 60, width: 20, height: 20, background: ACC, transform: "rotate(45deg)" } })
          )
        )
      )
    );
  };

  window.HFScene = AxisRescaleShockV2;
})();
