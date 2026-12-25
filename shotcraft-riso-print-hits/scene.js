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
  var MARK_PATHS = {
    // 中性几何标志：圆环（外半径 48、内半径 26，反向绕行形成镂空）+ 右下一条斜条。
    // 斜条落在原斜切的显露区域内，cutProgress 的划入裁切仍然成立。
    frame: "M16 64a48 48 0 1 0 96 0a48 48 0 1 0 -96 0Z M38 64a26 26 0 1 1 52 0a26 26 0 1 1 -52 0Z",
    cut: "M96 48h20L84 84H64L96 48Z"
  };

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var useCurrentFrame2 = __hf3.getFrame;
  var RISO_MISREGISTRATION_HIT_DURATION = 120;
  var HIT = 28;
  var SNAP = 72;
  var AX = 20;
  var AY = 8;
  var OMEGA = 2 * Math.PI / 18;
  var TAU = 60;
  var PAPER = "#f3eee2";
  var FLUO = "#ff4fa3";
  var BLUE = "#1f5fc4";
  var inCubic = bezier(0.55, 0.055, 0.675, 0.19);
  var SANS = FONT.sans;
  var Plate = ({ color, dx, dy, scale = 1 }) => __hf3.h(
    "div",
    { style: {
      position: "absolute",
      left: 120,
      top: 250,
      transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${scale})`,
      transformOrigin: "30% 60%",
      mixBlendMode: "multiply",
      color,
      fontFamily: SANS,
      fontWeight: 900,
      fontSize: 300,
      lineHeight: 0.84,
      letterSpacing: "-0.045em",
      whiteSpace: "nowrap"
    } },
    __hf3.h(
      "div",
      null,
      "CRA",
      __hf3.h("span", { style: { marginRight: "-0.01em" } }, "F"),
      "T IT"
    ),
    __hf3.h("div", null, "LOUD.")
  );
  var SUN_R = 372;
  var SUN_STEP = 22;
  var SUN_DOTS = (() => {
    const out = [];
    const n = Math.ceil(SUN_R / SUN_STEP);
    for (let iy = -n; iy <= n; iy++) {
      for (let ix = -n; ix <= n; ix++) {
        const x = ix * SUN_STEP + (iy % 2 ? SUN_STEP / 2 : 0);
        const y = iy * SUN_STEP * 0.866;
        const d = Math.hypot(x, y) / SUN_R;
        if (d > 1)
          continue;
        const tone = 1 - Math.pow(d, 2.4);
        const r = SUN_STEP / 2 * 1.1 * Math.sqrt(tone);
        if (r > 0.9)
          out.push({ x, y, r });
      }
    }
    return out;
  })();
  var Sun = ({ reveal }) => __hf3.h(
    "svg",
    { width: SUN_R * 2 + 40, height: SUN_R * 2 + 40, viewBox: `${-SUN_R - 20} ${-SUN_R - 20} ${SUN_R * 2 + 40} ${SUN_R * 2 + 40}`, style: {
      position: "absolute",
      left: 1090,
      top: 108,
      mixBlendMode: "multiply",
      // 墨辊擦入：自上而下的硬边遮罩（印刷是一次滚过，不是淡入）
      clipPath: `inset(0 0 ${((1 - reveal) * 100).toFixed(2)}% 0)`
    } },
    __hf3.h("g", { fill: FLUO }, SUN_DOTS.map((d, i) => __hf3.h("circle", { key: i, cx: d.x, cy: d.y, r: d.r })))
  );
  var RegMark = ({ x, y }) => __hf3.h(
    "svg",
    { width: 40, height: 40, viewBox: "0 0 40 40", style: { position: "absolute", left: x - 20, top: y - 20, mixBlendMode: "multiply" } },
    __hf3.h(
      "g",
      { fill: "none", stroke: BLUE, strokeWidth: 1.6, opacity: 0.75 },
      __hf3.h("circle", { cx: 20, cy: 20, r: 9 }),
      __hf3.h("path", { d: "M20 1 V39 M1 20 H39" })
    )
  );
  var Stamp = ({ s, o }) => __hf3.h(
    "svg",
    { width: 300, height: 300, viewBox: "-130 -130 260 260", style: { position: "absolute", left: 1480, top: 500, mixBlendMode: "multiply", opacity: o, transform: `rotate(-14deg) scale(${s.toFixed(4)})` } },
    __hf3.h(
      "defs",
      null,
      __hf3.h("path", { id: "rmh-ring", d: "M -88 0 A 88 88 0 1 1 88 0 A 88 88 0 1 1 -88 0" })
    ),
    __hf3.h(
      "g",
      { fill: "none", stroke: BLUE, strokeWidth: 5 },
      __hf3.h("circle", { r: 122 }),
      __hf3.h("circle", { r: 66, strokeWidth: 3 })
    ),
    __hf3.h(
      "text",
      { fill: BLUE, style: { fontFamily: FONT.mono, fontSize: 28, fontWeight: 700 } },
      __hf3.h("textPath", { href: "#rmh-ring", textLength: 540, lengthAdjust: "spacing" }, "ON REGISTER ✶ BRAND ✶")
    ),
    __hf3.h(
      "g",
      { transform: "rotate(14) scale(0.64) translate(-68 -64)", fill: BLUE },
      __hf3.h("path", { d: MARK_PATHS.frame }),
      __hf3.h("path", { d: MARK_PATHS.cut })
    )
  );
  var slideAt = (f) => mix(1700, 0, ramp(f, 20, HIT - 20, inCubic));
  var RisoMisregistrationHit = () => {
    const frame = useCurrentFrame2();
    const split = frame >= HIT && frame < SNAP;
    const slideX = frame < HIT ? slideAt(frame) : 0;
    const vx = frame >= 20 && frame < HIT ? velocity(slideAt, frame) : 0;
    const t = frame - HIT;
    const m = split ? Math.cos(OMEGA * t) * Math.exp(-t / TAU) : 0;
    const dx = AX * m;
    const dy = AY * m;
    const pulse = frame >= SNAP && frame < SNAP + 4 ? 1 + 0.03 * (1 - (frame - SNAP) / 4) : 1;
    const th = frame - HIT;
    const kick = th >= 0 && th < 10 ? 1 + 0.012 * Math.exp(-th / 2.5) : 1;
    const cam = 1 + 0.012 * ramp(frame, 0, 110, EASE.smooth);
    const sp = ramp(frame, SNAP, 4, EASE.out);
    const stampS = frame < SNAP ? 1.5 : mix(1.5, 1, sp);
    const stampO = frame < SNAP ? 0 : Math.min(1, sp * 2.5);
    const sunReveal = ramp(frame, 0, 16, EASE.swift);
    const info = (i) => {
      const p = ramp(frame, 4 + i * 4, 14, EASE.snappy);
      return { opacity: p, transform: `translateY(${((1 - p) * 26).toFixed(2)}px)` };
    };
    return __hf3.h(
      "div",
      { style: { width: 1920, height: 1080, background: PAPER, position: "relative", overflow: "hidden" } },
      __hf3.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${(cam * kick).toFixed(5)})`, transformOrigin: "40% 50%" } },
        __hf3.h("div", { style: { position: "absolute", inset: 0, background: "radial-gradient(ellipse 72% 70% at 42% 44%, #f8f4ea 0%, #f3eee2 58%, #e8e1d1 100%)" } }),
        __hf3.h(Grain, { opacity: 0.11, step: 1e5, scale: 2.4, freq: 0.55, blend: "multiply" }),
        __hf3.h(Sun, { reveal: sunReveal }),
        __hf3.h(RegMark, { x: 64, y: 64 }),
        __hf3.h(RegMark, { x: 1856, y: 64 }),
        __hf3.h(RegMark, { x: 64, y: 1016 }),
        __hf3.h(RegMark, { x: 1856, y: 1016 }),
        __hf3.h(
          "div",
          { style: {
            position: "absolute",
            left: 120,
            right: 120,
            top: 104,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: FONT.mono,
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: "0.12em",
            color: BLUE,
            mixBlendMode: "multiply",
            opacity: ramp(frame, 0, 10, EASE.out)
          } },
          __hf3.h("span", null, "BRAND — Nº 07"),
          __hf3.h("span", null, "TWO-COLOUR RISO · 1 OF 300")
        ),
        __hf3.h("div", { style: { position: "absolute", left: 120, right: 120, top: 150, height: 4, background: BLUE, mixBlendMode: "multiply", transformOrigin: "0 50%", transform: `scaleX(${ramp(frame, 0, 18, EASE.snappy).toFixed(4)})` } }),
        __hf3.h("div", { style: { position: "absolute", left: 120, right: 120, top: 878, height: 4, background: BLUE, mixBlendMode: "multiply", transformOrigin: "0 50%", transform: `scaleX(${ramp(frame, 2, 18, EASE.snappy).toFixed(4)})` } }),
        __hf3.h("div", { style: { position: "absolute", left: 120, right: 120, top: 906, display: "grid", gridTemplateColumns: "1.25fr 1fr 1fr", gap: 48, color: BLUE, mixBlendMode: "multiply" } }, [
          ["SHOT RECIPE CARDS", "Cinematic product films"],
          ["ONE PROMPT", "To a finished promo"],
          ["BUILT FOR MOTION", "For any coding agent"]
        ].map(([a, b], i) => __hf3.h(
          "div",
          { key: i, style: info(i) },
          __hf3.h("div", { style: { fontFamily: SANS, fontSize: 40, fontWeight: 850, letterSpacing: "-0.01em", lineHeight: 1.1 } }, a),
          __hf3.h("div", { style: { fontFamily: SANS, fontSize: 32, fontWeight: 450, letterSpacing: "-0.01em", lineHeight: 1.35, marginTop: 6 } }, b)
        ))),
        frame >= 20 && frame < HIT && __hf3.h(
          SpeedBlur,
          { vx, amount: 0.09, max: 34 },
          __hf3.h(
            "div",
            { style: { position: "absolute", inset: 0, transform: `translateX(${slideX.toFixed(1)}px)` } },
            __hf3.h(Plate, { color: FLUO, dx: 0, dy: 0 }),
            __hf3.h(Plate, { color: BLUE, dx: 0, dy: 0 })
          )
        ),
        frame >= HIT && __hf3.h(
          __hf3.Fragment,
          null,
          __hf3.h(Plate, { color: FLUO, dx: -dx, dy, scale: pulse }),
          __hf3.h(Plate, { color: BLUE, dx, dy: -dy, scale: pulse })
        ),
        __hf3.h(Stamp, { s: stampS, o: stampO })
      ),
      __hf3.h(Grain, { opacity: 0.2, step: 1e5, freq: 1.25, blend: "screen" }),
      __hf3.h(Vignette, { strength: 0.13, inner: 0.55, color: "#5a4a32" })
    );
  };

  window.HFScene = RisoMisregistrationHit;
})();
