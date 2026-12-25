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
  var r1 = (x) => Math.round(x * 10) / 10;
  var softShadow = (elevation, opts = {}) => {
    const e = Math.max(0, elevation);
    const c = rgb(opts.color ?? "#10121a");
    const s = opts.strength ?? 1;
    const contactA = 0.12 * s / (1 + e / 24);
    const ambientA = (0.08 + Math.min(e, 64) / 64 * 0.22) * s;
    return `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), 0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`;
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
  var CameraMotionBlur = __hf4.CameraMotionBlur;
  var CRANE_RISE_REVEAL_DURATION = 165;
  var L = LOOKS.porcelain;
  var HOLD = 24;
  var MOVE_END = 126;
  var BLUR_END = 64;
  var FLIP = 134;
  var crane = bezier(0.2, 0, 0.25, 1);
  var WX = 120;
  var WY = 90;
  var WW = 1680;
  var WH = 900;
  var PAD = 48;
  var CX = WX + PAD;
  var BAR_H = 72;
  var HEAD_Y = WY + BAR_H;
  var THEAD_Y = WY + 262;
  var ROW0 = WY + 302;
  var ROW_H = 48;
  var ROWS = 12;
  var TRACK = 9;
  var rowTop = (i) => ROW0 + i * ROW_H;
  var COL = { id: 0, route: 172, carrier: 560, eta: 790, status: 930, prog: 1150, kg: 1480 };
  var S0 = 3;
  var BREATH = 0.015;
  var F0X = 441;
  var F1 = { x: 960, y: 540 };
  var camAt = (frame) => {
    const breath = ramp(frame, 0, HOLD, EASE.smooth);
    const e = crane(Math.min(1, Math.max(0, (frame - HOLD) / (MOVE_END - HOLD))));
    const s0 = S0 * (1 + BREATH * breath);
    const s = mix(s0, 1, e);
    const fy0 = WY + WH - 30 - 540 / s0;
    const fx = mix(F0X, F1.x, e);
    const fy = mix(fy0, F1.y, e);
    return { s, e, tx: 960 - fx * s, ty: 540 - fy * s, visTop: fy - 540 / s };
  };
  var ROW_TRIG = Array.from({ length: ROWS }, (_, i) => {
    if (camAt(HOLD).visTop <= rowTop(i))
      return -1;
    for (let f = HOLD; f <= MOVE_END; f++)
      if (camAt(f).visTop <= rowTop(i) + 2)
        return f;
    return MOVE_END;
  });
  var HEAD_TRIG = (() => {
    for (let f = HOLD; f <= MOVE_END; f++)
      if (camAt(f).visTop <= HEAD_Y + 60)
        return f;
    return MOVE_END;
  })();
  var DATA = [
    { id: "SH-0401", from: "Cold open", to: "Logo", carrier: "brand-ink-open", eta: "09:40", status: "delivered", prog: 1, kg: "104" },
    { id: "SH-0402", from: "Logo", to: "Hero", carrier: "text-as-mask", eta: "10:15", status: "transit", prog: 0.72, kg: "96" },
    { id: "SH-0403", from: "Hero", to: "Dashboard", carrier: "crash-zoom-punch", eta: "11:05", status: "customs", prog: 0.48, kg: "120" },
    { id: "SH-0404", from: "Dashboard", to: "Search", carrier: "cursor-flyover", eta: "11:30", status: "transit", prog: 0.61, kg: "150" },
    { id: "SH-0405", from: "Search", to: "Results", carrier: "type-and-filter", eta: "12:10", status: "loading", prog: 0.12, kg: "73" },
    { id: "SH-0406", from: "Results", to: "Detail", carrier: "steep-tilt-glide", eta: "12:45", status: "transit", prog: 0.83, kg: "180" },
    { id: "SH-0407", from: "Detail", to: "Chart", carrier: "timeline-travel", eta: "13:20", status: "delivered", prog: 1, kg: "210" },
    { id: "SH-0408", from: "Chart", to: "Voice", carrier: "voice-waveform-live", eta: "13:55", status: "transit", prog: 0.54, kg: "172" },
    { id: "SH-0409", from: "Voice", to: "Team", carrier: "spotlight-hero-card", eta: "14:05", status: "customs", prog: 0.4, kg: "140" },
    { id: "SH-0410", from: "Team", to: "Launch", carrier: "crane-rise-reveal", eta: "14:20", status: "transit", prog: 0.91, kg: "165" },
    { id: "SH-0411", from: "Launch", to: "Outro", carrier: "grain-dissolve", eta: "14:50", status: "loading", prog: 0.2, kg: "90" },
    { id: "SH-0412", from: "Outro", to: "Lockup", carrier: "neon-triple-marquee", eta: "15:30", status: "transit", prog: 0.66, kg: "120" }
  ];
  var STATUS = {
    transit: { label: "Rendering", fg: L.accent, bg: alpha(L.accent, 0.1) },
    customs: { label: "In review", fg: "#b7791f", bg: "rgba(214,158,46,0.13)" },
    delivered: { label: "Rendered", fg: "#00866f", bg: alpha(L.accent2, 0.13) },
    loading: { label: "Queued", fg: L.ink2, bg: "rgba(76,86,110,0.09)" }
  };
  var text = (size, weight, color, extra = {}) => ({
    position: "absolute",
    fontFamily: FONT.sans,
    fontSize: size,
    fontWeight: weight,
    color,
    whiteSpace: "nowrap",
    letterSpacing: size >= 40 ? "-0.03em" : "-0.01em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
    ...extra
  });
  var Pill = ({ kind, x, y, scale = 1, check = 0 }) => {
    const s = STATUS[kind];
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        left: x,
        top: y,
        height: 28,
        padding: "0 13px 0 10px",
        borderRadius: 14,
        background: s.bg,
        display: "flex",
        alignItems: "center",
        gap: 7,
        transform: `scale(${scale})`,
        transformOrigin: "0% 50%"
      } },
      kind === "delivered" && check > 0 ? __hf4.h(
        "svg",
        { width: 14, height: 14, viewBox: "0 0 14 14" },
        __hf4.h("path", { d: "M2.5 7.4 L5.6 10.2 L11.5 3.8", fill: "none", stroke: s.fg, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - check })
      ) : __hf4.h("div", { style: { width: 7, height: 7, borderRadius: 4, background: s.fg } }),
      __hf4.h("span", { style: { fontFamily: FONT.sans, fontSize: 17, fontWeight: 600, color: s.fg, letterSpacing: "-0.005em" } }, s.label)
    );
  };
  var RowView = ({ i, frame }) => {
    const r = DATA[i];
    const top = rowTop(i);
    const tracked = i === TRACK;
    const flip = tracked ? springAt(frame, FLIP, { damping: 16, stiffness: 190 }) : 0;
    const kind = tracked && frame >= FLIP + 2 ? "delivered" : r.status;
    const prog = tracked ? mix(r.prog, 1, ramp(frame, FLIP - 4, 16, EASE.out)) : r.prog;
    const pillPop = tracked && frame >= FLIP ? 0.86 + 0.14 * flip : 1;
    const check = tracked ? ramp(frame, FLIP + 4, 10, EASE.out) : 0;
    const beat = 0.5 + 0.5 * Math.sin(frame / 5.5);
    const ty = top + ROW_H / 2;
    const fg = L.ink;
    const focus = tracked ? 1 : mix(0.38, 1, ramp(frame, HOLD - 2, 28, EASE.out));
    return __hf4.h(
      "div",
      { style: { opacity: focus } },
      tracked && __hf4.h("div", { style: {
        position: "absolute",
        left: WX + 10,
        top: top + 3,
        width: WW - 20,
        height: ROW_H - 6,
        borderRadius: 12,
        background: `linear-gradient(90deg, ${alpha(L.accent, 0.11)} 0%, ${alpha(L.accent, 0.05)} 60%, ${alpha(L.accent, 0.03)} 100%)`,
        boxShadow: `inset 0 0 0 1px ${alpha(L.accent, 0.22)}`
      } }),
      !tracked && i < ROWS - 1 && i !== TRACK - 1 && __hf4.h("div", { style: { position: "absolute", left: CX, top: top + ROW_H - 0.5, width: WW - PAD * 2, height: 1, background: L.line } }),
      tracked && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("div", { style: { position: "absolute", left: CX - 26, top: ty - 5, width: 10, height: 10, borderRadius: 5, background: L.accent } }),
        __hf4.h("div", { style: {
          position: "absolute",
          left: CX - 26 - 6 * beat,
          top: ty - 5 - 6 * beat,
          width: 10 + 12 * beat,
          height: 10 + 12 * beat,
          borderRadius: 20,
          border: `1.5px solid ${alpha(L.accent, 0.5 * (1 - beat))}`
        } })
      ),
      __hf4.h("span", { style: text(20, 600, tracked ? L.accent : L.ink2, { left: CX + COL.id, top: ty - 10, fontFamily: FONT.mono, letterSpacing: "0em" }) }, r.id),
      __hf4.h(
        "span",
        { style: text(21, 600, fg, { left: CX + COL.route, top: ty - 11 }) },
        r.from,
        __hf4.h("span", { style: { color: L.ink3, fontWeight: 400 } }, "  →  "),
        r.to
      ),
      __hf4.h("span", { style: text(20, 500, L.ink2, { left: CX + COL.carrier, top: ty - 10 }) }, r.carrier),
      __hf4.h("span", { style: text(20, 500, L.ink2, { left: CX + COL.eta, top: ty - 10 }) }, r.eta),
      __hf4.h(Pill, { kind, x: CX + COL.status, y: ty - 14, scale: pillPop, check }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: CX + COL.prog, top: ty - 3, width: 260, height: 6, borderRadius: 3, background: "rgba(15,30,60,0.07)" } },
        __hf4.h("div", { style: {
          width: `${prog * 100}%`,
          height: "100%",
          borderRadius: 3,
          background: kind === "delivered" ? L.accent2 : tracked ? L.accent : alpha(L.ink, 0.32)
        } })
      ),
      __hf4.h(
        "span",
        { style: text(20, 500, L.ink2, { left: CX + COL.kg, top: ty - 10, width: 84, textAlign: "right" }) },
        r.kg,
        __hf4.h("span", { style: { color: L.ink3 } }, " f")
      )
    );
  };
  var fmt = (n) => Math.round(n).toLocaleString("en-US");
  var World = ({ frame }) => {
    const elev = mix(6, 34, ramp(frame, HOLD + 30, MOVE_END - HOLD - 20, EASE.swift));
    const kpi = 48210 * ramp(frame, HOLD + 6, MOVE_END - HOLD + 4, EASE.snappy);
    const headOn = ramp(frame, HEAD_TRIG - 8, 20, EASE.out);
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0 } },
      __hf4.h("div", { style: {
        position: "absolute",
        left: WX,
        top: WY,
        width: WW,
        height: WH,
        borderRadius: 28,
        background: L.surface,
        boxShadow: `inset 0 0 0 1px ${L.line}, ${softShadow(elev, { color: L.shadow, strength: 1.15 })}, 0 ${elev * 2}px ${elev * 4}px -${elev}px ${alpha(L.shadow, 0.14)}`
      } }),
      __hf4.h("div", { style: { position: "absolute", left: WX, top: WY, width: WW, height: BAR_H, borderBottom: `1px solid ${L.line}` } }),
      __hf4.h(ShotcraftMark, { size: 32, tone: "light", style: { position: "absolute", left: CX - 3, top: WY + 20 } }),
      __hf4.h("span", { style: text(22, 700, BRAND.ink, { left: CX + 38, top: WY + 25, fontFamily: BRAND.font, letterSpacing: "0.02em" }) }, BRAND.name),
      __hf4.h("div", { style: { position: "absolute", left: CX + 250, top: WY, height: BAR_H, display: "flex", gap: 40 } }, ["Shots", "Render queue", "Timeline", "Workbench", "Gallery"].map((t, k) => __hf4.h(
        "div",
        { key: t, style: { position: "relative", height: BAR_H, display: "flex", alignItems: "center" } },
        __hf4.h("span", { style: { ...text(18, k === 1 ? 600 : 500, k === 1 ? L.ink : L.ink3), position: "relative" } }, t),
        k === 1 && __hf4.h("div", { style: { position: "absolute", left: -2, right: -2, bottom: -1, height: 2, background: L.ink } })
      ))),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: WX + WW - PAD - 330, top: WY + 18, width: 270, height: 36, borderRadius: 10, background: L.surface2, boxShadow: `inset 0 0 0 1px ${L.line}` } },
        __hf4.h("span", { style: text(17, 500, L.ink3, { left: 16, top: 10 }) }, "Search shots…"),
        __hf4.h("span", { style: text(14, 600, L.ink3, { left: 228, top: 11, fontFamily: FONT.mono }) }, "⌘K")
      ),
      __hf4.h("div", { style: { position: "absolute", left: WX + WW - PAD - 40, top: WY + 18, width: 36, height: 36, borderRadius: 18, background: "linear-gradient(135deg, #9fb4ff, #2f5bff)" } }),
      __hf4.h(
        "div",
        { style: { opacity: 0.35 + 0.65 * headOn } },
        __hf4.h("span", { style: text(16, 700, L.accent, { left: CX, top: HEAD_Y + 44, letterSpacing: "0.16em" }) }, "LIVE · RENDER FARM"),
        __hf4.h("span", { style: text(64, 700, L.ink, { left: CX - 3, top: HEAD_Y + 76, letterSpacing: "-0.035em" }) }, "Render queue"),
        __hf4.h("span", { style: text(20, 500, L.ink3, { left: CX, top: HEAD_Y + 152 }) }, "Updated live · 1080p · 30 fps · 4 render workers"),
        __hf4.h("span", { style: text(104, 750, L.ink, { left: WX + WW - PAD - 520, top: HEAD_Y + 46, width: 520, textAlign: "right", letterSpacing: "-0.045em" }) }, fmt(kpi)),
        __hf4.h(
          "span",
          { style: text(20, 500, L.ink3, { left: WX + WW - PAD - 520, top: HEAD_Y + 158, width: 520, textAlign: "right" }) },
          "frames rendered today",
          __hf4.h("span", { style: { color: "#00866f", fontWeight: 600 } }, "   ▲ 12.4%")
        )
      ),
      [["SHOT", COL.id], ["CUT", COL.route], ["RECIPE CARD", COL.carrier], ["ETA", COL.eta], ["STATUS", COL.status], ["PROGRESS", COL.prog]].map(([t, x]) => __hf4.h("span", { key: t, style: text(14, 700, L.ink3, { left: CX + x, top: THEAD_Y + 14, letterSpacing: "0.14em" }) }, t)),
      __hf4.h("span", { style: text(14, 700, L.ink3, { left: CX + COL.kg, top: THEAD_Y + 14, width: 84, textAlign: "right", letterSpacing: "0.14em" }) }, "FRAMES"),
      __hf4.h("div", { style: { position: "absolute", left: CX, top: ROW0 - 1, width: WW - PAD * 2, height: 1, background: L.line } }),
      DATA.map((_, i) => __hf4.h(RowView, { key: i, i, frame }))
    );
  };
  var Cam = ({ frame, children }) => {
    const { s, tx, ty } = camAt(frame);
    return __hf4.h("div", { style: { position: "absolute", width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})` } }, children);
  };
  var DOTS = (() => {
    const out = [];
    for (let y = -600; y <= 1700; y += 48)
      for (let x = -900; x <= 2800; x += 48)
        out.push({ x, y });
    return out;
  })();
  var BackDots = ({ frame }) => {
    const { s, tx, ty } = camAt(frame);
    const k = 0.35;
    const sp = 1 + (s - 1) * k;
    const px = 960 + (tx + 960 * s - 960) * k - 960 * sp;
    const py = 540 + (ty + 540 * s - 540) * k - 540 * sp;
    return __hf4.h(
      "svg",
      { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } },
      __hf4.h("g", { transform: `translate(${px.toFixed(2)} ${py.toFixed(2)}) scale(${sp.toFixed(4)})` }, DOTS.map((d, i) => __hf4.h("circle", { key: i, cx: d.x, cy: d.y, r: 1.6, fill: alpha(L.ink, 0.13) })))
    );
  };
  var Page = () => {
    const frame = useCurrentFrame3();
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden" } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: 0.02 }, fill: { x: 0.85, y: 1 }, grain: 0, vignette: 0.14 },
        __hf4.h(BackDots, { frame })
      ),
      __hf4.h(
        Cam,
        { frame },
        __hf4.h(World, { frame })
      )
    );
  };
  var Sweeps = ({ frame }) => __hf4.h(
    AbsoluteFill,
    { style: { overflow: "hidden", pointerEvents: "none" } },
    __hf4.h(Cam, { frame }, ROW_TRIG.map((t, i) => {
      if (t < 0 || i === TRACK)
        return null;
      const p = ramp(frame, t, 20, EASE.out);
      const op = Math.min(1, ramp(frame, t, 3, EASE.linear)) * (1 - ramp(frame, t + 6, 18, EASE.out));
      if (op <= 2e-3)
        return null;
      const head = mix(-0.2, 1.1, p);
      return __hf4.h("div", { key: i, style: {
        position: "absolute",
        left: WX + 10,
        top: rowTop(i) + 3,
        width: WW - 20,
        height: ROW_H - 6,
        borderRadius: 12,
        opacity: op,
        background: `linear-gradient(90deg, ${alpha(L.accent, 0.03)} 0%, ${alpha(L.accent, 0.14)} ${(head * 100).toFixed(1)}%, ${alpha(L.accent, 0)} ${((head + 0.22) * 100).toFixed(1)}%)`,
        boxShadow: `inset 0 0 0 1px ${alpha(L.accent, 0.18)}`
      } });
    }))
  );
  var CraneRiseReveal = () => {
    const frame = useCurrentFrame3();
    const fast = frame > HOLD + 1 && frame < BLUR_END;
    const vig = 1 - ramp(frame, HOLD, 60, EASE.swift);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], overflow: "hidden" } },
      fast ? __hf4.h(
        CameraMotionBlur,
        { shutterAngle: 150, samples: 10 },
        __hf4.h(Page, null)
      ) : __hf4.h(Page, null),
      __hf4.h(Sweeps, { frame }),
      __hf4.h(AbsoluteFill, { style: {
        pointerEvents: "none",
        opacity: vig,
        background: `radial-gradient(ellipse 75% 70% at 45% 58%, ${alpha(L.shadow, 0)} 55%, ${alpha(L.shadow, 0.16)} 100%)`
      } })
    );
  };

  window.HFScene = CraneRiseReveal;
})();
