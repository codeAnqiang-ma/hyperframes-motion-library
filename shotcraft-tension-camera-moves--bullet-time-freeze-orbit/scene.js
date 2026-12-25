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
  var BULLET_TIME_FREEZE_ORBIT_DURATION = 170;
  var L = LOOKS.midnight;
  var PANEL = { w: 1180, h: 640 };
  var CH = { x: 90, y: 250, w: 1e3, h: 300 };
  var BARS = [0.46, 0.58, 0.52, 0.7, 0.64, 0.82, 1];
  var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var BAR_W = 96;
  var BAR_GAP = (CH.w - BARS.length * BAR_W) / (BARS.length - 1);
  var GROW = 40;
  var startOf = (i) => 2 + i * 5;
  var TOTAL = 184920;
  var hash2 = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var speedAt = (f) => f < 40 ? 1 : f < 48 ? 1 - EASE.smooth((f - 40) / 8) : f < 100 ? 0 : f < 108 ? EASE.smooth((f - 100) / 8) : 1;
  var EFF = (() => {
    const out = [0];
    let e = 0;
    for (let f = 0; f < 200; f++) {
      for (let s = 0; s < 4; s++)
        e += speedAt(f + (s + 0.5) / 4) / 4;
      out.push(e);
    }
    return out;
  })();
  var effAt = (f) => {
    const i = Math.max(0, Math.min(EFF.length - 2, Math.floor(f)));
    return mix(EFF[i], EFF[i + 1], f - i);
  };
  var growth = (i, e) => ramp(e, startOf(i), GROW, EASE.swift);
  var barTop = (i, e) => CH.y + CH.h - CH.h * BARS[i] * growth(i, e);
  var barCx = (i) => CH.x + i * (BAR_W + BAR_GAP) + BAR_W / 2;
  var SPARKS = BARS.flatMap((_, i) => Array.from({ length: 20 }, (_2, k) => {
    const r = (n) => hash2(i * 97.1 + k * 13.7 + n);
    return {
      bar: i,
      born: startOf(i) + 1 + k * 1.9 + r(1) * 2,
      dx: (r(2) - 0.5) * BAR_W * 1.1,
      vx: (r(3) - 0.5) * 5,
      v0: 12 + r(4) * 14,
      tau: 8 + r(5) * 9,
      z: (r(6) - 0.35) * 900,
      size: 4 + r(7) * 7,
      life: 30 + r(8) * 22,
      hot: r(9) < 0.35
    };
  }));
  var valueAt = (e) => TOTAL * ramp(e, 4, 68, EASE.out);
  var digitPos = (v, k) => {
    const p10 = Math.pow(10, k);
    if (k === 0)
      return v % 10;
    const d = Math.floor(v / p10) % 10;
    const lower = v % p10;
    return d + Math.min(1, Math.max(0, lower - (p10 - 1)));
  };
  var STRIP = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
  var Odometer = ({ e }) => {
    const v = valueAt(e);
    const v2 = valueAt(e + 0.5);
    const v1 = valueAt(e - 0.5);
    const cols = 6;
    return __hf4.h("div", { style: { display: "flex", ...type(112, 700), letterSpacing: 0, color: L.ink, lineHeight: 1 } }, Array.from({ length: cols }, (_, ci) => {
      const k = cols - 1 - ci;
      const pos = digitPos(v, k);
      const speed = Math.abs(digitPos(v2, k) - digitPos(v1, k));
      const sp = speed > 5 ? 10 - speed : speed;
      const blur = Math.min(9, sp * 112 * 0.1);
      const lit = v >= Math.pow(10, k) || k === 0;
      return __hf4.h(
        React4.Fragment,
        { key: ci },
        ci === 3 && __hf4.h("span", { style: { width: "0.28em", textAlign: "center", color: lit ? L.ink2 : L.ink3 } }, ","),
        __hf4.h(
          "div",
          { style: {
            position: "relative",
            width: "0.62em",
            height: "1.24em",
            margin: "-0.12em 0",
            overflow: "hidden",
            // 滚轮窗口上下渐隐：冻住的模糊数字带不留硬边
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%)",
            maskImage: "linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%)"
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            left: 0,
            top: "0.12em",
            width: "100%",
            transform: `translateY(${(-pos).toFixed(4)}em)`,
            filter: blur > 0.3 ? `blur(${(blur * 0.35).toFixed(2)}px)` : void 0,
            color: lit ? L.ink : L.ink3
          } }, STRIP.map((c, i) => __hf4.h("div", { key: i, style: { height: "1em", textAlign: "center", opacity: blur > 0.3 ? 1 - Math.min(0.45, blur / 30) : 1 } }, c)))
        )
      );
    }));
  };
  var BulletTimeFreezeOrbit = () => {
    const frame = useCurrentFrame3();
    const e = effAt(frame);
    const frozen = 1 - speedAt(frame);
    const out = ramp(frame, 46, 26, EASE.smooth);
    const back = ramp(frame, 84, 22, EASE.swift);
    const drift = ramp(frame, 72, 12, EASE.linear);
    const orbit = out * (1 - back);
    const ry = -52 * out * (1 - back) - 3 * drift * (1 - back);
    const rx = -3 - 6 * orbit;
    const dolly = 160 * orbit;
    const breathe = 1 + 0.05 * Math.sin(frame / 26);
    const chill = ramp(frame, 40, 10, EASE.out) * (1 - ramp(frame, 98, 12, EASE.smooth));
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden", fontFamily: FONT.sans } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: 0.04 }, fill: { x: 0.5, y: 1 }, breathe: 0.5, intensity: 1 + 0.25 * chill }),
      __hf4.h(
        AbsoluteFill,
        { style: { perspective: 1800, perspectiveOrigin: "50% 46%" } },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 960,
            top: 520,
            width: 0,
            height: 0,
            transformStyle: "preserve-3d",
            transform: `translateZ(${dolly.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            left: -2600,
            top: -1500,
            width: 5200,
            height: 3e3,
            transform: "translateZ(-1200px)",
            backgroundImage: `radial-gradient(circle at 3px 3px, ${alpha(L.accent, 0.35)} 2px, transparent 3px)`,
            backgroundSize: "64px 64px",
            WebkitMaskImage: "radial-gradient(ellipse 40% 42% at 50% 50%, #000 0%, transparent 100%)",
            maskImage: "radial-gradient(ellipse 40% 42% at 50% 50%, #000 0%, transparent 100%)",
            opacity: 0.55
          } }),
          __hf4.h("div", { style: {
            position: "absolute",
            left: -1800,
            top: PANEL.h / 2 + 70 - 1800,
            width: 3600,
            height: 3600,
            transform: "rotateX(90deg)",
            backgroundImage: `radial-gradient(ellipse 22% 14% at 50% 50%, ${alpha(L.accent, 0.32)} 0%, transparent 100%),linear-gradient(${alpha(L.accent, 0.22)} 2px, transparent 2px), linear-gradient(90deg, ${alpha(L.accent, 0.22)} 2px, transparent 2px)`,
            backgroundSize: "100% 100%, 120px 120px, 120px 120px",
            backgroundPosition: "0 0, -1px -1px, -1px -1px",
            WebkitMaskImage: "radial-gradient(circle at 50% 50%, #000 0%, transparent 46%)",
            maskImage: "radial-gradient(circle at 50% 50%, #000 0%, transparent 46%)"
          } }),
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: -PANEL.w / 2,
              top: -PANEL.h / 2,
              width: PANEL.w,
              height: PANEL.h,
              boxSizing: "border-box",
              borderRadius: 32,
              overflow: "hidden",
              background: `linear-gradient(180deg, ${alpha("#1a2440", 0.94)} 0%, ${alpha(L.surface, 0.96)} 100%)`,
              border: `1.5px solid ${alpha("#a0beff", 0.18)}`,
              boxShadow: `inset 0 1.5px 0 ${alpha("#ffffff", 0.12)}, 0 50px 120px -30px ${alpha("#000208", 0.9)}`
            } },
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 64, top: 52 } },
              __hf4.h(
                "div",
                { style: { display: "flex", alignItems: "center", gap: 12 } },
                __hf4.h(ShotcraftMark, { size: 40, tone: "dark", style: { margin: "-6px -2px -6px -5px" } }),
                __hf4.h("div", { style: { ...type(26, 650, { caps: true }), letterSpacing: "0.2em", color: L.accent } }, "Render farm · promo")
              ),
              __hf4.h("div", { style: { ...type(52, 700), color: L.ink, marginTop: 14 } }, "Frames rendered")
            ),
            __hf4.h(
              "div",
              { style: { position: "absolute", right: 64, top: 46 } },
              __hf4.h(Odometer, { e })
            ),
            [0, 1, 2, 3].map((g) => __hf4.h("div", { key: g, style: { position: "absolute", left: CH.x, width: CH.w, top: CH.y + CH.h / 3 * g, height: 1, background: g === 3 ? alpha(L.ink, 0.25) : L.line } })),
            BARS.map((b, i) => {
              const top = barTop(i, e);
              const hgt = CH.y + CH.h - top;
              const hero = i === BARS.length - 1;
              const lk = springAt(e, startOf(i) + GROW - 2, { damping: 15, stiffness: 200 });
              return __hf4.h(
                React4.Fragment,
                { key: i },
                __hf4.h("div", { style: {
                  position: "absolute",
                  left: barCx(i) - BAR_W / 2,
                  top,
                  width: BAR_W,
                  height: hgt,
                  borderRadius: "14px 14px 4px 4px",
                  background: hero ? `linear-gradient(180deg, #8fb0ff 0%, ${L.accent} 30%, #2f55d8 100%)` : `linear-gradient(180deg, #3a4b74 0%, #253252 100%)`,
                  boxShadow: hero ? `inset 0 2px 0 rgba(255,255,255,0.5), 0 0 40px ${alpha(L.accent, 0.55)}` : `inset 0 2px 0 rgba(255,255,255,0.18)`
                } }),
                growth(i, e) < 1 && growth(i, e) > 0 && __hf4.h("div", { style: { position: "absolute", left: barCx(i) - BAR_W / 2 - 6, top: top - 3, width: BAR_W + 12, height: 6, borderRadius: 3, background: "#dfe8ff", boxShadow: `0 0 18px ${alpha(L.accent, 0.9)}` } }),
                __hf4.h(
                  "div",
                  { style: {
                    position: "absolute",
                    left: barCx(i) - 80,
                    width: 160,
                    top: CH.y + CH.h - CH.h * b - 54,
                    textAlign: "center",
                    ...type(36, 700),
                    color: hero ? "#bcd0ff" : L.ink2,
                    opacity: Math.min(1, lk * 1.4),
                    transform: `translateY(${((1 - lk) * 14).toFixed(2)}px) scale(${(0.8 + 0.2 * lk).toFixed(3)})`
                  } },
                  Math.round(b * 31.4),
                  "k"
                ),
                __hf4.h("div", { style: { position: "absolute", left: barCx(i) - 80, width: 160, top: CH.y + CH.h + 18, textAlign: "center", ...type(26, 550), color: hero ? L.ink : L.ink3 } }, DAYS[i])
              );
            }),
            __hf4.h("div", { style: {
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              opacity: 0.5 * orbit,
              background: `linear-gradient(105deg, transparent ${(30 + 50 * orbit).toFixed(1)}%, ${alpha("#cfdcff", 0.16)} ${(45 + 50 * orbit).toFixed(1)}%, transparent ${(60 + 50 * orbit).toFixed(1)}%)`
            } })
          ),
          SPARKS.map((s, idx) => {
            const age = e - s.born;
            if (age < 0 || age > s.life)
              return null;
            const birthTop = barTop(s.bar, s.born);
            const k = 1 - Math.exp(-age / s.tau);
            const x = barCx(s.bar) + s.dx + s.vx * age - PANEL.w / 2;
            const y = birthTop - s.v0 * s.tau * k - PANEL.h / 2;
            const z = s.z * k;
            const v = s.v0 * Math.exp(-age / s.tau);
            const len = s.size + v * 3.2;
            const fade = Math.min(1, age / 3) * (1 - Math.pow(age / s.life, 2));
            const c = s.hot ? "#ffffff" : "#9cb8ff";
            return __hf4.h("div", { key: idx, style: {
              position: "absolute",
              left: x - s.size / 2,
              top: y,
              width: s.size,
              height: len,
              borderRadius: s.size,
              transform: `translateZ(${z.toFixed(1)}px)`,
              background: `linear-gradient(180deg, ${c} 0%, ${alpha(c, 0)} 100%)`,
              boxShadow: `0 0 ${(s.size * 2).toFixed(1)}px ${alpha(L.accent, 0.8)}`,
              opacity: fade * (0.85 + 0.15 * breathe)
            } });
          })
        )
      ),
      frozen > 1e-3 || chill > 1e-3 ? __hf4.h(AbsoluteFill, { style: {
        pointerEvents: "none",
        opacity: chill,
        background: `radial-gradient(ellipse 64% 64% at 50% 48%, ${alpha("#050a1c", 0)} 50%, ${alpha("#050a1c", 0.55)} 100%)`
      } }) : null
    );
  };

  window.HFScene = BulletTimeFreezeOrbit;
})();
