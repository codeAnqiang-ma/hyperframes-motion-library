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
  var ShotcraftWordmark = ({ size = 48, tone = "dark", color, mark = true, markScale = 2.1, gap, weight, fontFamily, style }) => __hf3.h(
    "div",
    { style: { display: "inline-flex", alignItems: "center", gap: gap ?? size * 0.5, ...style } },
    mark && __hf3.h(ShotcraftMark, { size: size * markScale, tone }),
    __hf3.h("span", { style: {
      fontFamily: fontFamily ?? BRAND.font,
      fontSize: size,
      fontWeight: weight ?? 700,
      lineHeight: 1,
      letterSpacing: "0.03em",
      whiteSpace: "nowrap",
      color: color ?? (tone === "dark" ? BRAND.paper : BRAND.ink)
    } }, BRAND.name)
  );

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var COMIC_PANEL_SPLIT_DURATION = 156;
  var C = {
    ink: "#0b0607",
    // 墨（缝线边、旁白框描边）
    bg0: "#1c0c0f",
    bg1: "#0f0708",
    bg2: "#070304",
    // 带红相的墨黑舞台
    cream: "#f3eadb",
    // 纸芯 / 刻字 / 标题
    cream2: "#b9ab9a",
    cream3: "#6e625a",
    red: "#ff3346",
    // 朱砂红：红圈、对焦指示、标题一个词
    metal0: "#09090b",
    metal1: "#1b1b1f",
    metal2: "#34333a"
    // 阳极氧化黑铝
  };
  var SPLIT = 20;
  var BEAT = 4;
  var POP = 5;
  var CAP = 7;
  var HOLD0 = SPLIT + 2 * BEAT + POP + 2;
  var EXP0 = 64;
  var EXP_DUR = 16;
  var EXP1 = EXP0 + EXP_DUR;
  var TITLE = 82;
  var SLANT = 230;
  var B1 = 750;
  var B2 = 1405;
  var HALF = 9;
  var CAM_OPEN = { fx: -90, fy: 0, cx: 1040, cy: 560, s: 1.12 };
  var CAM1 = { fx: -90, fy: 0, cx: 360, cy: 590, s: 0.68 };
  var CAM2 = { fx: 0, fy: -240, cx: 1010, cy: 300, s: 2.3 };
  var CAM3 = { fx: 0, fy: 0, cx: 1640, cy: 540, s: 2.2 };
  var CAM_END = { fx: 0, fy: 0, cx: 1360, cy: 540, s: 2.45 };
  var camT = (c) => `translate(${(c.cx - c.s * c.fx).toFixed(2)} ${(c.cy - c.s * c.fy).toFixed(2)}) scale(${c.s.toFixed(4)})`;
  var expandAt = (f) => {
    if (f < EXP0)
      return 0;
    const pre = ramp(f, EXP0, 2, EASE.out);
    const go = ramp(f, EXP0 + 2, EXP_DUR - 2, EASE.snappy);
    return -0.03 * pre * (1 - go) + go;
  };
  var edgeAt = (f) => mix(B2 + 5, -SLANT - 40, expandAt(f));
  var cam3At = (f) => {
    const e = Math.max(0, expandAt(f));
    const hold = ramp(f, HOLD0, EXP0 - HOLD0, EASE.smooth);
    return {
      fx: 0,
      fy: 0,
      cy: 540,
      cx: mix(CAM3.cx, CAM_END.cx, e),
      s: mix(CAM3.s + hold * 0.06, CAM_END.s, e) * (1 + 0.015 * ramp(f, EXP1, 76, EASE.smooth))
    };
  };
  var cam3X = (f) => {
    const c = cam3At(f);
    return c.cx;
  };
  var apertureAt = (f) => ramp(f, HOLD0 - 2, 30, EASE.swift) * (1 - 0.55 * ramp(f, 100, 50, EASE.smooth));
  var focusAt = (f) => -18 + 26 * ramp(f, HOLD0 - 4, 30, EASE.swift);
  var R = 300;
  var DIST = ["0.3", "0.5", "0.7", "1", "2", "5", "∞"];
  var Lens = ({ id, tilt = 0, focus, aperture }) => {
    const th = tilt * Math.PI / 180;
    const cs = Math.cos(th);
    const len = 400 * Math.sin(th);
    const g = (n) => `${n}${id}`;
    const open = mix(128, 74, aperture);
    const blades = 11;
    const rot = aperture * 18;
    const poly = Array.from({ length: blades }, (_, i) => {
      const a = (i / blades * 360 + rot) * (Math.PI / 180);
      return [open * Math.cos(a), open * Math.sin(a)];
    });
    const holePath = poly.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("") + "Z";
    const ridges = [];
    if (tilt > 0) {
      for (let k = -84; k <= 84; k += 5) {
        const ph = k * Math.PI / 180;
        const y = R * Math.sin(ph);
        const xo = -R * cs * Math.cos(ph);
        ridges.push(__hf4.h("line", { key: k, x1: xo - len * 0.32, y1: y, x2: xo - len * 0.7, y2: y, stroke: k % 10 === 0 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.55)", strokeWidth: 2.2 }));
      }
    }
    const arc = (x) => `M${x},${-R} A${R * cs},${R} 0 0 0 ${x},${R}`;
    return __hf4.h(
      "g",
      null,
      __hf4.h(
        "defs",
        null,
        __hf4.h(
          "linearGradient",
          { id: g("side"), x1: "0", y1: -R, x2: "0", y2: R, gradientUnits: "userSpaceOnUse" },
          __hf4.h("stop", { offset: "0", stopColor: C.metal0 }),
          __hf4.h("stop", { offset: "0.16", stopColor: "#4a464e" }),
          __hf4.h("stop", { offset: "0.3", stopColor: C.metal1 }),
          __hf4.h("stop", { offset: "0.72", stopColor: C.metal0 }),
          __hf4.h("stop", { offset: "0.9", stopColor: "#3a1a1e" }),
          __hf4.h("stop", { offset: "1", stopColor: C.metal0 })
        ),
        __hf4.h(
          "radialGradient",
          { id: g("lip"), cx: "-0.25", cy: "-0.35", r: "1.2" },
          __hf4.h("stop", { offset: "0", stopColor: "#4b4950" }),
          __hf4.h("stop", { offset: "0.5", stopColor: C.metal1 }),
          __hf4.h("stop", { offset: "1", stopColor: C.metal0 })
        ),
        __hf4.h(
          "radialGradient",
          { id: g("glass"), cx: "0.42", cy: "0.4", r: "0.7" },
          __hf4.h("stop", { offset: "0", stopColor: "#1a1430" }),
          __hf4.h("stop", { offset: "0.55", stopColor: "#0a0a18" }),
          __hf4.h("stop", { offset: "1", stopColor: "#020206" })
        ),
        __hf4.h(
          "radialGradient",
          { id: g("deep"), cx: "0.5", cy: "0.5", r: "0.5" },
          __hf4.h("stop", { offset: "0", stopColor: "#2a0c1c" }),
          __hf4.h("stop", { offset: "0.6", stopColor: "#0c0612" }),
          __hf4.h("stop", { offset: "1", stopColor: "#040306" })
        ),
        __hf4.h(
          "filter",
          { id: g("soft"), x: "-50%", y: "-50%", width: "200%", height: "200%" },
          __hf4.h("feGaussianBlur", { stdDeviation: "5" })
        ),
        __hf4.h(
          "filter",
          { id: g("soft2"), x: "-50%", y: "-50%", width: "200%", height: "200%" },
          __hf4.h("feGaussianBlur", { stdDeviation: "12" })
        ),
        __hf4.h(
          "clipPath",
          { id: g("iris") },
          __hf4.h("circle", { r: 152 })
        ),
        __hf4.h("path", { id: g("name"), d: "M -186,0 A 186,186 0 1 1 186,0 A 186,186 0 1 1 -186,0" })
      ),
      tilt > 0 && __hf4.h(
        "g",
        null,
        __hf4.h("ellipse", { cx: -len, cy: 0, rx: R * cs, ry: R, fill: `url(#${g("side")})` }),
        __hf4.h("rect", { x: -len, y: -R, width: len, height: 2 * R, fill: `url(#${g("side")})` }),
        __hf4.h("ellipse", { cx: -len, cy: 0, rx: R * cs * 0.9, ry: R * 0.9, fill: "none", stroke: "rgba(0,0,0,0.6)", strokeWidth: 6 }),
        ridges,
        [0.3, 0.72, 0.84].map((t) => __hf4.h("path", { key: t, d: arc(-len * t), fill: "none", stroke: "rgba(0,0,0,0.7)", strokeWidth: 4, transform: `translate(${-R * cs * 0} 0)` })),
        __hf4.h("path", { d: arc(-len * 0.88), fill: "none", stroke: C.red, strokeWidth: 5 })
      ),
      __hf4.h(
        "g",
        { transform: `scale(${cs.toFixed(4)} 1)` },
        __hf4.h("circle", { r: R, fill: `url(#${g("lip")})` }),
        __hf4.h("circle", { r: R - 1, fill: "none", stroke: "rgba(255,255,255,0.14)", strokeWidth: 2 }),
        __hf4.h(
          "g",
          { transform: `rotate(${focus.toFixed(2)})` },
          __hf4.h("circle", { r: 275, fill: "none", stroke: "#141417", strokeWidth: 28 }),
          Array.from({ length: 120 }, (_, i) => __hf4.h("line", { key: i, x1: 0, y1: -288, x2: 0, y2: -263, stroke: i % 2 ? "rgba(0,0,0,0.75)" : "rgba(255,255,255,0.08)", strokeWidth: 3, transform: `rotate(${i * 3})` })),
          __hf4.h("circle", { r: 260, fill: "#101013" }),
          __hf4.h("circle", { r: 260, fill: "none", stroke: "rgba(255,255,255,0.1)", strokeWidth: 1.5 }),
          DIST.map((d, i) => {
            const a = -66 + i * 22;
            return __hf4.h(
              "g",
              { key: d, transform: `rotate(${a})` },
              __hf4.h("line", { x1: 0, y1: -259, x2: 0, y2: -251, stroke: C.cream, strokeWidth: 2.4 }),
              __hf4.h("text", { x: 0, y: -240, textAnchor: "middle", dominantBaseline: "central", fill: d === "∞" ? C.red : C.cream, style: { font: `650 ${d === "∞" ? 24 : 18}px ${FONT.sans}`, fontVariantNumeric: "tabular-nums" } }, d)
            );
          }),
          Array.from({ length: 13 }, (_, i) => __hf4.h("line", { key: `m${i}`, x1: 0, y1: -259, x2: 0, y2: -254, stroke: C.cream2, strokeWidth: 1.4, transform: `rotate(${-66 + i * 11 + 5.5})` }))
        ),
        __hf4.h("path", { d: "M -9,-300 L 9,-300 L 0,-287 Z", fill: C.red }),
        __hf4.h("circle", { r: 226, fill: "#0d0d10" }),
        __hf4.h("circle", { r: 223, fill: "none", stroke: C.red, strokeWidth: 5 }),
        __hf4.h("circle", { r: 219, fill: "#111014" }),
        __hf4.h(
          "text",
          { fill: C.cream2, style: { font: `600 15px ${FONT.sans}`, letterSpacing: "0.32em" } },
          __hf4.h("textPath", { href: `#${g("name")}`, startOffset: "2%" }, `${BRAND.name} 35mm 1:1.2 · BRAND LINE · YOUR LINE HERE · ${BRAND.name} 35mm 1:1.2`)
        ),
        __hf4.h("circle", { r: 170, fill: "#060508" }),
        __hf4.h("circle", { r: 164, fill: `url(#${g("glass")})` }),
        __hf4.h(
          "g",
          { clipPath: `url(#${g("iris")})` },
          __hf4.h("circle", { r: 152, fill: "#0b0a0e" }),
          poly.map((p, i) => {
            const q = poly[(i + 1) % blades];
            const a0 = Math.atan2(p[1], p[0]) + 1.05, a1 = Math.atan2(q[1], q[0]) + 1.05;
            const mid = (a0 + a1) / 2;
            const lit = 0.5 + 0.5 * Math.cos(mid - -2.3);
            const v = Math.round(10 + lit * 30);
            return __hf4.h("path", { key: i, d: `M${p[0]},${p[1]} L${q[0]},${q[1]} L${200 * Math.cos(a1)},${200 * Math.sin(a1)} L${200 * Math.cos(a0)},${200 * Math.sin(a0)} Z`, fill: `rgb(${v},${v - 2},${v + 4})`, stroke: "rgba(255,255,255,0.10)", strokeWidth: 1.4 });
          })
        ),
        __hf4.h("path", { d: holePath, fill: `url(#${g("deep")})` }),
        __hf4.h("circle", { r: open * 0.55, fill: "none", stroke: "rgba(255,80,120,0.22)", strokeWidth: 3 }),
        __hf4.h("circle", { r: open * 0.3, fill: "none", stroke: "rgba(120,255,200,0.16)", strokeWidth: 2 }),
        __hf4.h(
          "g",
          { filter: `url(#${g("soft")})` },
          __hf4.h("path", { d: "M -120,-60 A 135,135 0 0 1 20,-132", fill: "none", stroke: "rgba(255,70,170,0.55)", strokeWidth: 10, strokeLinecap: "round" }),
          __hf4.h("path", { d: "M 70,110 A 130,130 0 0 0 128,20", fill: "none", stroke: "rgba(90,255,190,0.4)", strokeWidth: 8, strokeLinecap: "round" })
        ),
        __hf4.h("path", { d: "M -98,-88 A 132,132 0 0 1 -30,-124", fill: "none", stroke: "rgba(255,255,255,0.75)", strokeWidth: 5, strokeLinecap: "round" }),
        __hf4.h("rect", { x: -40, y: -150, width: 120, height: 46, rx: 20, fill: "rgba(255,255,255,0.07)", transform: "rotate(28)", filter: `url(#${g("soft")})` }),
        __hf4.h("circle", { cx: -62, cy: -60, r: 9, fill: "rgba(255,255,255,0.7)", filter: `url(#${g("soft")})` }),
        __hf4.h("circle", { r: 164, fill: "none", stroke: "rgba(255,255,255,0.12)", strokeWidth: 2 })
      )
    );
  };
  var PanelBg = ({ lx, ly, k = 1 }) => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: `linear-gradient(180deg, ${C.bg0} 0%, ${C.bg1} 55%, ${C.bg2} 100%)` } },
    __hf4.h("div", { style: {
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse 46% 56% at ${lx}px ${ly}px, ${alpha(C.red, 0.34 * k)} 0%, ${alpha(C.red, 0.08 * k)} 45%, ${alpha(C.red, 0)} 75%)`
    } }),
    __hf4.h("div", { style: {
      position: "absolute",
      inset: 0,
      backgroundImage: `radial-gradient(circle, ${alpha(C.red, 0.5)} 1.7px, transparent 2.3px)`,
      backgroundSize: "13px 13px",
      WebkitMaskImage: `radial-gradient(ellipse 60% 70% at ${lx}px ${ly}px, rgba(0,0,0,0.0) 20%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0) 100%)`,
      maskImage: `radial-gradient(ellipse 60% 70% at ${lx}px ${ly}px, rgba(0,0,0,0.0) 20%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0) 100%)`,
      opacity: 0.6 * k
    } })
  );
  var Shot = ({ id, cam, tilt, focus, aperture }) => __hf4.h(
    "svg",
    { width: 1920, height: 1080, viewBox: "0 0 1920 1080", style: { position: "absolute", inset: 0 } },
    __hf4.h(
      "g",
      { transform: camT(cam) },
      __hf4.h("ellipse", { cx: tilt ? -120 : 0, cy: R + 40, rx: R * 1.3, ry: 50, fill: "rgba(0,0,0,0.6)", filter: "blur(20px)" }),
      __hf4.h(Lens, { id, tilt, focus, aperture })
    )
  );
  var Caption = ({ f, at, x, y, kicker, text, tilt, anchor = "left" }) => {
    if (f < at)
      return null;
    const p = ramp(f, at, 9, EASE.overshoot);
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        top: y,
        [anchor]: x,
        transform: `rotate(${tilt}deg) scale(${mix(1.25, 1, p).toFixed(3)})`,
        transformOrigin: anchor === "left" ? "0% 0%" : "100% 0%",
        opacity: Math.min(1, ramp(f, at, 3, EASE.linear)),
        background: C.cream,
        border: `4px solid ${C.ink}`,
        boxShadow: `7px 7px 0 ${C.ink}`,
        padding: "14px 22px 16px"
      } },
      __hf4.h("div", { style: { ...type(22, 800, { caps: true }), color: C.red, letterSpacing: "0.16em" } }, kicker),
      __hf4.h("div", { style: { ...type(40, 850), color: C.ink, marginTop: 6, whiteSpace: "nowrap" } }, text)
    );
  };
  var SpeedLines = ({ f, at, cx, cy }) => {
    const t = (f - at) / 12;
    if (t < 0 || t > 1)
      return null;
    return __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", inset: 0, opacity: 1 - EASE.out(t) } }, Array.from({ length: 40 }, (_, i) => {
      const h = Math.sin(i * 91.7) * 43758.5;
      const r = h - Math.floor(h);
      const a = i / 40 * Math.PI * 2 + r * 0.1;
      const r0 = 470 + r * 160 + t * 120;
      return __hf4.h("line", { key: i, x1: cx + Math.cos(a) * r0, y1: cy + Math.sin(a) * r0, x2: cx + Math.cos(a) * 1300, y2: cy + Math.sin(a) * 1300, stroke: i % 3 ? C.cream : C.red, strokeWidth: 2 + r * 4, strokeOpacity: 0.5 });
    }));
  };
  var Headline = ({ f }) => __hf4.h(
    "div",
    { style: { position: "absolute", left: 120, top: 300, color: C.cream } },
    __hf4.h(
      "div",
      { style: { opacity: ramp(f, TITLE - 2, 10, EASE.out) } },
      __hf4.h(ShotcraftWordmark, { size: 30, markScale: 1.7, gap: 16, tone: "dark", color: C.cream })
    ),
    __hf4.h(
      "div",
      { style: { ...type(150, 850), marginTop: 26, lineHeight: 0.98 } },
      __hf4.h(TextReveal, { text: "Your\nline here.", by: "line", variant: "rise", start: TITLE, each: 20, gap: 6, unitStyle: (i) => i === 1 ? { color: C.cream } : {} })
    ),
    __hf4.h(
      "div",
      { style: { ...type(38, 500), color: C.cream2, marginTop: 34, maxWidth: 640 } },
      __hf4.h(TextReveal, { text: "Three angles, cut on the beat.", by: "word", variant: "blur", start: TITLE + 14, each: 14, gap: 3 })
    )
  );
  var ComicPanelSplit = () => {
    const f = useCurrentFrame3();
    const focus = focusAt(f);
    const aperture = apertureAt(f);
    if (f >= EXP1) {
      return __hf4.h(
        AbsoluteFill,
        { style: { background: C.bg2, overflow: "hidden" } },
        __hf4.h(PanelBg, { lx: CAM_END.cx, ly: 540 }),
        __hf4.h(Shot, { id: "end", cam: cam3At(f), focus, aperture }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(90deg, ${alpha(C.bg2, 0.92)} 0%, ${alpha(C.bg2, 0.6)} 34%, ${alpha(C.bg2, 0)} 52%)` } }),
        __hf4.h(Headline, { f }),
        __hf4.h(Vignette, { strength: 0.5, inner: 0.45, color: "#050102" }),
        __hf4.h(Grain, { opacity: 0.08, blend: "soft-light" })
      );
    }
    if (f < SPLIT) {
      const push = ramp(f, 0, SPLIT, EASE.linear);
      return __hf4.h(
        AbsoluteFill,
        { style: { background: C.bg2, overflow: "hidden" } },
        __hf4.h(PanelBg, { lx: 1100, ly: 520 }),
        __hf4.h(Shot, { id: "open", cam: { ...CAM_OPEN, s: CAM_OPEN.s * (1 + 0.04 * push) }, tilt: 38, focus, aperture }),
        __hf4.h(Vignette, { strength: 0.5, inner: 0.45, color: "#050102" }),
        __hf4.h(Grain, { opacity: 0.08, blend: "soft-light" })
      );
    }
    const hold = ramp(f, HOLD0, EXP0 - HOLD0, EASE.smooth);
    const e = edgeAt(f);
    const seamV = velocity(edgeAt, f);
    const contentV = velocity(cam3X, f);
    const cut = (k) => SPLIT + k * BEAT;
    const panels = [
      {
        clip: `polygon(0px 0px, ${B1 - HALF}px 0px, ${B1 - SLANT - HALF}px 1080px, 0px 1080px)`,
        ox: 330,
        bg: { lx: 380, ly: 560 },
        shot: __hf4.h(Shot, { id: "p1", cam: { ...CAM1, s: CAM1.s * (1 + 0.035 * hold) }, tilt: 38, focus, aperture })
      },
      {
        clip: `polygon(${B1 + HALF}px 0px, ${B2 - HALF}px 0px, ${B2 - SLANT - HALF}px 1080px, ${B1 - SLANT + HALF}px 1080px)`,
        ox: 962,
        bg: { lx: 1e3, ly: 900 },
        shot: __hf4.h(Shot, { id: "p2", cam: { ...CAM2, s: CAM2.s * (1 + 0.03 * hold) }, focus, aperture })
      },
      {
        clip: `polygon(${e + HALF}px 0px, 1920px 0px, 1920px 1080px, ${e - SLANT + HALF}px 1080px)`,
        ox: 1610,
        bg: { lx: 1640, ly: 540 },
        shot: __hf4.h(Shot, { id: "p3", cam: cam3At(f), focus, aperture })
      }
    ];
    const seam = (x, at, key) => {
      const d = ramp(f, at - 1, 3, EASE.out);
      if (d <= 0)
        return null;
      const y2 = -20 + 1120 * d;
      const x2 = x - SLANT * ((y2 + 20) / 1080);
      return __hf4.h(
        "g",
        { key },
        __hf4.h("line", { x1: x + 4, y1: -20, x2: x2 + 4, y2, stroke: "rgba(0,0,0,0.55)", strokeWidth: 34, filter: "url(#seamSoft)" }),
        __hf4.h("line", { x1: x, y1: -20, x2, y2, stroke: C.ink, strokeWidth: 2 * HALF + 2 }),
        __hf4.h("line", { x1: x, y1: -20, x2, y2, stroke: C.cream, strokeWidth: 2 * HALF - 7 })
      );
    };
    const capOut = 1 - ramp(f, EXP0 + 1, 6, EASE.exit);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: C.ink, overflow: "hidden" } },
      f < cut(2) + 2 && __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0 } },
        __hf4.h(PanelBg, { lx: 1100, ly: 520 }),
        __hf4.h(Shot, { id: "under", cam: { ...CAM_OPEN, s: CAM_OPEN.s * 1.04 }, tilt: 38, focus, aperture }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: C.ink, opacity: 0.72 } })
      ),
      panels.map((p, i) => {
        if (f < cut(i))
          return null;
        const pop = ramp(f, cut(i), POP, EASE.snappy);
        const flash = 1 - ramp(f, cut(i), 4, EASE.out);
        return __hf4.h(
          "div",
          { key: i, style: {
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            clipPath: p.clip,
            zIndex: i === 2 ? 3 : 1,
            transform: `scale(${mix(1.07, 1, pop).toFixed(4)})`,
            transformOrigin: `${p.ox}px 540px`
          } },
          __hf4.h(PanelBg, { lx: p.bg.lx, ly: p.bg.ly }),
          i === 2 ? __hf4.h(SpeedBlur, { vx: contentV, amount: 0.14, max: 20 }, p.shot) : p.shot,
          i === 2 && __hf4.h(SpeedLines, { f, at: cut(2), cx: CAM3.cx, cy: 540 }),
          flash > 0.01 && __hf4.h("div", { style: { position: "absolute", inset: 0, background: C.cream, opacity: 0.55 * flash } }),
          i === 0 && __hf4.h(Caption, { f, at: cut(0) + CAP, x: 88, y: 96, kicker: "Shot 01 · Wide", text: "Brand line.", tilt: -2 }),
          i === 1 && __hf4.h(Caption, { f, at: cut(1) + CAP, x: 800, y: 810, kicker: "Shot 02 · Close", text: "0.3 m → ∞", tilt: 1.5 }),
          i === 2 && __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, opacity: capOut } },
            __hf4.h(Caption, { f, at: cut(2) + CAP, x: 92, y: 96, kicker: "Shot 03 · Macro", text: "f/1.2", tilt: -1.5, anchor: "right" })
          )
        );
      }),
      __hf4.h(
        "svg",
        { width: 1920, height: 1080, style: { position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "filter",
            { id: "seamSoft", x: "-50%", y: "-10%", width: "200%", height: "120%" },
            __hf4.h("feGaussianBlur", { stdDeviation: "8" })
          )
        ),
        e > B1 + HALF && seam(B1, cut(1), "s1")
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" } },
        __hf4.h(
          SpeedBlur,
          { vx: seamV, amount: 0.1, max: 18 },
          __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", inset: 0, overflow: "visible" } }, f < EXP0 ? seam(B2, cut(2), "s2") : seam(e, cut(2), "s2"))
        )
      ),
      __hf4.h(Vignette, { strength: 0.5, inner: 0.45, color: "#050102", style: { zIndex: 7 } }),
      __hf4.h(Grain, { opacity: 0.08, blend: "soft-light", style: { zIndex: 8 } })
    );
  };

  window.HFScene = ComicPanelSplit;
})();
