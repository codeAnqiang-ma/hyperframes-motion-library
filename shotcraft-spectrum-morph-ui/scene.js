(() => {
  // work/shotcraft-generation/translated/demos/_fixtures/Fixtures.js
  var __hf = window.HFNative;
  var { Fragment, AbsoluteFill, Img, staticFile, Freeze, Sequence, CameraMotionBlur } = __hf;
  var { interpolate, interpolateColors, spring, Easing } = window.HFFrameMath;
  var G = {
    bg: "#ececea",
    panel: "#f7f7f6",
    line: "#dcdcda",
    bar: "#c2c2c0",
    ink: "#2f2f2f",
    mid: "#8f8f8d",
    card: "#ffffff",
    border: "#d8d8d6",
    side: "#3a3a3a",
    sideBar: "#5a5a58"
  };

  // work/shotcraft-generation/translated/demos/rhythm/spectrum-morph-ui/SpectrumMorphUi.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var LINE_W = 720;
  var LINE_H = 8;
  var LINE_X = (1920 - LINE_W) / 2;
  var LINE_BOTTOM = 620;
  var N_BARS = 28;
  var GAP_MAX = 6;
  var SPLIT = 25;
  var SPLIT_DUR = 8;
  var DANCE = 64;
  var COLLAPSE_START = SPLIT + DANCE;
  var COLLAPSE_DUR = 12;
  var COLLAPSE_END = COLLAPSE_START + COLLAPSE_DUR;
  var AMP = 92;
  var env = (i) => 0.4 + 0.6 * Math.pow(1 - i / (N_BARS - 1), 1.1);
  var SpectrumMorphUi = () => {
    const frame = useCurrentFrame();
    const titleOp = interpolate2(frame, [0, 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const rampIn = interpolate2(frame, [SPLIT, SPLIT + SPLIT_DUR], [0, 1], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const rampOut = interpolate2(frame, [COLLAPSE_START, COLLAPSE_END], [1, 0], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const amp = rampIn * rampOut;
    const gapIn = interpolate2(frame, [SPLIT, SPLIT + SPLIT_DUR], [0, GAP_MAX], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const gapOut = interpolate2(frame, [COLLAPSE_START, COLLAPSE_END], [GAP_MAX, 0], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const gap = Math.min(gapIn, gapOut);
    const barW = (LINE_W - (N_BARS - 1) * gap) / N_BARS;
    const barsActive = frame >= SPLIT && frame < COLLAPSE_END;
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h("div", { style: {
        position: "absolute",
        top: 330,
        width: "100%",
        textAlign: "center",
        opacity: titleOp,
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 800,
        fontSize: 120,
        color: G.ink,
        letterSpacing: -1
      } }, "LAUNCH WEEK"),
      !barsActive && __hf2.h("div", { style: {
        position: "absolute",
        left: LINE_X,
        top: LINE_BOTTOM - LINE_H,
        width: LINE_W,
        height: LINE_H,
        background: G.ink,
        borderRadius: 4
      } }),
      barsActive && Array.from({ length: N_BARS }).map((_, i) => {
        const wobble = Math.abs(Math.sin(i * 0.7 + frame * 0.31));
        const jitter = 0.4 + 0.6 * h(i * 13 + Math.floor(frame / 4));
        const barH = LINE_H + AMP * wobble * jitter * env(i) * amp;
        return __hf2.h("div", { key: i, style: {
          position: "absolute",
          left: LINE_X + i * (barW + gap),
          top: LINE_BOTTOM - barH,
          // 底边对齐原线，向上长
          width: barW + (gap < 1 ? 0.5 : 0),
          // gap 收到 0 时补 0.5px 防细缝
          height: barH,
          background: G.ink,
          borderRadius: 3
        } });
      })
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = SpectrumMorphUi;
})();
