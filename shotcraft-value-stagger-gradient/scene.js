(() => {
  var __hf = window.HFNative;
  var React = __hf.React;
  var AbsoluteFill = __hf.AbsoluteFill;
  var useCurrentFrame = __hf.getFrame;
  var useVideoConfig = __hf.getConfig;
  var E = {
    linear: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => t * (2 - t),
    inOutQuad: (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    inCubic: (t) => t * t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    outQuint: (t) => 1 - Math.pow(1 - t, 5),
    inQuart: (t) => t * t * t * t,
    outExpo: (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inExpo: (t) => t === 0 ? 0 : Math.pow(2, 10 * t - 10),
    outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    inBack: (t, s = 1.70158) => (s + 1) * t * t * t - s * t * t,
    outElastic: (t) => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
    spring: (t, bounce = 0.25) => {
      const w = 8 + 8 * (1 - bounce);
      return 1 - Math.exp(-6 * t) * Math.cos(w * t * bounce * 2.2);
    }
  };
  var lerp = (t, a, b) => a + (b - a) * t;
  var seg = (t, t0, t1, ease = E.linear) => ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  var useT = () => {
    const frame = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();
    return Math.min(1, frame / Math.max(1, durationInFrames - 1));
  };
  var DesignStage = ({ w = 480, h = 270, bg, raster = "scale", children }) => {
    const { width } = useVideoConfig();
    const scale = width / w;
    return __hf.h(
      AbsoluteFill,
      { style: { background: bg ?? "#000", overflow: "hidden" } },
      __hf.h("div", { style: {
        position: "absolute",
        left: 0,
        top: 0,
        width: w,
        height: h,
        overflow: "hidden",
        ...raster === "zoom" ? { zoom: scale } : { transform: `scale(${scale})`, transformOrigin: "top left" }
      } }, children)
    );
  };

  var __hf2 = window.HFNative;
  var React2 = __hf2.React;
  var useCurrentFrame2 = __hf2.getFrame;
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
    const frame = useCurrentFrame2();
    const k = Math.floor(frame / Math.max(1, step));
    const tile = 256;
    const ox = Math.floor(hash(k * 3 + 1) * tile);
    const oy = Math.floor(hash(k * 7 + 2) * tile);
    return __hf2.h("div", { style: {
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
    return __hf2.h("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: `radial-gradient(ellipse 72% 72% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) ${inner * 100}%, rgba(${c},${(strength * 0.32).toFixed(3)}) ${(mid * 100).toFixed(1)}%, rgba(${c},${strength.toFixed(3)}) 100%), radial-gradient(ellipse 100% 100% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) 60%, rgba(${c},${(strength * 0.6).toFixed(3)}) 100%)`,
      ...style
    } });
  };

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var AbsoluteFill2 = __hf3.AbsoluteFill;
  var VALUE_STAGGER_GRADIENT_DURATION = 150;
  var staggerVal = (i, n, a, b, ease) => {
    let k = n <= 1 ? 0 : i / (n - 1);
    if (ease)
      k = ease(k);
    return lerp(k, a, b);
  };
  var N = 16;
  var C = (N - 1) / 2;
  var BARS = Array.from({ length: N }, (_, i) => ({
    i,
    hue: staggerVal(i, N, 200, 320),
    // 数值梯度：色相铺开
    hMax: staggerVal(i, N, 92, 32),
    // 数值梯度：高度 1→0.35
    distC: Math.abs(i - C) / C
  }));
  var BASE_Y = 196;
  var SWITCH = 0.52;
  var KEY = "#9aa3bd";
  var FN = "#c9b3ff";
  var NUM = "#86d4ff";
  var STR = "#f3b58c";
  var PUN = "#5f6782";
  var LINE1 = [
    ["scale", KEY],
    [": ", PUN],
    ["stagger", FN],
    ["([", PUN],
    ["1", NUM],
    [", ", PUN],
    ["0.35", NUM],
    ["])", PUN],
    ["   hue", KEY],
    [": ", PUN],
    ["stagger", FN],
    ["([", PUN],
    ["200", NUM],
    [", ", PUN],
    ["320", NUM],
    ["])", PUN]
  ];
  var LINE2 = [
    ["pulse", KEY],
    [": ", PUN],
    ["stagger", FN],
    ["([", PUN],
    [".06", NUM],
    [", ", PUN],
    [".42", NUM],
    ["], { ", PUN],
    ["from", KEY],
    [": ", PUN],
    ["'center'", STR],
    [" })", PUN]
  ];
  var Code = ({ toks, style }) => __hf3.h("div", { style: { position: "absolute", left: 0, right: 0, textAlign: "center", whiteSpace: "pre", ...style } }, toks.map(([s, c], k) => __hf3.h("span", { key: k, style: { color: c } }, s)));
  var ValueStaggerGradient = () => {
    const t = useT();
    const capIn = seg(t, 0.03, 0.12, EASE.out);
    const sw = seg(t, SWITCH - 0.018, SWITCH + 0.022, EASE.smooth);
    const pulseC = Math.sin(seg(t, 0.56, 0.74) * Math.PI);
    return __hf3.h(
      AbsoluteFill2,
      { style: { background: "linear-gradient(180deg, #0e0f15 0%, #0a0b0f 100%)" } },
      __hf3.h(AbsoluteFill2, { style: {
        background: "radial-gradient(ellipse 46% 34% at 50% 66%, rgba(120,110,255,0.16), rgba(120,110,255,0) 70%)",
        opacity: 0.35 + 0.65 * seg(t, 0.06, 0.5) + pulseC * 0.3
      } }),
      __hf3.h(
        DesignStage,
        { bg: "transparent", raster: "zoom" },
        __hf3.h(
          "div",
          { style: { position: "absolute", inset: 0, overflow: "hidden", fontFamily: FONT.mono } },
          __hf3.h(
            "div",
            { style: {
              position: "absolute",
              left: "50%",
              top: 40,
              height: 22,
              width: 316,
              marginLeft: -158,
              borderRadius: 7,
              background: "rgba(255,255,255,0.035)",
              boxShadow: "inset 0 0 0 0.25px rgba(255,255,255,0.12), inset 0 0.25px 0 rgba(255,255,255,0.08)",
              overflow: "hidden",
              opacity: capIn,
              transform: `translateY(${lerp(capIn, 4, 0).toFixed(3)}px)`
            } },
            __hf3.h(Code, { toks: LINE1, style: { top: 5.6, fontSize: 9.5, lineHeight: "11px", opacity: 1 - sw, transform: `translateY(${(-sw * 12).toFixed(3)}px)` } }),
            __hf3.h(Code, { toks: LINE2, style: { top: 5.6, fontSize: 9.5, lineHeight: "11px", opacity: sw, transform: `translateY(${((1 - sw) * 12).toFixed(3)}px)` } })
          ),
          __hf3.h("div", { style: { position: "absolute", left: "7%", right: "7%", top: BASE_Y + 0.5, height: 0.3, background: "rgba(255,255,255,0.12)", opacity: seg(t, 0.02, 0.1) } }),
          BARS.map(({ i, hue, hMax, distC }) => {
            const d = i * 0.02;
            const e = seg(t, 0.06 + d, 0.28 + d, E.outCubic);
            const y0 = staggerVal(i, N, 46, 14);
            const b0 = staggerVal(i, N, 8, 2);
            const w = seg(t, 0.56 + distC * 0.13, 0.74 + distC * 0.13);
            const pulse = Math.sin(w * Math.PI);
            const amp = lerp(1 - distC, 0.06, 0.42);
            const h = hMax * e * (1 + pulse * amp);
            const x = `${8 + i * 5.4}%`;
            const blur = (1 - e) * b0;
            const bright = 1 + pulse * 0.55;
            const body = `linear-gradient(180deg, hsl(${hue},80%,70%) 0%, hsl(${hue},72%,56%) 45%, hsl(${hue},66%,40%) 100%)`;
            return __hf3.h(
              React3.Fragment,
              { key: i },
              __hf3.h("div", { style: { position: "absolute", top: BASE_Y + 3, left: `${8 + i * 5.4 + 1.7}%`, width: 0.3, height: 2.5, background: "rgba(255,255,255,0.18)", opacity: seg(t, 0.02, 0.1) } }),
              __hf3.h(
                "div",
                { style: {
                  position: "absolute",
                  top: BASE_Y - h,
                  left: x,
                  width: "3.4%",
                  height: h,
                  borderRadius: 4,
                  background: body,
                  boxShadow: `inset 0 0.5px 0 rgba(255,255,255,0.45), inset 0 0 0 0.25px rgba(255,255,255,0.10), 0 0 10px hsla(${hue},85%,58%,${(0.18 + pulse * 0.22).toFixed(3)})`,
                  opacity: e,
                  filter: `${blur > 0.02 ? `blur(${blur.toFixed(2)}px) ` : ""}brightness(${bright.toFixed(3)})`,
                  transform: `translateY(${((1 - e) * y0).toFixed(3)}px)`,
                  overflow: "hidden"
                } },
                __hf3.h("div", { style: { position: "absolute", left: 0, top: 0, bottom: 0, width: "34%", background: "linear-gradient(90deg, rgba(255,255,255,0.16), rgba(255,255,255,0))" } })
              ),
              __hf3.h("div", { style: {
                position: "absolute",
                top: BASE_Y + 1.5,
                left: x,
                width: "3.4%",
                height: h * 0.45,
                borderRadius: 4,
                background: `linear-gradient(180deg, hsla(${hue},70%,52%,0.32), hsla(${hue},70%,40%,0))`,
                opacity: e * 0.8,
                filter: `blur(${(0.8 + blur).toFixed(2)}px) brightness(${bright.toFixed(3)})`,
                transform: `translateY(${((1 - e) * y0 * 0.4).toFixed(3)}px)`
              } })
            );
          })
        )
      ),
      __hf3.h(Vignette, { strength: 0.5, color: "#000000", inner: 0.45 }),
      __hf3.h(Grain, { opacity: 0.08, blend: "soft-light" })
    );
  };

  window.HFScene = ValueStaggerGradient;
})();
