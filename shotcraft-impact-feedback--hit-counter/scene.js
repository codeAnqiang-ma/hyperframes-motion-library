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
  var SpeedBlur = ({ vx, vy = 0, amount = 0.45, max = 36, children, style }) => {
    const rid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
    const speed = Math.hypot(vx, vy);
    const sd = Math.min(max, speed * amount);
    const fill = { position: "absolute", inset: 0 };
    if (sd < 0.35)
      return __hf.h("div", { style: { ...fill, ...style } }, children);
    const deg = Math.atan2(vy, vx) * 180 / Math.PI;
    const id = `speedblur-${rid}`;
    return __hf.h(
      "div",
      { style: { ...fill, ...style } },
      __hf.h(
        "svg",
        { width: 0, height: 0, style: { position: "absolute" }, "aria-hidden": true },
        __hf.h(
          "filter",
          { id, x: "-50%", y: "-50%", width: "200%", height: "200%", colorInterpolationFilters: "sRGB" },
          __hf.h("feGaussianBlur", { stdDeviation: `${sd.toFixed(2)} 0`, edgeMode: "none" })
        )
      ),
      __hf.h(
        "div",
        { style: { ...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})` } },
        __hf.h("div", { style: { ...fill, transform: `rotate(${-deg}deg)` } }, children)
      )
    );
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
  var HIT_COUNTER_DURATION = 176;
  var C = {
    bg0: "#1b3fd6",
    bg1: "#1230b0",
    bg2: "#0a1d78",
    card: "#f7f8ff",
    ink: "#0b1240",
    ink2: "#4a5488",
    ink3: "#8a93bf",
    hit: "#ffd23f",
    // 街机黄：只给伤害数字 / 计数器 / 火花 / 关键收益
    deep: "#06104a"
    // 硬投影色
  };
  var HITS_T = [30, 58, 86];
  var STOP = 2;
  var HITS_REAL = HITS_T.map((h, i) => h + i * STOP);
  var SLOT_W = 480;
  var SLOT_H = 330;
  var SLOT_Y = 446;
  var GAP = 60;
  var SLOT_XS = [0, 1, 2].map((i) => 960 - (SLOT_W * 3 + GAP * 2) / 2 + i * (SLOT_W + GAP));
  var DROP_FROM = -460;
  var inQuad = bezier(0.55, 0.085, 0.68, 0.53);
  var DMG = ["−2 h", "−1 day", "−3 days"];
  var DMG_SIZE = [88, 104, 124];
  var PULSE = [1.3, 1.45, 1.6];
  var TILT = [-2, -4, -6];
  var COUNTER_SIZE = [140, 166, 196];
  var FEATURES = [
    { icon: "recipe", name: "Shot recipes", desc: "Pick a move, not a blank canvas.", note: "per shot" },
    { icon: "beat", name: "Beat-synced cuts", desc: "Every cut lands on the music.", note: "per edit" },
    { icon: "layers", name: "2.5D camera", desc: "Real pages, filmed in depth.", note: "per promo" }
  ];
  var Icon = ({ name }) => {
    const sw = { fill: "none", stroke: C.bg1, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
    return __hf4.h(
      "svg",
      { width: 34, height: 34, viewBox: "0 0 24 24" },
      name === "recipe" && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { x: "4", y: "3.5", width: "16", height: "17", rx: "2.5", ...sw }),
        __hf4.h("path", { d: "M8 8.5h8M8 12h8M8 15.5h5", ...sw })
      ),
      name === "beat" && __hf4.h("path", { d: "M3 12h1.5M7 8.5v7M11 4.5v15M15 8v8M19 10.5v3M21 12h0.5", ...sw }),
      name === "layers" && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("path", { d: "M3 8.5L12 4l9 4.5-9 4.5-9-4.5z", ...sw }),
        __hf4.h("path", { d: "M3 12.5l9 4.5 9-4.5M3 16.5L12 21l9-4.5", ...sw })
      )
    );
  };
  var FeatureCard = ({ i, elev, saved }) => {
    const f = FEATURES[i];
    return __hf4.h(
      "div",
      { style: {
        width: SLOT_W,
        height: SLOT_H,
        boxSizing: "border-box",
        borderRadius: 26,
        padding: "34px 38px 32px",
        background: `linear-gradient(180deg, #ffffff 0%, ${C.card} 100%)`,
        boxShadow: `inset 0 1px 0 #fff, 0 ${(2 + elev * 0.4).toFixed(1)}px ${(4 + elev * 0.6).toFixed(1)}px ${alpha(C.deep, 0.25)}, 0 ${(10 + elev * 0.8).toFixed(1)}px ${(30 + elev * 1.4).toFixed(1)}px -8px ${alpha(C.deep, 0.5)}`,
        display: "flex",
        flexDirection: "column",
        fontFamily: FONT.sans,
        color: C.ink
      } },
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center" } },
        __hf4.h(
          "div",
          { style: { width: 62, height: 62, borderRadius: 18, background: alpha(C.bg0, 0.1), display: "flex", alignItems: "center", justifyContent: "center" } },
          __hf4.h(Icon, { name: f.icon })
        ),
        __hf4.h(
          "div",
          { style: { marginLeft: "auto", ...type(26, 600, { mono: true }), color: C.ink3 } },
          "0",
          i + 1
        )
      ),
      __hf4.h("div", { style: { marginTop: 30, ...type(48, 760), letterSpacing: "-0.035em", lineHeight: 1.02 } }, f.name),
      __hf4.h("div", { style: { marginTop: 12, ...type(30, 450), lineHeight: 1.3, color: C.ink2 } }, f.desc),
      __hf4.h(
        "div",
        { style: {
          marginTop: "auto",
          paddingTop: 18,
          borderTop: `1px solid ${alpha(C.ink, 0.1)}`,
          display: "flex",
          alignItems: "baseline",
          opacity: saved,
          transform: `translateY(${mix(10, 0, saved).toFixed(1)}px)`
        } },
        __hf4.h("span", { style: { ...type(32, 800), fontStyle: "italic", letterSpacing: "-0.02em", color: C.bg1 } }, DMG[i]),
        __hf4.h("span", { style: { marginLeft: "auto", ...type(26, 500), color: C.ink3 } }, f.note)
      )
    );
  };
  var dropY = (t, hit) => mix(DROP_FROM, SLOT_Y, ramp(t, hit - 10, 10, inQuad));
  var hash2 = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var HitCounter = () => {
    const frame = useCurrentFrame3();
    const remap = (fr) => {
      let t2 = fr;
      for (const h of HITS_REAL)
        t2 -= Math.min(Math.max(fr - h, 0), STOP);
      return t2;
    };
    const t = remap(frame);
    const count = HITS_T.filter((h) => t >= h).length;
    let cScale = 1;
    let cRot = 0;
    let cSize = 130;
    if (count > 0) {
      const i = count - 1;
      const since = t - HITS_T[i];
      cScale = 1 + (PULSE[i] - 1) * Math.exp(-since / 2.4);
      cRot = TILT[i];
      cSize = COUNTER_SIZE[i];
    }
    const stamp = count > 0 ? 1 - ramp(t, HITS_T[count - 1], 7, EASE.out) : 0;
    const stripeShift = t * 2.2;
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden", fontFamily: FONT.sans, background: `linear-gradient(170deg, ${C.bg0} 0%, ${C.bg1} 55%, ${C.bg2} 100%)` } },
      __hf4.h("div", { style: { position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 55% at 38% 30%, ${alpha("#6f8dff", 0.45)} 0%, ${alpha("#6f8dff", 0)} 70%)` } }),
      __hf4.h("div", { style: {
        position: "absolute",
        inset: -200,
        opacity: 0.1,
        backgroundImage: "repeating-linear-gradient(-58deg, #ffffff 0px, #ffffff 2px, transparent 2px, transparent 46px)",
        transform: `translateX(${(stripeShift % 54.2).toFixed(2)}px)`
      } }),
      __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        opacity: 0.14,
        backgroundImage: `radial-gradient(circle, ${C.deep} 1.4px, transparent 1.6px)`,
        backgroundSize: "18px 18px",
        WebkitMaskImage: "linear-gradient(180deg, transparent 40%, #000 100%)",
        maskImage: "linear-gradient(180deg, transparent 40%, #000 100%)"
      } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 120, top: 104, display: "flex", alignItems: "center", gap: 18, opacity: ramp(frame, 0, 14, EASE.out) } },
        __hf4.h(ShotcraftMark, { size: 52, tone: "dark" }),
        __hf4.h("div", { style: { ...type(34, 760), color: "#fff", letterSpacing: "-0.02em" } }, BRAND.name),
        __hf4.h("div", { style: { ...type(24, 650, { caps: true }), color: alpha("#ffffff", 0.62), letterSpacing: "0.24em", marginLeft: 8 } }, "What’s new")
      ),
      SLOT_XS.map((x, i) => {
        const near = ramp(t, HITS_T[i] - 10, 10, inQuad);
        const df = frame - HITS_REAL[i];
        const glowA = df >= 0 ? Math.exp(-df / 6) : 0;
        return __hf4.h(
          React4.Fragment,
          { key: `slot-${i}` },
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: x,
              top: SLOT_Y,
              width: SLOT_W,
              height: SLOT_H,
              borderRadius: 26,
              boxSizing: "border-box",
              border: `2px dashed ${alpha("#ffffff", 0.28)}`,
              background: alpha(C.deep, 0.16),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...type(120, 800),
              color: alpha("#ffffff", 0.1),
              letterSpacing: "-0.04em"
            } },
            "0",
            i + 1
          ),
          near > 0 && t < HITS_T[i] && __hf4.h("div", { style: {
            position: "absolute",
            left: x + 40 - (1 - near) * 40,
            top: SLOT_Y + 50,
            width: SLOT_W - 80 + (1 - near) * 80,
            height: SLOT_H - 40,
            borderRadius: 30,
            background: C.deep,
            filter: `blur(${mix(44, 16, near).toFixed(1)}px)`,
            opacity: mix(0.05, 0.5, near)
          } }),
          glowA > 0.02 && __hf4.h("div", { style: {
            position: "absolute",
            left: x - 120,
            top: SLOT_Y + SLOT_H - 80,
            width: SLOT_W + 240,
            height: 200,
            borderRadius: "50%",
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(C.hit, 0.45 * glowA)} 0%, ${alpha(C.hit, 0)} 70%)`
          } })
        );
      }),
      HITS_T.map((hit, i) => {
        if (t < hit - 10)
          return null;
        const y = dropY(t, hit);
        const vy = t < hit ? dropY(t + 0.5, hit) - dropY(t - 0.5, hit) : 0;
        const speed = Math.min(1, vy / 200);
        const s = t - hit;
        const squash = s >= 0 ? 0.07 * Math.exp(-s / 1.6) : 0;
        const sy = 1 + speed * 0.06 - squash;
        const sx = 1 - speed * 0.025 + squash * 0.5;
        const elev = s >= 0 ? 6 : mix(6, 60, (SLOT_Y - y) / (SLOT_Y - DROP_FROM));
        const df = frame - HITS_REAL[i];
        const flash = df >= 0 && df < STOP + 4 ? df < STOP ? 0.7 : 0.7 * (1 - (df - STOP + 1) / 5) : 0;
        return __hf4.h(
          SpeedBlur,
          { key: `card-${i}`, vx: 0, vy, amount: 0.12, max: 24 },
          __hf4.h(
            "div",
            { style: { position: "absolute", left: SLOT_XS[i], top: y, transform: `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, transformOrigin: "bottom center" } },
            __hf4.h(FeatureCard, { i, elev, saved: ramp(t, hit + 12, 12, EASE.snappy) }),
            flash > 0 && __hf4.h("div", { style: { position: "absolute", inset: 0, borderRadius: 26, background: "#ffffff", opacity: flash } })
          )
        );
      }),
      HITS_T.map((hit, i) => {
        const s = t - hit;
        if (s < 0 || s > 16)
          return null;
        const ring = ramp(t, hit, 14, EASE.out);
        const grow = mix(0, 46 + i * 10, ring);
        const x0 = SLOT_XS[i];
        const cx = x0 + SLOT_W / 2;
        const cy = SLOT_Y + SLOT_H / 2;
        const burst = ramp(t, hit, 12, EASE.snappy);
        const n = 10 + i * 3;
        return __hf4.h(
          React4.Fragment,
          { key: `fx-${i}` },
          __hf4.h("div", { style: {
            position: "absolute",
            left: x0 - grow,
            top: SLOT_Y - grow * 0.7,
            width: SLOT_W + grow * 2,
            height: SLOT_H + grow * 1.4,
            borderRadius: 26 + grow * 0.6,
            boxSizing: "border-box",
            border: `${mix(5, 1, ring).toFixed(2)}px solid #ffffff`,
            opacity: (1 - ring) * 0.8
          } }),
          __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", left: 0, top: 0, overflow: "visible" } }, Array.from({ length: n }, (_, k) => {
            const ang = k / n * Math.PI * 2 + hash2(i * 31 + k) * 0.4;
            const rx = SLOT_W * 0.52;
            const ry = SLOT_H * 0.56;
            const r0 = mix(1, 1.08 + hash2(k + i * 7) * 0.15, burst);
            const r1 = mix(1.04, 1.3 + hash2(k * 3 + i) * 0.35 + i * 0.06, Math.min(1, burst * 1.2));
            return __hf4.h("line", { key: k, x1: cx + Math.cos(ang) * rx * r0, y1: cy + Math.sin(ang) * ry * r0, x2: cx + Math.cos(ang) * rx * r1, y2: cy + Math.sin(ang) * ry * r1, stroke: k % 3 === 0 ? "#ffffff" : C.hit, strokeWidth: mix(7, 2, burst), strokeLinecap: "round", opacity: Math.min(1, burst * 6) * (1 - burst) });
          }))
        );
      }),
      HITS_T.map((hit, i) => {
        const s = t - hit;
        if (s < 0 || s > 17)
          return null;
        const scale = mix(1.45, 1, ramp(t, hit, 5, EASE.snappy));
        const rise = mix(0, -150, ramp(t, hit, 16, EASE.out));
        const opacity = s < 4 ? 1 : 1 - ramp(t, hit + 4, 12, EASE.swift);
        return __hf4.h("div", { key: `dmg-${i}`, style: {
          // 落点在卡面中下部（打在目标身上），上浮出卡沿：不与右上角计数器抢位置
          position: "absolute",
          left: SLOT_XS[i] + SLOT_W / 2,
          top: SLOT_Y + SLOT_H * 0.62 - DMG_SIZE[i] + rise,
          transform: `translateX(-50%) scale(${scale.toFixed(3)}) skewX(-8deg)`,
          transformOrigin: "center bottom",
          opacity,
          ...type(DMG_SIZE[i], 900),
          fontStyle: "italic",
          letterSpacing: "-0.04em",
          lineHeight: 1,
          color: C.hit,
          whiteSpace: "nowrap",
          textShadow: `6px 6px 0 ${C.deep}`
        } }, DMG[i]);
      }),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          right: 120,
          top: 64,
          width: 400,
          height: 280,
          transform: `scale(${cScale.toFixed(4)}) rotate(${cRot}deg)`,
          transformOrigin: "90% 20%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end"
        } },
        __hf4.h("div", { style: { ...type(26, 800, { caps: true }), letterSpacing: "0.3em", color: count ? "#ffffff" : alpha("#ffffff", 0.4), fontStyle: "italic" } }, "Combo"),
        __hf4.h(
          "div",
          { style: {
            ...type(cSize, 900),
            fontStyle: "italic",
            letterSpacing: "-0.05em",
            lineHeight: 0.9,
            whiteSpace: "nowrap",
            color: count ? C.hit : alpha("#ffffff", 0.22),
            textShadow: count ? `7px 7px 0 ${C.deep}` : "none",
            transform: `translateY(${(-stamp * 0.14 * cSize).toFixed(1)}px) skewX(-6deg)`,
            marginTop: 6
          } },
          "×",
          count
        ),
        __hf4.h("div", { style: { display: "flex", gap: 8, marginTop: 14 } }, [0, 1, 2].map((k) => __hf4.h("div", { key: k, style: { width: 56, height: 10, borderRadius: 5, background: k < count ? C.hit : alpha("#ffffff", 0.18), boxShadow: k < count ? `3px 3px 0 ${C.deep}` : "none" } })))
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 0, right: 0, top: 866, textAlign: "center" } },
        __hf4.h(TextReveal, { text: "Up to a week back on every promo.", by: "word", variant: "rise", start: HITS_REAL[2] + 14, each: 18, gap: 3, style: { ...type(60, 760), letterSpacing: "-0.03em", color: "#ffffff" }, unitStyle: (k) => k === 2 || k === 3 ? { color: C.hit } : {} })
      ),
      __hf4.h(Vignette, { strength: 0.42, inner: 0.45, color: C.deep }),
      __hf4.h(Grain, { opacity: 0.07, blend: "soft-light" })
    );
  };

  window.HFScene = HitCounter;
})();
