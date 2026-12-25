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
  var Fragment = __hf2.React.Fragment;
  var useEffect = __hf2.React.useEffect;
  var useRef = __hf2.React.useRef;
  var useState = __hf2.React.useState;
  var AbsoluteFill = __hf2.AbsoluteFill;
  var continueRender = __hf2.continueRender;
  var delayRender = __hf2.delayRender;
  var Easing = window.HFFrameMath.Easing;
  var getRemotionEnvironment = __hf2.getRemotionEnvironment;
  var interpolate = window.HFFrameMath.interpolate;
  var useCurrentFrame2 = __hf2.getFrame;
  var useVideoConfig = __hf2.getConfig;
  var LEAD_WORD_ZOOM_ASSEMBLE_DURATION = 84;
  var TEXT = "Introducing Brand";
  var HIGHLIGHT_WORD = "Brand";
  var FONT_SIZE = 96;
  var INITIAL_SCALE = 2.3;
  var INTRO_DURATION = 6;
  var HOLD_DURATION = 12;
  var PUSH_SCALE = 1.06;
  var RECEDE_DURATION = 12;
  var ASSEMBLE_DURATION = 24;
  var WORD_DELAY = 6;
  var WORD_STAGGER = 4;
  var WORD_DURATION = 12;
  var WORD_PUSH = 0.5;
  var WORD_FADE = 2;
  var LETTER_SPACING = "-0.03em";
  var LIFT = [32, 46];
  var LIFT_DISTANCE = -56;
  var SUBLINE = "One shot card, one motion recipe — copy, paste, render.";
  var CRASH_FRAMES = 12;
  var CRASH_SCALE = 0.2;
  var CRASH_BLUR = 9;
  var INK = "#1d1d1f";
  var INK_DIM = "#6e6f76";
  var ACCENT = "#5b63d3";
  var SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", "PingFang SC", Inter, Arial, sans-serif';
  var MESH_BG = "radial-gradient(56% 50% at 26% 24%, rgba(91,99,211,0.16) 0%, rgba(91,99,211,0) 72%),radial-gradient(50% 46% at 80% 82%, rgba(255,180,120,0.10) 0%, rgba(255,180,120,0) 72%),radial-gradient(70% 60% at 50% 46%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 70%),linear-gradient(180deg, #f6f6f8 0%, #efeff2 100%)";
  var PUSH_EASE = Easing.bezier(0.25, 1, 0.5, 1);
  var ZOOM_EASE = Easing.bezier(0.5, 0, 0.05, 1);
  var WORD_EASE = Easing.bezier(0.22, 0.8, 0.36, 1);
  var lineScale = (f) => interpolate(f, [0, HOLD_DURATION], [INITIAL_SCALE, INITIAL_SCALE * PUSH_SCALE], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: PUSH_EASE
  }) + interpolate(f, [HOLD_DURATION, HOLD_DURATION + RECEDE_DURATION], [0, 1 - INITIAL_SCALE * PUSH_SCALE], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ZOOM_EASE
  });
  var TextReveal = () => {
    const frame = useCurrentFrame2();
    const { width } = useVideoConfig();
    const lineRef = useRef(null);
    const leadRef = useRef(null);
    const baselineRef = useRef(null);
    const [handle] = useState(() => delayRender("lead-word-zoom-assemble: measure line"));
    const [metrics, setMetrics] = useState(null);
    useEffect(() => {
      const line = lineRef.current;
      const lead = leadRef.current;
      if (!line || !lead) {
        continueRender(handle);
        return;
      }
      setMetrics({
        lineWidth: line.offsetWidth,
        leadRatio: (lead.offsetLeft + lead.offsetWidth / 2) / line.offsetWidth,
        baseline: baselineRef.current?.offsetTop ?? line.offsetHeight * 0.8
      });
    }, [handle]);
    useEffect(() => {
      if (metrics)
        continueRender(handle);
    }, [metrics, handle]);
    const words = TEXT.split(" ").filter(Boolean);
    const ready = metrics !== null;
    const leadRatio = metrics?.leadRatio ?? 0.14;
    const lineWidth = metrics?.lineWidth ?? width * 0.5;
    const baseline = metrics?.baseline ?? FONT_SIZE * 0.88;
    const zoomStart = HOLD_DURATION;
    const slideDistance = lineWidth * (0.5 - leadRatio);
    const introBlur = interpolate(frame, [0, INTRO_DURATION], [8 / INITIAL_SCALE, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic)
    });
    return __hf2.h(
      AbsoluteFill,
      { style: { alignItems: "center", justifyContent: "center" } },
      __hf2.h(
        "span",
        { ref: lineRef, style: {
          position: "relative",
          display: "inline-block",
          fontSize: FONT_SIZE,
          fontWeight: 600,
          color: INK,
          letterSpacing: LETTER_SPACING,
          lineHeight: 1.1,
          whiteSpace: "nowrap",
          fontFamily: SANS,
          transformOrigin: `${leadRatio * 100}% ${baseline}px`,
          scale: lineScale(frame),
          // 缩回段的瞬时失焦：按 scale 速度给（峰值约 0.3/帧 → ≈3px），停稳为 0
          filter: (() => {
            const v = Math.abs(lineScale(frame + 0.5) - lineScale(frame - 0.5));
            const b = Math.min(3.5, v * 10) + introBlur;
            return b > 0.05 ? `blur(${b.toFixed(2)}px)` : void 0;
          })(),
          translate: `${interpolate(frame, [zoomStart, zoomStart + ASSEMBLE_DURATION], [slideDistance, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ZOOM_EASE })}px`,
          opacity: ready ? 1 : 0,
          textRendering: "geometricPrecision",
          ...getRemotionEnvironment().isRendering ? null : { willChange: "transform" }
        } },
        words.map((word, i) => {
          const isLead = i === 0;
          const pushStart = zoomStart + WORD_DELAY + (i - 1) * WORD_STAGGER;
          const opacity = isLead ? interpolate(frame, [0, INTRO_DURATION], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp"
          }) : interpolate(frame, [pushStart, pushStart + WORD_FADE], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp"
          });
          return __hf2.h(
            Fragment,
            { key: i },
            __hf2.h("span", { ref: isLead ? leadRef : void 0, style: {
              display: "inline-block",
              opacity,
              color: word === HIGHLIGHT_WORD ? ACCENT : void 0,
              translate: isLead ? void 0 : `${interpolate(frame, [pushStart, pushStart + WORD_DURATION], [WORD_PUSH * FONT_SIZE, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: WORD_EASE })}px`
            } }, word),
            i < words.length - 1 ? " " : null
          );
        }),
        __hf2.h("span", { ref: baselineRef, style: { display: "inline-block", width: 0, height: 0 } })
      )
    );
  };
  var LeadWordZoomAssemble = () => {
    const frame = useCurrentFrame2();
    const { durationInFrames } = useVideoConfig();
    const lift = interpolate(frame, LIFT, [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic)
    });
    const crash = interpolate(frame, [durationInFrames - CRASH_FRAMES, durationInFrames - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
    return __hf2.h(
      AbsoluteFill,
      { style: { background: MESH_BG, fontFamily: SANS } },
      __hf2.h(
        AbsoluteFill,
        { style: {
          transform: `scale(${1 + crash * CRASH_SCALE})`,
          filter: crash > 0.01 ? `blur(${crash * CRASH_BLUR}px)` : void 0,
          opacity: 1 - crash * 0.55
        } },
        __hf2.h(
          AbsoluteFill,
          { style: { transform: `translateY(${lift * LIFT_DISTANCE}px)` } },
          __hf2.h(TextReveal, null)
        ),
        __hf2.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          marginTop: 62,
          textAlign: "center",
          fontSize: 34,
          fontWeight: 400,
          letterSpacing: "-0.005em",
          color: INK_DIM,
          opacity: lift,
          transform: `translateY(${(1 - lift) * 16}px)`
        } }, SUBLINE)
      ),
      __hf2.h(Vignette, { strength: 0.12, inner: 0.5, color: "#2a2c36" }),
      __hf2.h(Grain, { opacity: 0.05 })
    );
  };

  window.HFScene = LeadWordZoomAssemble;
})();
