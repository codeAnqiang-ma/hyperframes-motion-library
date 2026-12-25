(() => {
  // work/shotcraft-generation/translated/demos/effects/light-play-moves/HalationBloom.js
  var __hf = window.HFNative;
  var { Fragment, AbsoluteFill, Img, staticFile, Freeze, Sequence, CameraMotionBlur } = __hf;
  var { interpolate, interpolateColors, spring, Easing } = window.HFFrameMath;
  var useCurrentFrame = __hf.getFrame;
  var BG = "#2a2a28";
  var WHITE = "#f7f7f5";
  var MID = "#8f8f8d";
  var ZOOM_START = 8;
  var IMPACT = 15;
  var REBOUND_END = 17;
  var POP_END = IMPACT + 6;
  var FALL_END = POP_END + 20;
  var SETTLE_END = FALL_END + 15;
  var TextBlock = ({ color }) => __hf.h("div", { style: {
    fontFamily: "Helvetica, Arial, sans-serif",
    fontSize: 260,
    fontWeight: 800,
    color,
    letterSpacing: "-0.02em",
    lineHeight: 1,
    whiteSpace: "nowrap"
  } }, "10x");
  var HalationBloom = () => {
    const frame = useCurrentFrame();
    const zoomIn = interpolate(frame, [ZOOM_START, IMPACT], [2.4, 0.94], {
      easing: Easing.in(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const rebound = interpolate(frame, [IMPACT, REBOUND_END], [0.94, 1], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const textScale = frame < IMPACT ? zoomIn : rebound;
    const textOpacity = interpolate(frame, [ZOOM_START, ZOOM_START + 3], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const bloomScale = interpolate(frame, [IMPACT, POP_END], [1, 1.3], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const bloomFall = interpolate(frame, [POP_END, FALL_END], [1, 0.35], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const bloomSettle = interpolate(frame, [FALL_END, SETTLE_END], [0.35, 0.22], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const bloomOpacity = frame < FALL_END ? bloomFall : bloomSettle;
    return __hf.h(
      "div",
      { style: {
        width: 1920,
        height: 1080,
        background: BG,
        position: "relative",
        overflow: "hidden"
      } },
      __hf.h("div", { style: {
        position: "absolute",
        top: 110,
        width: "100%",
        textAlign: "center",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: "0.35em",
        color: MID
      } }, "HALATION BLOOM"),
      frame >= IMPACT && __hf.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${bloomScale})`,
          opacity: bloomOpacity,
          filter: "blur(22px) brightness(1.8)"
        } },
        __hf.h(TextBlock, { color: WHITE })
      ),
      __hf.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${textScale})`,
          opacity: textOpacity
        } },
        __hf.h(TextBlock, { color: WHITE })
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = HalationBloom;
})();
