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
  var RADIAL_WAVE_DURATION = 114;
  var COLS = 17;
  var ROWS = 9;
  var CX = (COLS - 1) / 2;
  var CY = (ROWS - 1) / 2;
  var MAX_D = Math.hypot(CX, CY);
  var DOTS = Array.from({ length: ROWS * COLS }, (_, i) => {
    const r = Math.floor(i / COLS);
    const c = i % COLS;
    return {
      left: `${(c + 0.5) / COLS * 100}%`,
      top: `${(r + 0.5) / ROWS * 100}%`,
      dist: Math.hypot(c - CX, r - CY) / MAX_D
    };
  });
  var RadialWave = () => {
    const t = useT();
    return __hf2.h(DesignStage, { bg: "#0a0b10" }, DOTS.map(({ left, top, dist }, i) => {
      const w1 = seg(t, dist * 0.35, dist * 0.35 + 0.18, E.outCubic);
      const w2 = seg(t, 0.62 + (1 - dist) * 0.25, 0.62 + (1 - dist) * 0.25 + 0.15);
      const pulse2 = Math.sin(w2 * Math.PI);
      const s = w1 * (1 + 0.5 * Math.sin(w1 * Math.PI)) + pulse2 * 0.8;
      return __hf2.h("div", { key: i, style: {
        position: "absolute",
        width: 10,
        height: 10,
        borderRadius: "50%",
        left,
        top,
        margin: -5,
        background: pulse2 > 0.3 ? "#b9f2ff" : "#6c8cff",
        transform: `scale(${s})`,
        opacity: 0.25 + w1 * 0.5 + pulse2 * 0.25,
        boxShadow: pulse2 > 0.3 ? "0 0 12px #7fd8ff" : "none"
      } });
    }));
  };

  window.HFScene = RadialWave;
})();
