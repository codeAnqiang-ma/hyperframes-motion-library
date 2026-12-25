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
    mid: "#686866",
    card: "#ffffff",
    border: "#d8d8d6",
    side: "#3a3a3a",
    sideBar: "#5a5a58"
  };
  var TitleBlock = ({ text, size = 88 }) => __hf.h("div", { style: { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 800, fontSize: size, color: G.ink, letterSpacing: -1 } }, text);

  // work/shotcraft-generation/translated/demos/typography/type-assembly-moves/TrackingExpandReveal.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var WORD = "BREATHE";
  var FS = 150;
  var GAP_DELTA = -0.56 * FS;
  var TrackingExpandReveal = () => {
    const frame = useCurrentFrame();
    const p = interpolate2(frame, [0, 50], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.poly(5))
    });
    const blur = 10 * (1 - p);
    const op = interpolate2(p, [0, 1], [0.6, 1]);
    const sx = interpolate2(p, [0, 1], [0.92, 1]);
    const subOp = interpolate2(frame, [35, 58], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.quad)
    });
    const N = WORD.length;
    const center = (N - 1) / 2;
    const settled = frame >= 50;
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", left: 120, top: 96 } },
        __hf2.h(TitleBlock, { text: "TRACKING EXPAND REVEAL", size: 54 })
      ),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          top: 430,
          left: 0,
          width: 1920,
          display: "flex",
          justifyContent: "center",
          transform: settled ? void 0 : `scaleX(${sx})`,
          filter: settled ? void 0 : `blur(${blur}px)`,
          opacity: settled ? 1 : op
        } },
        __hf2.h("div", { style: {
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: FS,
          color: G.ink,
          letterSpacing: "0.14em",
          whiteSpace: "pre",
          // letter-spacing 只加在字后，整体左移半个缝宽找回视觉对中
          marginLeft: 0.14 * FS * 0.5
        } }, WORD.split("").map((ch, i) => {
          const tx = (1 - p) * (i - center) * GAP_DELTA;
          return __hf2.h("span", { key: i, style: {
            display: "inline-block",
            transform: settled ? void 0 : `translateX(${tx}px)`
          } }, ch);
        }))
      ),
      __hf2.h("div", { style: {
        position: "absolute",
        top: 630,
        left: 0,
        width: 1920,
        textAlign: "center",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 500,
        fontSize: 34,
        color: G.mid,
        letterSpacing: "0.32em",
        opacity: frame >= 58 ? 1 : subOp
      } }, "A CINEMATIC TITLE ENTRANCE")
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = TrackingExpandReveal;
})();
