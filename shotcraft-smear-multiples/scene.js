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

  // work/shotcraft-generation/translated/demos/rhythm/smear-multiples/SmearMultiples.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var X0 = 240;
  var X1 = 1140;
  var OVER = 27;
  var Y = 380;
  var posAt = (f) => f < 37 ? interpolate2(f, [25, 37], [X0, X1 + OVER], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing2.inOut(Easing2.cubic)
  }) : interpolate2(f, [37, 43], [X1 + OVER, X1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing2.out(Easing2.cubic)
  });
  var Slot = ({ x }) => __hf2.h("div", { style: {
    position: "absolute",
    left: x - 20,
    top: Y - 20,
    width: 520,
    height: 360,
    border: `3px dashed ${G.bar}`,
    borderRadius: 20,
    boxSizing: "border-box"
  } });
  var SmearMultiples = () => {
    const frame = useCurrentFrame();
    const bodyX = posAt(frame);
    const speed = Math.abs(posAt(frame) - posAt(frame - 1));
    const speedGate = interpolate2(speed, [25, 60], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const cv = interpolate2(frame, [35, 38], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.quad)
    });
    const convergeFade = frame >= 35 ? 1 - cv : 0;
    const ghostOps = [0.45, 0.3, 0.18, 0.09];
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", left: 120, top: 96 } },
        __hf2.h(TitleBlock, { text: "SMEAR MULTIPLES", size: 54 })
      ),
      __hf2.h(Slot, { x: X0 }),
      __hf2.h(Slot, { x: X1 }),
      ghostOps.map((baseOp, i) => {
        const k = i + 1;
        const gx = posAt(frame - k * 2 * (1 - cv));
        const op = baseOp * Math.max(speedGate, convergeFade);
        if (op <= 1e-3)
          return null;
        return __hf2.h(
          "div",
          { key: k, style: { position: "absolute", left: gx, top: Y, opacity: op } },
          __hf2.h(Card, { w: 480, h: 320, seed: 5 })
        );
      }),
      __hf2.h(
        "div",
        { style: { position: "absolute", left: bodyX, top: Y } },
        __hf2.h(Card, { w: 480, h: 320, seed: 5 })
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = SmearMultiples;
})();
