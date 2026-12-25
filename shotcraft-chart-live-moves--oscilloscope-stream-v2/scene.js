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
  var OSCILLOSCOPE_STREAM_V2_DURATION = 165;
  var L = LOOKS.midnight;
  var TRACE = L.accent;
  var HOT = "#ff6b5b";
  var PX = 96;
  var PW = 1728;
  var PY = 404;
  var PH = 520;
  var HEAD = Math.round(PW * 0.86);
  var SPEED = 8;
  var FREEZE0 = 104;
  var FREEZE1 = 118;
  var OFFSET = 1400;
  var worldAt = (f) => {
    if (f <= FREEZE0)
      return OFFSET + f * SPEED;
    const brake = SPEED * (FREEZE1 - FREEZE0) / 3;
    return OFFSET + FREEZE0 * SPEED + brake * ramp(f, FREEZE0, FREEZE1 - FREEZE0, (x) => 1 - Math.pow(1 - x, 3));
  };
  var S0 = OFFSET + 46 * SPEED;
  var SW = 176;
  var SC = S0 + SW * 0.5;
  var gauss = (x, c, w) => Math.exp(-Math.pow((x - c) / w, 2));
  var bump = (x) => 2.2 * gauss(x, SC, 26) + 0.45 * gauss(x, SC - 62, 18) + 0.6 * gauss(x, SC + 48, 20);
  var burstK = (x) => Math.min(1, bump(x) / 2.2);
  var wave = (x) => 0.34 * Math.sin(x * 0.019) + 0.27 * Math.sin(x * 0.047 + 1.7) + 0.18 * Math.sin(x * 0.011 + 4.2) + 0.11 * Math.sin(x * 0.083 + 2.3);
  var inSpike = (x) => gauss(x, SC, SW * 0.45);
  var signal = (x) => wave(x) * (1 + 0.6 * inSpike(x)) + bump(x);
  var valueOf = (x) => 1350 + signal(x) * 560;
  var MAXV = 3e3;
  var yOf = (x) => PH - valueOf(x) / MAXV * PH;
  var PEAK_X = (() => {
    let best = S0;
    for (let x = S0; x <= S0 + SW; x += 0.5)
      if (signal(x) > signal(best))
        best = x;
    return best;
  })();
  var fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  var hexMix = (a, b, t) => {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a);
    const B = p(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
  };
  var OscilloscopeStreamV2 = () => {
    const frame = useCurrentFrame3();
    const T = worldAt(frame);
    const worldOf = (px) => T - (HEAD - px);
    const STEP = 4;
    const pts = [];
    for (let px = 0; px <= HEAD; px += STEP)
      pts.push([px, yOf(worldOf(px)), worldOf(px)]);
    if (pts[pts.length - 1][0] !== HEAD)
      pts.push([HEAD, yOf(T), T]);
    const toD = (a) => a.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const lineD = toD(pts);
    const areaD = `${lineD} L${HEAD},${PH} L0,${PH} Z`;
    const spike = pts.filter(([, , w]) => w >= S0 + 10 && w <= Math.min(T, S0 + SW - 10));
    const spikeD = spike.length > 1 ? toD(spike) : "";
    const headY = yOf(T);
    const freshD = toD(pts.filter(([x]) => x >= HEAD - 284));
    const held = worldAt(Math.floor(frame / 3) * 3);
    const spikeK = Math.max(burstK(T), 0.8 * burstK(T - 30), 0.5 * burstK(T - 60));
    const hot = EASE.out(Math.min(1, spikeK * 1.6));
    const readScale = 1 + 0.08 * spikeK;
    const p99 = Math.round(42 + 84 * spikeK + 2 * Math.sin(frame / 5));
    const errRate = (0.02 + 0.12 * spikeK).toFixed(2);
    const live = 1 - ramp(frame, FREEZE0, FREEZE1 - FREEZE0, EASE.out);
    const pulse = 0.5 + 0.5 * Math.cos(frame / 24 * Math.PI * 2);
    const peakPx = HEAD - (T - PEAK_X);
    const peakY = yOf(PEAK_X);
    const passF = (PEAK_X - OFFSET) / SPEED;
    const tagIn = ramp(frame, passF + 3, 14, EASE.overshoot);
    const on = ramp(frame, 0, 16, EASE.snappy);
    const headIn = ramp(frame, 2, 16, EASE.out);
    const push = ramp(frame, FREEZE1 - 4, 165 - FREEZE1 + 4, EASE.smooth);
    const cam = mix(1, 1.025, push);
    const camOX = PX + mix(HEAD, peakPx, 0.6);
    const camOY = PY + PH * 0.45;
    const gridV = 12;
    const gridH = 6;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], overflow: "hidden" } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.62, y: 0.55 }, fill: { x: 0.08, y: 0.1 }, intensity: 0.8, breathe: 0.4 }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${cam.toFixed(5)})`, transformOrigin: `${camOX}px ${camOY}px` } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: PX, top: 92, display: "flex", alignItems: "center", gap: 22, opacity: headIn } },
          __hf4.h(
            "span",
            { style: { display: "flex", alignItems: "center", gap: 12 } },
            __hf4.h(ShotcraftMark, { size: 40, tone: "dark" }),
            __hf4.h("span", { style: { ...type(32, 700), fontFamily: BRAND.font, letterSpacing: "0.03em", color: L.ink } }, BRAND.name)
          ),
          __hf4.h("span", { style: { ...type(32, 500, { caps: true }), color: L.ink3 } }, "render-farm · prod · fps"),
          __hf4.h(
            "span",
            { style: {
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 16px 6px 12px",
              borderRadius: 99,
              background: live > 0.5 ? alpha(L.accent2, 0.12) : alpha("#ffffff", 0.06),
              border: `1px solid ${live > 0.5 ? alpha(L.accent2, 0.35) : alpha("#ffffff", 0.12)}`,
              ...type(26, 750, { caps: true }),
              color: live > 0.5 ? L.accent2 : L.ink3
            } },
            __hf4.h("span", { style: {
              width: 12,
              height: 12,
              borderRadius: 6,
              background: live > 0.5 ? L.accent2 : L.ink3,
              boxShadow: live > 0.5 ? `0 0 0 ${(3 + 5 * pulse).toFixed(1)}px ${alpha(L.accent2, 0.25 * (1 - pulse))}` : "none"
            } }),
            live > 0.5 ? "Live" : "Paused"
          )
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: PX - 8,
            top: 140,
            display: "flex",
            alignItems: "baseline",
            gap: 22,
            transform: `scale(${readScale.toFixed(4)})`,
            transformOrigin: "left bottom",
            opacity: headIn
          } },
          __hf4.h("span", { style: {
            ...type(176, 700),
            color: hexMix("#f2f5ff", HOT, hot),
            textShadow: hot > 0.02 ? `0 0 40px ${alpha(HOT, 0.35 * hot)}` : void 0
          } }, fmt(valueOf(held))),
          __hf4.h("span", { style: { ...type(48, 500), color: hexMix("#a9b4d0", HOT, hot) } }, "fps")
        ),
        __hf4.h("div", { style: { position: "absolute", right: 1920 - PX - PW, top: 150, display: "flex", gap: 72, opacity: ramp(frame, 6, 14, EASE.out) } }, [
          { k: "p99 frame time", v: `${p99}`, u: "ms", hotK: hot },
          { k: "Failed jobs", v: errRate, u: "%", hotK: hot * 0.8 }
        ].map((s) => __hf4.h(
          "div",
          { key: s.k, style: { textAlign: "right" } },
          __hf4.h("div", { style: { ...type(32, 500), color: L.ink3 } }, s.k),
          __hf4.h(
            "div",
            { style: { marginTop: 8 } },
            __hf4.h("span", { style: { ...type(84, 650), color: hexMix("#f2f5ff", HOT, s.hotK) } }, s.v),
            __hf4.h("span", { style: { ...type(36, 500), color: L.ink2, marginLeft: 8 } }, s.u)
          )
        ))),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: PX, top: PY, width: PW, height: PH } },
          __hf4.h(
            "svg",
            { width: PW, height: PH + 80, style: { position: "absolute", left: 0, top: 0, overflow: "visible" } },
            __hf4.h(
              "defs",
              null,
              __hf4.h(
                "linearGradient",
                { id: "osArea", x1: "0", y1: "0", x2: "0", y2: PH, gradientUnits: "userSpaceOnUse" },
                __hf4.h("stop", { offset: "0", stopColor: TRACE, stopOpacity: 0.3 }),
                __hf4.h("stop", { offset: "1", stopColor: TRACE, stopOpacity: 0 })
              ),
              __hf4.h(
                "linearGradient",
                { id: "osFade", x1: "0", y1: "0", x2: PW, y2: "0", gradientUnits: "userSpaceOnUse" },
                __hf4.h("stop", { offset: "0", stopColor: "#fff", stopOpacity: 0 }),
                __hf4.h("stop", { offset: "0.14", stopColor: "#fff", stopOpacity: 1 }),
                __hf4.h("stop", { offset: "1", stopColor: "#fff", stopOpacity: 1 })
              ),
              __hf4.h(
                "mask",
                { id: "osMask", maskUnits: "userSpaceOnUse", x: -20, y: -200, width: PW + 40, height: PH + 300 },
                __hf4.h("rect", { x: -20, y: -200, width: PW + 40, height: PH + 300, fill: "url(#osFade)" })
              ),
              __hf4.h(
                "filter",
                { id: "osGlowA", x: "-10%", y: "-30%", width: "120%", height: "160%" },
                __hf4.h("feGaussianBlur", { stdDeviation: "5" })
              ),
              __hf4.h(
                "filter",
                { id: "osGlowB", x: "-10%", y: "-40%", width: "120%", height: "180%" },
                __hf4.h("feGaussianBlur", { stdDeviation: "16" })
              ),
              __hf4.h(
                "radialGradient",
                { id: "osHead" },
                __hf4.h("stop", { offset: "0", stopColor: "#ffffff", stopOpacity: 1 }),
                __hf4.h("stop", { offset: "0.25", stopColor: hexMix("#5b8cff", HOT, hot), stopOpacity: 0.8 }),
                __hf4.h("stop", { offset: "1", stopColor: hexMix("#5b8cff", HOT, hot), stopOpacity: 0 })
              ),
              __hf4.h(
                "linearGradient",
                { id: "osFresh", x1: HEAD - 280, y1: "0", x2: HEAD, y2: "0", gradientUnits: "userSpaceOnUse" },
                __hf4.h("stop", { offset: "0", stopColor: "#ffffff", stopOpacity: 0 }),
                __hf4.h("stop", { offset: "1", stopColor: "#ffffff", stopOpacity: 0.95 })
              )
            ),
            __hf4.h(
              "g",
              { opacity: on },
              Array.from({ length: gridV + 1 }, (_, i) => {
                const x = i / gridV * PW;
                const reach = PH / 2 * on;
                return __hf4.h("line", { key: `v${i}`, x1: x, x2: x, y1: PH / 2 - reach, y2: PH / 2 + reach, stroke: L.accent, strokeOpacity: i === 0 || i === gridV ? 0.22 : 0.1, strokeWidth: 1.2 });
              }),
              Array.from({ length: gridH + 1 }, (_, i) => {
                const y = i / gridH * PH;
                const reach = PW / 2 * on;
                return __hf4.h("line", { key: `h${i}`, x1: PW / 2 - reach, x2: PW / 2 + reach, y1: y, y2: y, stroke: L.accent, strokeOpacity: i === 0 || i === gridH ? 0.22 : 0.1, strokeWidth: 1.2 });
              }),
              Array.from({ length: gridV * 5 + 1 }, (_, i) => __hf4.h("line", { key: `tk${i}`, x1: i / (gridV * 5) * PW, x2: i / (gridV * 5) * PW, y1: PH / 2 - (i % 5 ? 5 : 10), y2: PH / 2 + (i % 5 ? 5 : 10), stroke: L.accent, strokeOpacity: 0.28, strokeWidth: 1.2 }))
            ),
            __hf4.h(
              "g",
              { mask: "url(#osMask)" },
              __hf4.h("path", { d: areaD, fill: "url(#osArea)" }),
              __hf4.h("path", { d: lineD, fill: "none", stroke: TRACE, strokeWidth: 10, opacity: 0.5, filter: "url(#osGlowB)" }),
              __hf4.h("path", { d: lineD, fill: "none", stroke: TRACE, strokeWidth: 5, opacity: 0.75, filter: "url(#osGlowA)" }),
              __hf4.h("path", { d: lineD, fill: "none", stroke: "#cfdcff", strokeWidth: 3.5, strokeLinejoin: "round", strokeLinecap: "round" }),
              __hf4.h("path", { d: freshD, fill: "none", stroke: "url(#osFresh)", strokeWidth: 4.5, strokeLinejoin: "round", strokeLinecap: "round", opacity: 0.4 + 0.6 * live }),
              spikeD && __hf4.h(
                __hf4.Fragment,
                null,
                __hf4.h("path", { d: spikeD, fill: "none", stroke: HOT, strokeWidth: 14, opacity: 0.55, filter: "url(#osGlowB)" }),
                __hf4.h("path", { d: spikeD, fill: "none", stroke: HOT, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" })
              )
            ),
            __hf4.h("line", { x1: HEAD, x2: HEAD, y1: 0, y2: PH, stroke: hexMix("#5b8cff", HOT, hot), strokeOpacity: 0.45 * live + 0.12, strokeWidth: 1.5 }),
            __hf4.h("line", { x1: HEAD, x2: PW, y1: headY, y2: headY, stroke: hexMix("#cfdcff", HOT, hot), strokeOpacity: 0.4, strokeWidth: 1.5, strokeDasharray: "4 6" }),
            __hf4.h("circle", { cx: HEAD, cy: headY, r: 70, fill: "url(#osHead)", opacity: 0.55 * live }),
            __hf4.h("circle", { cx: HEAD, cy: headY, r: 9, fill: hexMix("#ffffff", HOT, hot * 0.6), stroke: L.bg[1], strokeWidth: 3 }),
            tagIn > 0 && peakPx > 40 && __hf4.h(
              "g",
              { opacity: Math.min(1, tagIn * 1.5) },
              __hf4.h("line", { x1: peakPx, x2: peakPx, y1: peakY + 14, y2: PH, stroke: HOT, strokeOpacity: 0.5, strokeWidth: 1.5, strokeDasharray: "3 5" }),
              __hf4.h("circle", { cx: peakPx, cy: peakY, r: 9 * tagIn, fill: HOT, stroke: L.bg[1], strokeWidth: 3 })
            ),
            ["−50s", "−40s", "−30s", "−20s", "−10s", "now"].map((t, i) => __hf4.h("text", { key: t, x: HEAD * (i + 1) / 6, y: PH + 52, textAnchor: "middle", fill: i === 5 ? L.ink2 : L.ink3, style: { ...type(32, 500), fontFamily: FONT.sans }, opacity: headIn }, t))
          ),
          ["3k", "2k", "1k"].map((t, i) => __hf4.h("div", { key: t, style: { position: "absolute", left: 14, top: i * 2 * PH / 6 + 8, ...type(28, 600), color: L.ink3, opacity: on } }, t)),
          tagIn > 0 && peakPx > 40 && __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: peakPx + 22,
              top: peakY - 36,
              height: 72,
              padding: "0 26px 0 20px",
              display: "flex",
              alignItems: "center",
              gap: 14,
              borderRadius: 14,
              whiteSpace: "nowrap",
              background: `linear-gradient(180deg, ${alpha(HOT, 0.22)}, ${alpha(HOT, 0.12)})`,
              border: `1px solid ${alpha(HOT, 0.55)}`,
              boxShadow: `0 16px 40px -10px ${alpha("#000000", 0.6)}`,
              transform: `scale(${tagIn.toFixed(4)})`,
              transformOrigin: "0% 50%",
              opacity: Math.min(1, tagIn * 1.5)
            } },
            __hf4.h("span", { style: { ...type(32, 800, { caps: true }), color: HOT } }, "Burst"),
            __hf4.h(
              "span",
              { style: { ...type(32, 600), color: "#ffe3de" } },
              fmt(valueOf(PEAK_X)),
              " fps"
            )
          )
        )
      )
    );
  };

  window.HFScene = OscilloscopeStreamV2;
})();
