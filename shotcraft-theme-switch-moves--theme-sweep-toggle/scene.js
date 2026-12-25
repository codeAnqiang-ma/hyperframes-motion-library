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

  var __hf2 = window.HFNative;
  var React2 = __hf2.React;
  var spring = window.HFFrameMath.spring;
  var useCurrentFrame2 = __hf2.getFrame;
  var rgbOf = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var alpha = (hex, a) => `rgba(${rgbOf(hex)},${a})`;
  var springAt = (frame, start, opts = {}) => spring({ frame: frame - start, fps: 30, config: { damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 170, mass: opts.mass ?? 1 } });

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
  var THEME_SWEEP_TOGGLE_DURATION = 140;
  var PTR_IN = 0;
  var CLICK = 8;
  var SWEEP0 = 14;
  var SWEEP1 = 78;
  var CAM0 = 10;
  var CAM1 = 40;
  var LIGHTS = 76;
  var WIN = { x: 120, y: 84, w: 1680, h: 912, r: 28 };
  var TOP_H = 92;
  var HEAD_H = 112;
  var DAYS_H = 80;
  var GUT = 104;
  var COL_W = (WIN.w - GUT - 36) / 5;
  var H0 = 9;
  var H1 = 16;
  var HOUR = (WIN.h - TOP_H - HEAD_H - DAYS_H - 24) / (H1 - H0);
  var GRID_Y = TOP_H + HEAD_H + DAYS_H;
  var TOG = { w: 132, h: 66 };
  var TOG_X = WIN.w - 40 - TOG.w;
  var TOG_Y = (TOP_H - TOG.h) / 2;
  var TOG_C = { x: WIN.x + TOG_X + TOG.w / 2, y: WIN.y + TOG_Y + TOG.h / 2 };
  var T15 = Math.tan(15 * Math.PI / 180);
  var DAY = {
    night: false,
    bg: ["#f4ede1", "#ece2d2", "#e0d3bf"],
    key: { x: 0.18, y: 0, c: "#fff8ea", a: 0.95 },
    win: "#fdfaf4",
    win2: "#f6f0e6",
    line: "rgba(70,48,24,0.10)",
    ink: "#1f1a13",
    ink2: "#6b5f50",
    ink3: "#a49784",
    accent: "#e0552a",
    shadow: "#4a2f12",
    seg: "#efe7da",
    track: "#ece2d2",
    trackOn: "#2b3048",
    knob: "#ffffff",
    ev: {
      blue: { fill: "#e7eefb", bar: "#3d72de", text: "#1a3670", sub: "#5774a8" },
      green: { fill: "#e3f1e6", bar: "#2f9a5c", text: "#184d31", sub: "#4f7f62" },
      amber: { fill: "#fbeedb", bar: "#d98a1c", text: "#6a400f", sub: "#9b6c34" },
      rose: { fill: "#fbe6e7", bar: "#d6455c", text: "#76202e", sub: "#a5525f" }
    }
  };
  var NIGHT = {
    night: true,
    bg: ["#0e1426", "#090d1a", "#05070f"],
    key: { x: 0.86, y: 0.02, c: "#5b74c9", a: 0.4 },
    win: "#11151f",
    win2: "#161b28",
    line: "rgba(170,190,240,0.10)",
    ink: "#eef1fa",
    ink2: "#9aa3ba",
    ink3: "#5f6882",
    accent: "#ff9450",
    shadow: "#000207",
    seg: "#1a2030",
    track: "#262c40",
    trackOn: "#262c40",
    knob: "#f4efe4",
    ev: {
      blue: { fill: "rgba(96,140,255,0.15)", bar: "#6f9cff", text: "#dfe7ff", sub: "#8ea4d6" },
      green: { fill: "rgba(72,205,135,0.13)", bar: "#52d38e", text: "#d8f5e5", sub: "#84b89b" },
      amber: { fill: "rgba(255,172,72,0.14)", bar: "#ffb24c", text: "#ffeacf", sub: "#c9a479" },
      rose: { fill: "rgba(255,104,134,0.14)", bar: "#ff718c", text: "#ffdee5", sub: "#c98b97" }
    }
  };
  var DAYS = [
    { d: "MON", n: 14 },
    { d: "TUE", n: 15 },
    { d: "WED", n: 16 },
    { d: "THU", n: 17 },
    { d: "FRI", n: 18 }
  ];
  var TODAY = 2;
  var NOW = 13 + 40 / 60;
  var EVENTS = [
    { day: 0, s: 9.5, e: 10.75, t: "Storyboard crit", hue: "rose" },
    { day: 0, s: 12.5, e: 14.5, t: "Shot list review", hue: "blue" },
    { day: 1, s: 9, e: 10, t: "Standup", hue: "amber" },
    { day: 1, s: 10.75, e: 12.5, t: "Page captures", hue: "green" },
    { day: 1, s: 14, e: 15.25, t: "Voiceover · Theo", hue: "amber" },
    { day: 2, s: 9.25, e: 10.5, t: "Launch sync", hue: "blue" },
    { day: 2, s: 11, e: 12.75, t: "Camera moves", hue: "green" },
    { day: 2, s: 14.25, e: 15.75, t: "Beat-sync pass", hue: "rose" },
    { day: 3, s: 9.5, e: 11.25, t: "SFX design", hue: "amber" },
    { day: 3, s: 12.5, e: 13.5, t: "Lunch & learn", hue: "green" },
    { day: 3, s: 14.75, e: 16, t: "Render review", hue: "blue" },
    { day: 4, s: 10, e: 12.5, t: "Final render", hue: "green" },
    { day: 4, s: 13.5, e: 14.75, t: "Ship the film", hue: "rose" }
  ];
  var fmt = (h) => {
    const hh = Math.floor(h);
    const mm = Math.round((h - hh) * 60);
    const h12 = hh > 12 ? hh - 12 : hh;
    return `${h12}:${String(mm).padStart(2, "0")}`;
  };
  var hash2 = (n) => {
    const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
    return x - Math.floor(x);
  };
  var SunMoon = ({ p, color, size }) => {
    const id = React4.useId().replace(/[^a-zA-Z0-9]/g, "");
    const rays = 1 - EASE.out(Math.min(1, p * 1.6));
    return __hf4.h(
      "svg",
      { width: size, height: size, viewBox: "0 0 40 40", style: { display: "block", overflow: "visible" } },
      __hf4.h(
        "defs",
        null,
        __hf4.h(
          "mask",
          { id: `m${id}` },
          __hf4.h("rect", { x: -10, y: -10, width: 60, height: 60, fill: "#fff" }),
          __hf4.h("circle", { cx: mix(44, 27, EASE.snappy(p)), cy: mix(-4, 13, EASE.snappy(p)), r: 10.5, fill: "#000" })
        )
      ),
      __hf4.h("g", { transform: `rotate(${(p * 90).toFixed(2)} 20 20)` }, Array.from({ length: 8 }, (_, i) => __hf4.h("line", { key: i, x1: 20, y1: 4.5 - (1 - rays) * 4, x2: 20, y2: 8.5 - (1 - rays) * 6, stroke: color, strokeWidth: 3, strokeLinecap: "round", opacity: rays, transform: `rotate(${i * 45} 20 20)` }))),
      __hf4.h("circle", { cx: 20, cy: 20, r: mix(7.5, 11, EASE.out(p)), fill: color, mask: `url(#m${id})` })
    );
  };
  var World = ({ th, knob, icon, lights, frame }) => {
    const n = th.night;
    const [t, m, b] = th.bg;
    const todayLit = n ? EASE.out(Math.min(1, Math.max(0, lights * 2.2))) : 0;
    const nowLit = n ? EASE.out(Math.min(1, Math.max(0, lights * 2.2 - 0.5))) : 0;
    const rimLit = n ? EASE.out(Math.min(1, Math.max(0, lights * 2.2 - 1))) : 0;
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0 } },
      __hf4.h("div", { style: { position: "absolute", left: -260, top: -260, right: -260, bottom: -260, background: `linear-gradient(180deg, ${t} 0%, ${m} 55%, ${b} 100%)` } }),
      __hf4.h("div", { style: {
        position: "absolute",
        left: -260,
        top: -260,
        right: -260,
        bottom: -260,
        background: `radial-gradient(ellipse 60% 64% at ${th.key.x * 100}% ${th.key.y * 100}%, ${alpha(th.key.c, th.key.a)} 0%, ${alpha(th.key.c, 0)} 72%)`,
        mixBlendMode: n ? "screen" : "normal"
      } }),
      !n && // 昼：左上斜射进来的窗格光（三道暖白光柱，极淡）
      __hf4.h("div", { style: { position: "absolute", inset: -260, overflow: "hidden" } }, [0, 1, 2].map((i) => __hf4.h("div", { key: i, style: {
        position: "absolute",
        left: 120 + i * 300,
        top: -300,
        width: 150,
        height: 2200,
        transform: "rotate(-32deg)",
        transformOrigin: "0 0",
        background: "linear-gradient(90deg, rgba(255,250,236,0) 0%, rgba(255,250,236,0.55) 50%, rgba(255,250,236,0) 100%)",
        opacity: 0.55 - i * 0.12
      } }))),
      n && // 夜：星点（窗口外的天空），确定性微闪
      __hf4.h("div", { style: { position: "absolute", inset: -260 } }, Array.from({ length: 70 }, (_, i) => {
        const x = hash2(i * 3.1) * 2440;
        const y = hash2(i * 7.7 + 2) * 1600;
        const z = hash2(i * 1.9 + 5);
        const tw = 0.55 + 0.45 * Math.sin(frame / (9 + z * 14) + i * 1.7);
        const s = 1.4 + z * 2.4;
        return __hf4.h("div", { key: i, style: { position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: "#dfe6ff", opacity: (0.25 + 0.6 * z) * tw, boxShadow: z > 0.75 ? "0 0 6px rgba(190,205,255,0.8)" : void 0 } });
      })),
      __hf4.h("div", { style: {
        position: "absolute",
        left: WIN.x + 80,
        top: WIN.y + WIN.h - 40,
        width: WIN.w - 160,
        height: 140,
        background: n ? "radial-gradient(ellipse 50% 50% at 50% 30%, rgba(90,120,220,0.20) 0%, rgba(90,120,220,0) 70%)" : "radial-gradient(ellipse 50% 50% at 50% 30%, rgba(74,47,18,0.16) 0%, rgba(74,47,18,0) 70%)",
        filter: "blur(14px)"
      } }),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: WIN.x,
          top: WIN.y,
          width: WIN.w,
          height: WIN.h,
          borderRadius: WIN.r,
          overflow: "hidden",
          background: th.win,
          fontFamily: FONT.sans,
          color: th.ink,
          boxShadow: n ? `inset 0 1px 0 rgba(255,255,255,0.07), 0 0 0 1px rgba(150,175,255,${(0.1 + 0.18 * rimLit).toFixed(3)}), 0 0 ${(60 * rimLit).toFixed(1)}px rgba(90,125,255,${(0.22 * rimLit).toFixed(3)}), 0 40px 90px -20px rgba(0,2,7,0.9), 0 12px 30px rgba(0,2,7,0.6)` : `inset 0 1px 0 rgba(255,255,255,0.9), 0 0 0 1px rgba(70,48,24,0.08), 0 40px 90px -24px rgba(74,47,18,0.32), 0 10px 26px -6px rgba(74,47,18,0.16)`
        } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, top: 0, width: WIN.w, height: TOP_H, borderBottom: `1px solid ${th.line}`, display: "flex", alignItems: "center", padding: "0 40px", boxSizing: "border-box" } },
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 14 } },
            __hf4.h(ShotcraftMark, { size: 44, tone: n ? "dark" : "light" }),
            __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 32, fontWeight: 700, letterSpacing: "0.03em" } }, BRAND.name)
          ),
          __hf4.h("div", { style: { marginLeft: 72, display: "flex", gap: 4, padding: 5, borderRadius: 14, background: th.seg } }, ["Day", "Week", "Month"].map((s, i) => __hf4.h("div", { key: s, style: {
            padding: "9px 22px",
            borderRadius: 10,
            fontSize: 24,
            fontWeight: i === 1 ? 650 : 500,
            color: i === 1 ? th.ink : th.ink2,
            background: i === 1 ? n ? "#262d40" : "#ffffff" : "transparent",
            boxShadow: i === 1 ? n ? "inset 0 1px 0 rgba(255,255,255,0.06)" : "0 1px 2px rgba(74,47,18,0.12), 0 2px 8px -2px rgba(74,47,18,0.12)" : "none"
          } }, s))),
          __hf4.h("div", { style: { marginLeft: "auto", marginRight: TOG.w + 28, fontSize: 24, color: th.ink2, fontWeight: 500 } }, "Today")
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: TOG_X,
            top: TOG_Y,
            width: TOG.w,
            height: TOG.h,
            borderRadius: TOG.h / 2,
            background: n ? th.track : `linear-gradient(90deg, ${th.trackOn} 0%, ${th.trackOn} ${(knob * 100).toFixed(1)}%, ${th.track} ${(knob * 100).toFixed(1)}%)`,
            boxShadow: n ? "inset 0 2px 4px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.06)" : "inset 0 2px 4px rgba(74,47,18,0.16), inset 0 0 0 1px rgba(74,47,18,0.06)",
            overflow: "hidden"
          } },
          [0, 1, 2].map((i) => __hf4.h("div", { key: i, style: { position: "absolute", left: 18 + i * 13, top: 18 + i % 2 * 18, width: 4, height: 4, borderRadius: 2, background: "#e8edff", opacity: Math.min(1, Math.max(0, knob * 1.4 - 0.3)) * (0.5 + 0.2 * i) } })),
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              top: 6,
              left: 6 + knob * (TOG.w - TOG.h),
              width: TOG.h - 12,
              height: TOG.h - 12,
              borderRadius: "50%",
              background: `linear-gradient(180deg, #ffffff, ${th.knob})`,
              boxShadow: "0 2px 4px rgba(0,0,0,0.22), 0 6px 14px -4px rgba(0,0,0,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            } },
            __hf4.h(SunMoon, { p: icon, color: icon > 0.5 ? "#3b4366" : "#f0a020", size: 34 })
          )
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 40, top: TOP_H, height: HEAD_H, display: "flex", alignItems: "center", width: WIN.w - 80 } },
          __hf4.h("span", { style: { fontSize: 64, fontWeight: 760, letterSpacing: "-0.035em" } }, "September 14 – 18"),
          __hf4.h("span", { style: { marginLeft: 26, fontSize: 26, fontWeight: 600, letterSpacing: "0.08em", color: th.ink3, transform: "translateY(8px)" } }, "WEEK 38"),
          __hf4.h("span", { style: { marginLeft: "auto", fontSize: 26, color: th.ink2, fontWeight: 500 } }, "Launch film · ships Friday")
        ),
        DAYS.map((d, i) => {
          const today = i === TODAY;
          return __hf4.h(
            "div",
            { key: d.d, style: { position: "absolute", left: GUT + i * COL_W, top: TOP_H + HEAD_H, width: COL_W, height: DAYS_H, display: "flex", alignItems: "center", gap: 14, paddingLeft: 14, boxSizing: "border-box" } },
            __hf4.h("span", { style: { fontSize: 22, fontWeight: 650, letterSpacing: "0.1em", color: today ? th.accent : th.ink3 } }, d.d),
            __hf4.h("span", { style: {
              fontSize: 40,
              fontWeight: 720,
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
              color: today ? "#ffffff" : th.ink,
              ...today ? {
                background: th.accent,
                borderRadius: 30,
                padding: "2px 16px",
                boxShadow: n ? `0 0 ${(26 * todayLit).toFixed(1)}px ${alpha(th.accent, 0.6 * todayLit)}, 0 0 ${(70 * todayLit).toFixed(1)}px ${alpha(th.accent, 0.3 * todayLit)}` : `0 4px 12px -4px ${alpha(th.accent, 0.5)}`
              } : {}
            } }, d.n)
          );
        }),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, top: GRID_Y, width: WIN.w, height: WIN.h - GRID_Y, borderTop: `1px solid ${th.line}` } },
          Array.from({ length: H1 - H0 + 1 }, (_, k) => __hf4.h(
            React4.Fragment,
            { key: k },
            __hf4.h("div", { style: { position: "absolute", left: GUT, right: 36, top: k * HOUR, height: 1, background: th.line } }),
            __hf4.h("span", { style: { position: "absolute", left: 30, top: k * HOUR - 13, fontSize: 21, color: th.ink3, fontWeight: 500, fontVariantNumeric: "tabular-nums" } }, `${H0 + k > 12 ? H0 + k - 12 : H0 + k} ${H0 + k >= 12 ? "PM" : "AM"}`)
          )),
          DAYS.map((_, i) => __hf4.h("div", { key: i, style: { position: "absolute", left: GUT + i * COL_W, top: 0, bottom: 0, width: 1, background: th.line } })),
          __hf4.h("div", { style: { position: "absolute", left: GUT + TODAY * COL_W, top: 0, bottom: 0, width: COL_W, background: alpha(th.accent, n ? 0.04 : 0.035) } }),
          EVENTS.map((ev, i) => {
            const c = th.ev[ev.hue];
            const top = (ev.s - H0) * HOUR + 4;
            const h = (ev.e - ev.s) * HOUR - 8;
            return __hf4.h(
              "div",
              { key: i, style: {
                position: "absolute",
                left: GUT + ev.day * COL_W + 8,
                top,
                width: COL_W - 16,
                height: h,
                borderRadius: 12,
                background: c.fill,
                overflow: "hidden",
                boxSizing: "border-box",
                padding: "12px 16px 0 22px",
                boxShadow: n ? `inset 0 0 0 1px ${alpha(c.bar, 0.18)}` : `inset 0 0 0 1px ${alpha(c.bar, 0.1)}`
              } },
              __hf4.h("div", { style: { position: "absolute", left: 0, top: 0, bottom: 0, width: 6, background: c.bar, boxShadow: n ? `0 0 12px ${alpha(c.bar, 0.6)}` : "none" } }),
              __hf4.h("div", { style: { fontSize: 27, fontWeight: 650, letterSpacing: "-0.015em", color: c.text, whiteSpace: "nowrap", lineHeight: 1.15 } }, ev.t),
              h > 70 && __hf4.h(
                "div",
                { style: { fontSize: 21, color: c.sub, marginTop: 4, fontVariantNumeric: "tabular-nums" } },
                fmt(ev.s),
                " – ",
                fmt(ev.e)
              )
            );
          }),
          __hf4.h(
            "div",
            { style: { position: "absolute", left: GUT, right: 36, top: (NOW - H0) * HOUR, height: 0 } },
            __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: -1, height: 2, background: alpha(th.accent, 0.35) } }),
            __hf4.h("div", { style: {
              position: "absolute",
              left: TODAY * COL_W,
              width: COL_W,
              top: -1.5,
              height: 3,
              background: th.accent,
              boxShadow: n ? `0 0 ${(14 * nowLit).toFixed(1)}px ${alpha(th.accent, 0.9 * nowLit)}, 0 0 ${(40 * nowLit).toFixed(1)}px ${alpha(th.accent, 0.4 * nowLit)}` : "none"
            } }),
            __hf4.h("div", { style: {
              position: "absolute",
              left: TODAY * COL_W - 9,
              top: -9,
              width: 18,
              height: 18,
              borderRadius: 9,
              background: th.accent,
              boxShadow: n ? `0 0 0 ${(5 * nowLit).toFixed(1)}px ${alpha(th.accent, 0.22)}, 0 0 ${(24 * nowLit).toFixed(1)}px ${alpha(th.accent, 0.8 * nowLit)}` : `0 0 0 4px ${alpha(th.accent, 0.16)}`
            } })
          )
        )
      )
    );
  };
  var Pointer = ({ x, y, s, o }) => __hf4.h(
    "svg",
    { width: 30, height: 30, viewBox: "0 0 28 28", style: {
      position: "absolute",
      left: x - 2,
      top: y - 1,
      opacity: o,
      overflow: "visible",
      transformOrigin: "2px 1px",
      transform: `scale(${s.toFixed(3)})`,
      filter: "drop-shadow(0 1px 1px rgba(20,14,8,0.35)) drop-shadow(0 4px 6px rgba(20,14,8,0.25))"
    } },
    __hf4.h("path", { d: "M2 1 L2 23 L8 17.5 L11.5 25 L15.5 23.2 L12 15.8 L20 15 Z", fill: "#16171b", stroke: "#ffffff", strokeWidth: 1.6, strokeLinejoin: "round" })
  );
  var SWEEP_EASE = bezier(0.3, 0, 0.35, 1);
  var ThemeSweepToggle = () => {
    const frame = useCurrentFrame3();
    const camT = ramp(frame, CAM0, CAM1 - CAM0, EASE.smooth);
    const pre = ramp(frame, 0, CAM0, EASE.linear);
    const hold = ramp(frame, CAM1, THEME_SWEEP_TOGGLE_DURATION - CAM1, EASE.swift);
    const z = mix(2 + 0.04 * pre, 1, camT) + 0.02 * hold;
    const cx = mix(TOG_C.x - 300, 960, camT);
    const cy = mix(TOG_C.y + 150, 540, camT);
    const camStyle = {
      position: "absolute",
      left: 0,
      top: 0,
      width: 1920,
      height: 1080,
      transformOrigin: "0 0",
      transform: `translate(${(960 - cx * z).toFixed(2)}px, ${(540 - cy * z).toFixed(2)}px) scale(${z.toFixed(4)})`
    };
    const toScreen = (wx, wy) => ({ x: (wx - cx) * z + 960, y: (wy - cy) * z + 540 });
    const knob = frame < CLICK ? 0 : springAt(frame, CLICK, { damping: 16, stiffness: 210 });
    const icon = ramp(frame, CLICK + 1, 12, EASE.out);
    const ptrT = ramp(frame, PTR_IN, CLICK - PTR_IN, EASE.out);
    const away = ramp(frame, CLICK + 6, 16, EASE.swift);
    const ptrX = mix(TOG_C.x + 150, TOG_C.x + 20, ptrT) + 60 * away;
    const ptrY = mix(TOG_C.y + 120, TOG_C.y + 8, ptrT) + Math.sin(ptrT * Math.PI) * 10 + 70 * away;
    const press = frame < CLICK - 1 ? 1 : mix(0.86, 1, ramp(frame, CLICK + 1, 6, EASE.out));
    const ptrO = 1 - ramp(frame, 22, 10, EASE.exit);
    const pAt = (f) => mix(1960, -480, ramp(f, SWEEP0, SWEEP1 - SWEEP0, SWEEP_EASE));
    const p = pAt(frame);
    const v = Math.abs(velocity(pAt, frame));
    const streak = Math.min(1, v / 110);
    const sweeping = frame >= SWEEP0 && frame < SWEEP1;
    const night = frame >= SWEEP0;
    const dayGone = frame >= SWEEP1;
    const nightClip = dayGone ? "none" : `polygon(${p - 400 * T15}px -400px, 2400px -400px, 2400px 1500px, ${p + 1500 * T15}px 1500px)`;
    const edgeO = ramp(frame, SWEEP0, 3, EASE.linear) * (1 - ramp(frame, SWEEP1 - 8, 8, EASE.linear));
    const a = toScreen(p - 400 * T15, -400);
    const b = toScreen(p + 1500 * T15, 1500);
    const screenNightClip = `polygon(${a.x}px ${a.y}px, 4000px ${a.y}px, 4000px ${b.y}px, ${b.x}px ${b.y}px)`;
    const screenDayClip = `polygon(-2000px ${a.y}px, ${a.x}px ${a.y}px, ${b.x}px ${b.y}px, -2000px ${b.y}px)`;
    const lights = ramp(frame, LIGHTS, 20, EASE.linear);
    const xc = p + 540 * T15;
    const duskW = 70 + 170 * streak;
    const coolW = 60 + 140 * streak;
    return __hf4.h(
      AbsoluteFill,
      { style: { background: NIGHT.bg[2], overflow: "hidden" } },
      __hf4.h(
        "div",
        { style: camStyle },
        !dayGone && __hf4.h(World, { th: DAY, knob, icon, lights: 0, frame }),
        night && __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, top: 0, width: 1920, height: 1080, clipPath: dayGone ? void 0 : nightClip } },
          __hf4.h(World, { th: NIGHT, knob, icon, lights, frame })
        ),
        sweeping && __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none", opacity: edgeO } },
          __hf4.h("div", { style: {
            position: "absolute",
            left: xc - duskW,
            top: 540 - 1100,
            width: duskW,
            height: 2200,
            transformOrigin: "100% 50%",
            transform: "rotate(-15deg)",
            background: `linear-gradient(90deg, rgba(255,150,70,0) 0%, rgba(255,150,70,${(0.06 + 0.08 * streak).toFixed(3)}) 60%, rgba(255,128,56,${(0.22 + 0.12 * streak).toFixed(3)}) 94%, rgba(60,30,30,0.22) 100%)`
          } }),
          __hf4.h("div", { style: {
            position: "absolute",
            left: xc,
            top: 540 - 1100,
            width: coolW,
            height: 2200,
            transformOrigin: "0% 50%",
            transform: "rotate(-15deg)",
            background: `linear-gradient(90deg, rgba(150,180,255,${(0.26 + 0.1 * streak).toFixed(3)}) 0%, rgba(90,120,255,0.1) 30%, rgba(90,120,255,0) 100%)`
          } }),
          __hf4.h("div", { style: {
            position: "absolute",
            left: xc - 1.5,
            top: 540 - 1100,
            width: 3,
            height: 2200,
            transformOrigin: "50% 50%",
            transform: "rotate(-15deg)",
            background: "#fffaf0",
            boxShadow: "0 0 8px 1px rgba(255,236,210,0.9), 0 0 26px 4px rgba(255,170,90,0.5)"
          } })
        ),
        ptrO > 0.01 && __hf4.h(Pointer, { x: ptrX, y: ptrY, s: 1.15 * press, o: ptrO })
      ),
      !dayGone && __hf4.h("div", { style: { position: "absolute", inset: 0, clipPath: night ? screenDayClip : void 0, background: "radial-gradient(ellipse 75% 75% at 50% 46%, rgba(74,47,18,0) 55%, rgba(74,47,18,0.16) 100%)" } }),
      night && __hf4.h("div", { style: { position: "absolute", inset: 0, clipPath: dayGone ? void 0 : screenNightClip, background: "radial-gradient(ellipse 72% 72% at 50% 46%, rgba(0,2,8,0) 45%, rgba(0,2,8,0.55) 100%)" } }),
      __hf4.h(Grain, { opacity: 0.06, blend: "overlay" })
    );
  };

  window.HFScene = ThemeSweepToggle;
})();
