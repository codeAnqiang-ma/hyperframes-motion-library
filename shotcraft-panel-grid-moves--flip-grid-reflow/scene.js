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
  var Card = ({ w, h, seed = 0, style }) => {
    const titleW = 45 + seed * 37 % 40;
    const lines = 2 + seed % 3;
    return __hf.h(
      "div",
      { style: {
        width: w,
        height: h,
        background: G.card,
        border: `2px solid ${G.border}`,
        borderRadius: 14,
        padding: 18,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        ...style
      } },
      __hf.h("div", { style: { height: 16, width: `${titleW}%`, background: G.bar, borderRadius: 8 } }),
      Array.from({ length: lines }).map((_, i) => __hf.h("div", { key: i, style: { height: 10, width: `${88 - i * 14 - seed % 5 * 3}%`, background: G.line, borderRadius: 5 } })),
      __hf.h(
        "div",
        { style: { marginTop: "auto", display: "flex", gap: 8, alignItems: "center" } },
        __hf.h("div", { style: { width: 26, height: 26, borderRadius: 13, background: G.mid } }),
        __hf.h("div", { style: { height: 10, width: 64, background: G.line, borderRadius: 5 } })
      )
    );
  };
  var TitleBlock = ({ text, size = 88 }) => __hf.h("div", { style: { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 800, fontSize: size, color: G.ink, letterSpacing: -1 } }, text);

  // work/shotcraft-generation/translated/demos/rhythm/panel-grid-moves/FlipGridReflow.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var CARD_W = 280;
  var CARD_H = 170;
  var N = 6;
  var ROW_Y = 330;
  var ROW_CENTERS = Array.from({ length: N }, (_, i) => [
    60 + CARD_W / 2 + i * (CARD_W + 24),
    ROW_Y
  ]);
  var GC = [571.6, 960, 1348.4];
  var GR = [416.2, 663.8];
  var GRID_CENTERS = [
    [GC[0], GR[0]],
    // card0 → 上左
    [GC[0], GR[1]],
    // card1 → 下左
    [GC[1], GR[0]],
    // card2 → 上中
    [GC[1], GR[1]],
    // card3 → 下中
    [GC[2], GR[0]],
    // card4 → 上右
    [GC[2], GR[1]]
    // card5 → 下右
  ];
  var BEAT = 30;
  var STAGGER = 1.5;
  var MOVE = 16;
  var SETTLE = 3;
  var SCALE_END = 1.28;
  var OVERSHOOT = 1.02;
  var ALL_SETTLED = BEAT + (N - 1) * STAGGER + MOVE + SETTLE;
  var PULSE_IN = 58;
  var PULSE_MID = 61;
  var PULSE_OUT = 64;
  var moveEase = Easing2.inOut(Easing2.cubic);
  var FlipCard = ({ i, frame }) => {
    const t0 = BEAT + i * STAGGER;
    const [x0, y0] = ROW_CENTERS[i];
    const [x1, y1] = GRID_CENTERS[i];
    const x = interpolate2(frame, [t0, t0 + MOVE], [x0, x1], {
      easing: moveEase,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const y = interpolate2(frame, [t0, t0 + MOVE], [y0, y1], {
      easing: moveEase,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const sUp = interpolate2(frame, [t0, t0 + MOVE], [1, SCALE_END * OVERSHOOT], {
      easing: moveEase,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const sBack = interpolate2(frame, [t0 + MOVE, t0 + MOVE + SETTLE], [SCALE_END * OVERSHOOT, SCALE_END], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const s = frame < t0 + MOVE ? sUp : sBack;
    return __hf2.h(
      "div",
      { style: {
        position: "absolute",
        left: x - CARD_W / 2,
        top: y - CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        transform: `scale(${s})`,
        transformOrigin: "50% 50%",
        zIndex: i
      } },
      __hf2.h(Card, { w: CARD_W, h: CARD_H, seed: i + 1 })
    );
  };
  var FlipGridReflow = () => {
    const frame = useCurrentFrame();
    const pulsing = frame >= PULSE_IN && frame <= PULSE_OUT;
    const bright = pulsing ? interpolate2(frame, [PULSE_IN, PULSE_MID, PULSE_OUT], [1, 0.78, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    }) : 1;
    return __hf2.h(
      "div",
      { style: {
        width: 1920,
        height: 1080,
        background: G.bg,
        position: "relative",
        overflow: "hidden",
        ...pulsing ? { filter: `brightness(${bright})` } : {}
      } },
      __hf2.h(
        "div",
        { style: { position: "absolute", left: 70, top: 56 } },
        __hf2.h(TitleBlock, { text: "FLIP GRID REFLOW", size: 44 })
      ),
      Array.from({ length: N }).map((_, i) => __hf2.h(FlipCard, { key: i, i, frame }))
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = FlipGridReflow;
})();
