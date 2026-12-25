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

  // work/shotcraft-generation/translated/demos/effects/line-boil/LineBoil.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useId = __hf2.stableId;
  var useCurrentFrame = __hf2.getFrame;
  var BOIL_START = 35;
  var BOIL_END = 105;
  var BOIL_SCALE = 8;
  var CornerTag = ({ text, opacity }) => __hf2.h("div", { style: {
    position: "absolute",
    right: 72,
    bottom: 56,
    padding: "10px 22px",
    border: `3px solid ${G.ink}`,
    borderRadius: 999,
    color: G.ink,
    background: G.bg,
    fontFamily: "Helvetica, Arial, sans-serif",
    fontWeight: 700,
    fontSize: 30,
    letterSpacing: 2,
    opacity
  } }, text);
  var LineBoil = () => {
    const f = useCurrentFrame();
    const boilId = `boil-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
    const boiling = f >= BOIL_START && f < BOIL_END;
    const seed = Math.floor(f / 3);
    const onOp = interpolate2(f, [35, 40, 100, 105], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const offOp = 1 - onOp;
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      boiling && __hf2.h(
        "svg",
        { width: 0, height: 0, style: { position: "absolute" } },
        __hf2.h(
          "defs",
          null,
          __hf2.h(
            "filter",
            { id: boilId, x: "-15%", y: "-15%", width: "130%", height: "130%" },
            __hf2.h("feTurbulence", { type: "fractalNoise", baseFrequency: 0.015, numOctaves: 2, seed, result: "noise" }),
            __hf2.h("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: BOIL_SCALE, xChannelSelector: "R", yChannelSelector: "G" })
          )
        )
      ),
      __hf2.h(
        "div",
        { style: { position: "absolute", left: 120, top: 96 } },
        __hf2.h(TitleBlock, { text: "LINE BOIL", size: 54 })
      ),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 56,
          filter: boiling ? `url(#${boilId})` : void 0
        } },
        __hf2.h("div", { style: {
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: 170,
          color: G.ink,
          letterSpacing: 4,
          lineHeight: 1
        } }, "ALIVE"),
        __hf2.h(
          "div",
          { style: {
            width: 520,
            height: 300,
            border: `3px solid ${G.ink}`,
            borderRadius: 20,
            boxSizing: "border-box",
            padding: "36px 40px",
            display: "flex",
            flexDirection: "column",
            gap: 26
          } },
          __hf2.h("div", { style: { height: 16, width: "62%", background: G.mid, borderRadius: 8 } }),
          __hf2.h("div", { style: { height: 12, width: "88%", background: G.bar, borderRadius: 6 } }),
          __hf2.h("div", { style: { height: 12, width: "74%", background: G.bar, borderRadius: 6 } }),
          __hf2.h("div", { style: { height: 12, width: "81%", background: G.bar, borderRadius: 6 } }),
          __hf2.h(
            "div",
            { style: { marginTop: "auto", display: "flex", gap: 12, alignItems: "center" } },
            __hf2.h("div", { style: { width: 30, height: 30, borderRadius: 15, border: `3px solid ${G.ink}`, boxSizing: "border-box" } }),
            __hf2.h("div", { style: { height: 12, width: 120, background: G.mid, borderRadius: 6 } })
          )
        )
      ),
      __hf2.h(CornerTag, { text: "boil on", opacity: onOp }),
      __hf2.h(CornerTag, { text: "boil off", opacity: offOp })
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = LineBoil;
})();
