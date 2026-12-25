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

  // work/shotcraft-generation/translated/demos/ui-entrance/element-body-moves/AxialStretch.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var W = 1920;
  var CARD_W = 380;
  var CARD_H = 230;
  var GAP = 60;
  var ROW_W = 3 * CARD_W + 2 * GAP;
  var ROW_X0 = (W - ROW_W) / 2;
  var ROW_Y = (1080 - CARD_H) / 2;
  var START_X = 1980;
  var FLIGHT = 36;
  var STAGGER = 12;
  var FIRST = 10;
  var SQUASH = 8;
  var VEL_MIN = 2;
  var VEL_REF = 140;
  var STRETCH_X = 1.2;
  var SQUISH_Y = 0.28;
  var flightEase = Easing2.inOut(Easing2.poly(4));
  var posAt = (f, start, targetX) => interpolate2(f, [start, start + FLIGHT], [START_X, targetX], {
    easing: flightEase,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  var FlyCard = ({ i, frame }) => {
    const start = FIRST + i * STAGGER;
    const targetX = ROW_X0 + i * (CARD_W + GAP);
    const land = start + FLIGHT;
    const x = posAt(frame, start, targetX);
    const v = Math.abs(posAt(frame, start, targetX) - posAt(frame - 1, start, targetX));
    const s = Math.min(Math.max((v - VEL_MIN) / (VEL_REF - VEL_MIN), 0), 1);
    const stretchX = 1 + STRETCH_X * s;
    const stretchY = 1 - SQUISH_Y * s;
    const sqX = interpolate2(frame, [land, land + SQUASH / 2, land + SQUASH], [1, 0.85, 1], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const sqY = interpolate2(frame, [land, land + SQUASH / 2, land + SQUASH], [1, 1.1, 1], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf2.h(
      "div",
      { style: {
        position: "absolute",
        left: 0,
        top: ROW_Y,
        // 顺序：先 translate 再 scale；transformOrigin 设运动后缘（向左飞 → 右缘）
        transform: `translateX(${x}px) scaleX(${stretchX * sqX}) scaleY(${stretchY * sqY})`,
        transformOrigin: "100% 50%"
      } },
      __hf2.h(Card, { w: CARD_W, h: CARD_H, seed: i + 1 })
    );
  };
  var AxialStretch = () => {
    const frame = useCurrentFrame();
    const titleOp = interpolate2(frame, [0, 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", top: 120, width: "100%", textAlign: "center", opacity: titleOp } },
        __hf2.h(TitleBlock, { text: "AXIAL STRETCH", size: 72 })
      ),
      [0, 1, 2].map((i) => __hf2.h("div", { key: `slot-${i}`, style: {
        position: "absolute",
        left: ROW_X0 + i * (CARD_W + GAP),
        top: ROW_Y,
        width: CARD_W,
        height: CARD_H,
        border: `2px dashed ${G.bar}`,
        borderRadius: 14,
        boxSizing: "border-box"
      } })),
      [0, 1, 2].map((i) => __hf2.h(FlyCard, { key: i, i, frame }))
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = AxialStretch;
})();
