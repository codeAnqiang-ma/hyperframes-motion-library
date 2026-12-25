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
  var Backdrop = ({ tone = "light", light = { x: 0.32, y: 0.18 }, accent, grain, vignette, drift = 0, style }) => {
    const frame = useCurrentFrame();
    const dark = tone === "dark";
    const dx = drift * Math.sin(frame / 90);
    const dy = drift * 0.6 * Math.cos(frame / 110);
    const base = dark ? "linear-gradient(180deg, #13151b 0%, #0c0d11 55%, #08090c 100%)" : "linear-gradient(180deg, #f6f6f4 0%, #efefec 55%, #e8e8e4 100%)";
    const glow = dark ? "rgba(150,160,200,0.16)" : "rgba(255,255,255,0.95)";
    const lx = `calc(${light.x * 100}% + ${dx.toFixed(2)}px)`;
    const ly = `calc(${light.y * 100}% + ${dy.toFixed(2)}px)`;
    const tint = accent ? `radial-gradient(ellipse 55% 60% at ${(1 - light.x) * 100}% ${(1 - light.y * 0.4) * 100}%, rgba(${rgb(accent)},${dark ? 0.14 : 0.07}) 0%, rgba(${rgb(accent)},0) 70%), ` : "";
    return __hf.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden", background: base, ...style } },
      __hf.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: `${tint}radial-gradient(ellipse 62% 70% at ${lx} ${ly}, ${glow} 0%, rgba(255,255,255,0) 72%)`
      } }),
      __hf.h(Vignette, { strength: vignette ?? (dark ? 0.5 : 0.14), color: dark ? "#000000" : "#2a2c36", inner: 0.45 }),
      (grain ?? (dark ? 0.08 : 0.05)) > 0 && __hf.h(Grain, { opacity: grain ?? (dark ? 0.08 : 0.05), blend: dark ? "soft-light" : "overlay" })
    );
  };

  var __hf2 = window.HFNative;
  var React2 = __hf2.React;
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
    const id = React2.useId().replace(/[^a-zA-Z0-9]/g, "");
    const fp = Math.max(0, Math.min(1, frameProgress));
    const cp = Math.max(0, Math.min(1, cutProgress));
    return __hf2.h(
      "svg",
      { width: size, height: size, viewBox: "0 0 128 128", style: { display: "block", overflow: "visible", ...style } },
      __hf2.h(
        "defs",
        null,
        __hf2.h(
          "clipPath",
          { id: `f${id}` },
          __hf2.h("rect", { x: 16, y: 0, width: 96 * fp, height: 128 })
        ),
        __hf2.h(
          "clipPath",
          { id: `c${id}` },
          __hf2.h("polygon", { points: `56,84 ${56 + 36 * cp},${84 - 36 * cp} ${84 + 36 * cp},${84 - 36 * cp} 84,84` })
        )
      ),
      fp > 0 && __hf2.h("path", { d: MARK_PATHS.frame, fill: frameColor ?? (tone === "dark" ? BRAND.paper : BRAND.ink), clipPath: fp < 1 ? `url(#f${id})` : void 0 }),
      cp > 0 && __hf2.h("path", { d: MARK_PATHS.cut, fill: cutColor ?? BRAND.amber, clipPath: cp < 1 ? `url(#c${id})` : void 0 })
    );
  };

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var AbsoluteFill = __hf3.AbsoluteFill;
  var spring = window.HFFrameMath.spring;
  var useCurrentFrame2 = __hf3.getFrame;
  var NEEDLE_SWEEP_SELFTEST_DURATION = 140;
  var AMBER = "#f59e0b";
  var AMBER_HI = "#fcd34d";
  var RED = "#ef4444";
  var INK1 = "#f3f4f7";
  var INK3 = "#737885";
  var CARD_W = 1500;
  var CARD_H = 640;
  var CARD_X = (1920 - CARD_W) / 2;
  var CARD_Y = (1080 - CARD_H) / 2 + 10;
  var GA_W = CARD_W / 3;
  var R = 148;
  var CX = GA_W / 2;
  var CY = 220;
  var polar = (a, r) => [
    CX + r * Math.cos(a * Math.PI / 180),
    CY + r * Math.sin(a * Math.PI / 180)
  ];
  var arcPath = (d0, d1, r) => {
    const [x0, y0] = polar(135 + d0, r);
    const [x1, y1] = polar(135 + Math.max(d0 + 0.01, d1), r);
    const large = d1 - d0 > 180 ? 1 : 0;
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };
  var GAUGES = [
    { start: 12, target: 190, name: "CPU" },
    { start: 16, target: 120, name: "GPU" },
    { start: 20, target: 235, name: "Network" }
  ];
  var STIFF = 120;
  var dampingFor = (target) => {
    const p = Math.min(0.5, 8 / (270 - target));
    const lp = Math.log(p);
    const zeta = -lp / Math.sqrt(Math.PI * Math.PI + lp * lp);
    return 2 * zeta * Math.sqrt(STIFF);
  };
  var needleAngle = (frame, s, target) => {
    if (frame <= s)
      return 0;
    if (frame <= s + 12)
      return 270 * ramp(frame, s, 12, (x) => 1 - Math.pow(1 - x, 3));
    if (frame >= s + 46)
      return target;
    const k = spring({ frame: frame - (s + 12), fps: 30, config: { stiffness: STIFF, damping: dampingFor(target), mass: 1 } });
    return mix(270, target, k);
  };
  var Gauge = ({ start, target, name }) => {
    const frame = useCurrentFrame2();
    const d = needleAngle(frame, start, target);
    const dPrev = needleAngle(frame - 1, start, target);
    const settle = start + 32;
    const value = Math.round(target / 270 * 100);
    const pop = ramp(frame, settle, 9, EASE.overshoot);
    const popOp = ramp(frame, settle, 4, EASE.out);
    const nameOp = ramp(frame, settle + 3, 10, EASE.out);
    const on = ramp(frame, start - 4, 10, EASE.out);
    const swept = frame <= start + 12 ? d : 270;
    const calm = ramp(frame, start + 12, 24, EASE.smooth);
    const ticks = [];
    for (let k = 0; k <= 30; k++) {
      const dd = k * 9;
      const major = k % 3 === 0;
      const a = 135 + dd;
      const [x0, y0] = polar(a, R - 10);
      const [x1, y1] = polar(a, major ? R - 30 : R - 20);
      const lit = swept >= dd - 0.5 ? 1 - calm : 0;
      const red = dd >= 225;
      const base = red ? 0.55 : 0.22;
      ticks.push(__hf3.h("line", { key: k, x1: x0, y1: y0, x2: x1, y2: y1, stroke: red ? RED : "#ffffff", strokeOpacity: (base + (red ? 0.4 : 0.6) * lit) * on, strokeWidth: major ? 3 : 1.6, strokeLinecap: "round" }));
      if (major) {
        const [lx, ly] = polar(a, R - 52);
        ticks.push(__hf3.h("text", { key: `l${k}`, x: lx, y: ly, textAnchor: "middle", dominantBaseline: "central", fontFamily: FONT.sans, fontSize: 16, fontWeight: 500, fill: red ? "#f87171" : "#ffffff", fillOpacity: (red ? 0.7 : 0.38 + 0.4 * lit) * on, style: { fontVariantNumeric: "tabular-nums" } }, k / 3 * 10));
      }
    }
    const needle = (deg, opacity, key) => {
      const [tx, ty] = polar(135, R - 13);
      const len = Math.hypot(tx - CX, ty - CY);
      return __hf3.h(
        "g",
        { key, transform: `rotate(${(135 + deg).toFixed(3)} ${CX} ${CY})`, opacity },
        __hf3.h("path", { d: `M ${CX - 34} ${CY - 5} L ${CX + len} ${CY - 1.6} Q ${CX + len + 3.5} ${CY} ${CX + len} ${CY + 1.6} L ${CX - 34} ${CY + 5} Z`, fill: "url(#nssNeedle)" })
      );
    };
    const dv = d - dPrev;
    const ghosts = Math.abs(dv) > 4 ? [1, 2, 3, 4].map((g) => needle(d - dv * g / 4, 0.16 * (1 - g / 5), `gh${g}`)) : null;
    return __hf3.h(
      "div",
      { style: { width: GA_W, height: 500, position: "relative" } },
      __hf3.h(
        "svg",
        { width: GA_W, height: 420, style: { overflow: "visible" } },
        __hf3.h(
          "defs",
          null,
          __hf3.h(
            "linearGradient",
            { id: "nssNeedle", x1: "0", y1: "0", x2: "1", y2: "0" },
            __hf3.h("stop", { offset: "0", stopColor: "#b45309" }),
            __hf3.h("stop", { offset: "0.55", stopColor: AMBER }),
            __hf3.h("stop", { offset: "1", stopColor: AMBER_HI })
          ),
          __hf3.h(
            "radialGradient",
            { id: "nssHub", cx: "0.38", cy: "0.32", r: "0.7" },
            __hf3.h("stop", { offset: "0", stopColor: "#6b7080" }),
            __hf3.h("stop", { offset: "1", stopColor: "#1c1d23" })
          ),
          __hf3.h(
            "radialGradient",
            { id: "nssFace", cx: "0.5", cy: "0.42", r: "0.6" },
            __hf3.h("stop", { offset: "0", stopColor: "#ffffff", stopOpacity: 0.05 }),
            __hf3.h("stop", { offset: "1", stopColor: "#ffffff", stopOpacity: 0.01 })
          ),
          __hf3.h(
            "filter",
            { id: "nssGlow", x: "-50%", y: "-50%", width: "200%", height: "200%" },
            __hf3.h("feGaussianBlur", { stdDeviation: "6" })
          )
        ),
        __hf3.h("circle", { cx: CX, cy: CY, r: R + 20, fill: "url(#nssFace)", stroke: "#ffffff", strokeOpacity: 0.07 * on, strokeWidth: 1, opacity: on }),
        __hf3.h("path", { d: arcPath(0, 270, R), fill: "none", stroke: "#ffffff", strokeOpacity: 0.07, strokeWidth: 8, strokeLinecap: "round" }),
        __hf3.h("path", { d: arcPath(225, 270, R), fill: "none", stroke: RED, strokeOpacity: 0.45 * on, strokeWidth: 8, strokeLinecap: "round" }),
        d > 0.5 && __hf3.h(
          __hf3.Fragment,
          null,
          __hf3.h("path", { d: arcPath(0, d, R), fill: "none", stroke: AMBER, strokeOpacity: 0.45, strokeWidth: 10, strokeLinecap: "round", filter: "url(#nssGlow)" }),
          __hf3.h("path", { d: arcPath(0, d, R), fill: "none", stroke: AMBER, strokeWidth: 8, strokeLinecap: "round" })
        ),
        ticks,
        ghosts,
        __hf3.h("g", { filter: "url(#nssGlow)", opacity: 0.55 }, needle(d, 1)),
        needle(d, 1),
        __hf3.h("circle", { cx: CX, cy: CY, r: 19, fill: "url(#nssHub)", stroke: "#ffffff", strokeOpacity: 0.12, strokeWidth: 1 }),
        __hf3.h("circle", { cx: CX, cy: CY, r: 6, fill: AMBER })
      ),
      __hf3.h(
        "div",
        { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: 340,
          textAlign: "center",
          opacity: popOp,
          transform: `scale(${mix(0.4, 1, pop).toFixed(4)})`,
          fontFamily: FONT.sans,
          whiteSpace: "nowrap"
        } },
        __hf3.h("span", { style: { fontWeight: 700, fontSize: 64, color: INK1, letterSpacing: tracking(64), fontVariantNumeric: "tabular-nums" } }, value),
        __hf3.h("span", { style: { fontWeight: 600, fontSize: 30, color: INK3, marginLeft: 6 } }, "%")
      ),
      __hf3.h("div", { style: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 424,
        textAlign: "center",
        opacity: nameOp,
        transform: `translateY(${mix(6, 0, nameOp)}px)`,
        fontFamily: FONT.sans,
        fontSize: 22,
        fontWeight: 600,
        letterSpacing: tracking(22, true),
        textTransform: "uppercase",
        color: INK3
      } }, name)
    );
  };
  var NeedleSweepSelftest = () => {
    const frame = useCurrentFrame2();
    const inP = ramp(frame, 0, 12, EASE.snappy);
    const done = ramp(frame, 60, 8, EASE.out);
    const pulse = 0.5 + 0.5 * Math.cos(frame / 14 * Math.PI);
    return __hf3.h(
      AbsoluteFill,
      { style: { background: "#0c0d11", overflow: "hidden", fontFamily: FONT.sans } },
      __hf3.h(Backdrop, { tone: "dark", light: { x: 0.5, y: 0.25 }, grain: 0 }),
      __hf3.h(
        "div",
        { style: {
          position: "absolute",
          left: CARD_X,
          top: CARD_Y,
          width: CARD_W,
          height: CARD_H,
          background: "linear-gradient(180deg, #1a1c22 0%, #141519 100%)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 26,
          boxSizing: "border-box",
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), ${softShadow(40, { color: "#000000", strength: 2.2 })}`,
          opacity: inP,
          transform: `translateY(${mix(18, 0, inP).toFixed(2)}px)`
        } },
        __hf3.h(ShotcraftMark, { size: 62, tone: "dark", style: { position: "absolute", left: 40, top: 30 } }),
        __hf3.h(
          "div",
          { style: { position: "absolute", left: 122, top: 36 } },
          __hf3.h("div", { style: { fontSize: 32, fontWeight: 650, color: INK1, letterSpacing: tracking(32) } }, "Render node health"),
          __hf3.h(
            "div",
            { style: { marginTop: 7, fontSize: 19, fontWeight: 500, color: INK3 } },
            __hf3.h("span", { style: { fontFamily: BRAND.font, fontWeight: 600, color: "#a3a8b4" } }, BRAND.name),
            " · render-node-02 · 3 sensors"
          )
        ),
        __hf3.h(
          "div",
          { style: {
            position: "absolute",
            right: 44,
            top: 42,
            height: 40,
            padding: "0 16px 0 13px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            borderRadius: 20,
            background: done > 0.5 ? "rgba(52,211,153,0.10)" : "rgba(245,158,11,0.10)",
            border: `1px solid ${done > 0.5 ? "rgba(52,211,153,0.25)" : "rgba(245,158,11,0.25)"}`,
            fontSize: 18,
            fontWeight: 600,
            color: done > 0.5 ? "#6ee7b7" : "#fbbf24",
            whiteSpace: "nowrap"
          } },
          __hf3.h("span", { style: {
            width: 9,
            height: 9,
            borderRadius: 5,
            background: done > 0.5 ? "#34d399" : AMBER,
            opacity: done > 0.5 ? 1 : 0.45 + 0.55 * pulse
          } }),
          done > 0.5 ? "Ready to render" : "Running self-test…"
        ),
        __hf3.h("div", { style: { position: "absolute", left: 44, right: 44, top: 122, height: 1, background: "rgba(255,255,255,0.06)" } }),
        __hf3.h("div", { style: { position: "absolute", left: 0, top: 136, display: "flex" } }, GAUGES.map((g, i) => __hf3.h(Gauge, { key: i, start: g.start, target: g.target, name: g.name })))
      ),
      __hf3.h(Grain, { opacity: 0.07, blend: "soft-light" })
    );
  };

  window.HFScene = NeedleSweepSelftest;
})();
