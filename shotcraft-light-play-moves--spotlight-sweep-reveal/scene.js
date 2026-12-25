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
  var SPOTLIGHT_SWEEP_REVEAL_DURATION = 170;
  var V = {
    bg0: "#1a0a0d",
    bg1: "#0f0507",
    bg2: "#070203",
    velvet: "#5a1622",
    velvetDeep: "#22080c",
    warm: "#ffe6c2",
    // 钨丝暖白
    ink: "#f8efe2",
    gold: "#e3bd7f",
    ink2: "#c9b39d"
  };
  var CX = 960;
  var CY = 470;
  var AMP = 600;
  var PERIOD = 50;
  var SWING0 = 8;
  var SWING_END = SWING0 + PERIOD * 2.25;
  var IRIS_END = SWING_END + 20;
  var LAMP_Y = -160;
  var FLOOR_Y = 868;
  var R0 = 360;
  var outCubic = bezier(0.215, 0.61, 0.355, 1);
  var rnd = (i) => {
    const s = Math.sin(i * 91.7 + 13.1) * 43758.5453;
    return s - Math.floor(s);
  };
  var spotAt = (f) => {
    const sf = Math.min(Math.max(f, SWING0), SWING_END);
    const th = -Math.PI / 2 + 2 * Math.PI * (sf - SWING0) / PERIOD;
    const env = 1 - ramp(sf, SWING0 + PERIOD * 0.75, SWING_END - SWING0 - PERIOD * 0.75, EASE.smooth);
    const u = Math.sin(th) * env;
    return { x: CX + AMP * u, y: CY + 26 - 44 * u * u };
  };
  var FLICKER = [0, 0.55, 0.15, 0.8, 0.45, 1];
  var lampOn = (f) => f < 4 ? 0 : f >= 10 ? 1 : FLICKER[Math.min(5, f - 4)];
  var Title = ({ color, style }) => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      left: 0,
      right: 0,
      top: CY - 130,
      height: 260,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      ...style
    } },
    __hf4.h(
      "div",
      { style: { fontFamily: SERIF, fontSize: 220, fontWeight: 500, letterSpacing: "-0.035em", lineHeight: 1, color, whiteSpace: "nowrap" } },
      "Your line ",
      __hf4.h("span", { style: { fontStyle: "italic", fontWeight: 400, letterSpacing: "-0.02em" } }, "here.")
    )
  );
  var CURTAIN = `repeating-linear-gradient(90deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0) 46px, rgba(255,210,200,0.10) 70px, rgba(0,0,0,0) 96px, rgba(0,0,0,0.55) 132px),repeating-linear-gradient(90deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0.3) 210px, rgba(0,0,0,0) 330px),linear-gradient(180deg, ${V.velvetDeep} 0%, ${V.velvet} 55%, #43101a 100%)`;
  var Curtain = ({ opacity, style }) => __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 0, height: FLOOR_Y, backgroundImage: CURTAIN, opacity, ...style } });
  var SpotlightSweepReveal = () => {
    const f = useCurrentFrame3();
    const on = lampOn(f);
    const { x, y } = spotAt(f);
    const iris = ramp(f, SWING_END, IRIS_END - SWING_END, outCubic);
    const coneFade = 1 - 0.7 * ramp(f, SWING_END, IRIS_END - SWING_END, EASE.linear);
    const radius = mix(R0, 1080, iris);
    const ry = mix(R0 * 0.92, 480, iris);
    const breathe = 1 + 0.04 * Math.sin(f / 17) * ramp(f, IRIS_END, 20, EASE.smooth);
    const spotMask = `radial-gradient(ellipse ${radius.toFixed(1)}px ${ry.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, #000 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.35) 72%, transparent 100%)`;
    const maskStyle = { WebkitMaskImage: spotMask, maskImage: spotMask };
    const topHalf = 40;
    const poolHalf = mix(R0 * 1.05, 1300, iris);
    const coneBottom = y + mix(R0 * 0.8, 420, iris);
    const cone = `${CX - topHalf},${LAMP_Y} ${CX + topHalf},${LAMP_Y} ${x + poolHalf},${coneBottom} ${x - poolHalf},${coneBottom}`;
    const motes = Array.from({ length: 56 }, (_, i) => {
      const u = rnd(i);
      const v = rnd(i + 100) - 0.5;
      const drift = f * (0.35 + rnd(i + 200) * 0.5) % 160 / 160;
      const uu = (u + 1 - drift * 0.4) % 1;
      const yy = mix(LAMP_Y + 120, coneBottom - 40, uu);
      const k = (yy - LAMP_Y) / (coneBottom - LAMP_Y);
      const half = mix(topHalf, poolHalf, k);
      const axisX = mix(CX, x, k);
      const xx = axisX + v * half * 1.6 + Math.sin(f / 23 + i) * 7;
      const r = 0.9 + rnd(i + 300) * 1.8;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (11 + rnd(i + 400) * 9) + i));
      return { xx, yy, r, a: (0.16 + rnd(i + 500) * 0.4) * tw };
    });
    const kicker = ramp(f, SWING_END + 7, 22, EASE.snappy);
    const sub = ramp(f, SWING_END + 13, 22, EASE.snappy);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: `linear-gradient(180deg, ${V.bg0} 0%, ${V.bg1} 60%, ${V.bg2} 100%)`, overflow: "hidden", fontFamily: FONT.sans } },
      __hf4.h(Curtain, { opacity: 0.16 }),
      __hf4.h("div", { style: { position: "absolute", inset: 0, background: `radial-gradient(ellipse 30% 22% at 50% 0%, ${alpha(V.warm, 0.1)} 0%, ${alpha(V.warm, 0)} 100%)` } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, opacity: on * breathe, ...maskStyle } },
        __hf4.h(Curtain, { opacity: 0.95 }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: alpha("#ff9a6a", 0.08), mixBlendMode: "screen" } })
      ),
      __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: FLOOR_Y, bottom: 0, background: "linear-gradient(180deg, #1c0d0c 0%, #0b0505 100%)" } }),
      __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: FLOOR_Y, height: 2, background: `linear-gradient(90deg, transparent, ${alpha(V.warm, 0.14)}, transparent)` } }),
      __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        opacity: on * coneFade * 0.9,
        background: `radial-gradient(ellipse ${(poolHalf * 0.9).toFixed(0)}px 70px at ${x.toFixed(1)}px ${FLOOR_Y + 60}px, ${alpha(V.warm, 0.22)} 0%, ${alpha(V.warm, 0.06)} 55%, ${alpha(V.warm, 0)} 100%)`
      } }),
      __hf4.h(Title, { color: V.ink, style: { opacity: 0.07 } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, opacity: on * coneFade } },
        __hf4.h(
          "svg",
          { viewBox: "0 0 1920 1080", style: { position: "absolute", inset: 0, width: "100%", height: "100%" } },
          __hf4.h(
            "defs",
            null,
            __hf4.h(
              "linearGradient",
              { id: "ssr-beam", x1: "0", y1: LAMP_Y, x2: "0", y2: coneBottom, gradientUnits: "userSpaceOnUse" },
              __hf4.h("stop", { offset: "0", stopColor: V.warm, stopOpacity: "0.26" }),
              __hf4.h("stop", { offset: "0.6", stopColor: V.warm, stopOpacity: "0.07" }),
              __hf4.h("stop", { offset: "1", stopColor: V.warm, stopOpacity: "0" })
            ),
            __hf4.h(
              "filter",
              { id: "ssr-soft", x: "-20%", y: "-20%", width: "140%", height: "140%" },
              __hf4.h("feGaussianBlur", { stdDeviation: "18" })
            ),
            __hf4.h(
              "clipPath",
              { id: "ssr-clip" },
              __hf4.h("polygon", { points: cone })
            )
          ),
          __hf4.h("polygon", { points: cone, fill: "url(#ssr-beam)", filter: "url(#ssr-soft)" }),
          __hf4.h("g", { clipPath: "url(#ssr-clip)" }, motes.map((m, i) => __hf4.h("circle", { key: i, cx: m.xx, cy: m.yy, r: m.r, fill: V.warm, opacity: m.a })))
        )
      ),
      __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        opacity: on * mix(1, 0.55, iris) * breathe,
        background: `radial-gradient(ellipse ${(radius * 1.2).toFixed(0)}px ${(ry * 1.1).toFixed(0)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${alpha(V.warm, 0.16)} 0%, ${alpha(V.warm, 0.07)} 48%, ${alpha(V.warm, 0)} 100%)`,
        mixBlendMode: "screen"
      } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, opacity: on, ...maskStyle } },
        __hf4.h(Title, { color: V.warm, style: { filter: "blur(16px)", opacity: 0.5 } }),
        __hf4.h(Title, { color: V.ink })
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: CY - 210,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 22,
          opacity: kicker,
          ...type(24, 650, { caps: true }),
          letterSpacing: `${mix(0.62, 0.36, kicker).toFixed(3)}em`,
          color: V.gold
        } },
        __hf4.h("span", { style: { width: mix(0, 70, kicker), height: 1, background: alpha(V.gold, 0.6) } }),
        "Tonight · World premiere",
        __hf4.h("span", { style: { width: mix(0, 70, kicker), height: 1, background: alpha(V.gold, 0.6) } })
      ),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: CY + 170,
          textAlign: "center",
          opacity: sub,
          transform: `translateY(${mix(18, 0, sub).toFixed(1)}px)`
        } },
        __hf4.h("div", { style: { ...type(44, 450), color: V.ink2 } }, "Placeholder product copy, written for a brand."),
        __hf4.h(
          "div",
          { style: { marginTop: 22, display: "flex", justifyContent: "center", opacity: ramp(f, SWING_END + 22, 18, EASE.out) } },
          __hf4.h(ShotcraftWordmark, { size: 30, tone: "dark", color: V.ink, markScale: 1.7, gap: 14 })
        )
      ),
      __hf4.h(Vignette, { strength: 0.62, inner: 0.36, color: "#050102" }),
      __hf4.h(Grain, { opacity: 0.09, blend: "soft-light" })
    );
  };

  window.HFScene = SpotlightSweepReveal;
})();
