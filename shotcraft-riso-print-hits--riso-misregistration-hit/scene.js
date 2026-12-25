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
  var TitleBlock = ({ text, size = 88 }) => __hf.h("div", { style: { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 800, fontSize: size, color: G.ink, letterSpacing: -1 } }, text);

  // work/shotcraft-generation/translated/demos/effects/riso-print-hits/RisoMisregistrationHit.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var HIT = 28;
  var SNAP = 72;
  var AX = 16;
  var AY = 7;
  var OMEGA = 2 * Math.PI / 18;
  var TAU = 60;
  var Plate = ({ color, dx, dy }) => __hf2.h(
    "div",
    { style: {
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transform: `translate(${dx}px, ${dy}px)`,
      mixBlendMode: "multiply"
    } },
    __hf2.h("div", { style: {
      fontFamily: "Helvetica, Arial, sans-serif",
      fontWeight: 800,
      fontSize: 200,
      color,
      letterSpacing: -1,
      whiteSpace: "nowrap"
    } }, "IMPACT")
  );
  var RisoMisregistrationHit = () => {
    const frame = useCurrentFrame();
    const entering = frame >= 20 && frame < HIT;
    const split = frame >= HIT && frame < SNAP;
    const showSingle = frame < HIT || frame >= SNAP;
    const slideX = interpolate2(frame, [20, HIT], [1400, 0], {
      easing: Easing2.in(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const t = frame - HIT;
    const m = split ? Math.cos(OMEGA * t) * Math.exp(-t / TAU) : 0;
    const dx = AX * m;
    const dy = AY * m;
    const pulse = frame >= SNAP && frame < SNAP + 4 ? 1 + 0.03 * (1 - (frame - SNAP) / 4) : 1;
    return __hf2.h(
      "div",
      { style: {
        width: 1920,
        height: 1080,
        background: G.bg,
        position: "relative",
        overflow: "hidden"
      } },
      __hf2.h("div", { style: {
        position: "absolute",
        left: 510,
        top: 740,
        width: 900,
        height: 6,
        borderRadius: 3,
        background: G.bar
      } }),
      showSingle && __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateX(${entering || frame < 20 ? slideX : 0}px) scale(${pulse})`,
          transformOrigin: "center center"
        } },
        __hf2.h(TitleBlock, { text: "IMPACT", size: 200 })
      ),
      split && __hf2.h(
        __hf2.Fragment,
        null,
        __hf2.h(Plate, { color: G.mid, dx: -dx, dy }),
        __hf2.h(Plate, { color: G.ink, dx, dy: -dy })
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = RisoMisregistrationHit;
})();
