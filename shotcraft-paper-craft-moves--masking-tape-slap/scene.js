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

  // work/shotcraft-generation/translated/demos/ui-entrance/paper-craft-moves/MaskingTapeSlap.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var CARD_W = 560;
  var CARD_H = 350;
  var CX = (1920 - CARD_W) / 2;
  var CY = (1080 - CARD_H) / 2 + 40;
  var FLOAT_START = 12;
  var FLOAT_END = 38;
  var SLAP1 = 58;
  var SLAP2 = 82;
  var APPROACH = 6;
  var FREEZE = 2;
  var amp = (f) => {
    const rise = interpolate2(f, [FLOAT_END, FLOAT_END + 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const damp = interpolate2(f, [SLAP1, SLAP1 + 4], [1, 0.45], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return rise * damp;
  };
  var rawRot = (f) => amp(f) * 1.5 * Math.sin((f - FLOAT_END) * 0.16);
  var rawBob = (f) => amp(f) * 5 * Math.sin((f - FLOAT_END) * 0.11);
  var frozen = (f, raw) => f <= SLAP2 ? raw(f) : interpolate2(f, [SLAP2, SLAP2 + FREEZE], [raw(SLAP2), 0], {
    extrapolateRight: "clamp"
  });
  var Tape = ({ frame, land, cx, cy, rot, fromX, fromY }) => {
    if (frame < land - APPROACH)
      return null;
    const t = interpolate2(frame, [land - APPROACH, land], [0, 1], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const scale = interpolate2(t, [0, 1], [1.45, 1]);
    const dx = fromX * (1 - t);
    const dy = fromY * (1 - t);
    const opacity = interpolate2(frame, [land - APPROACH, land - APPROACH + 2], [0, 0.85], {
      extrapolateRight: "clamp"
    });
    const r = interpolate2(frame, [land - APPROACH, land, land + 4], [rot - 16, rot + 7, rot], {
      easing: Easing2.out(Easing2.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const sy = frame === land ? 0.72 : frame === land + 1 ? 0.9 : 1;
    return __hf2.h("div", { style: {
      position: "absolute",
      left: cx - 160,
      top: cy - 34,
      width: 320,
      height: 68,
      transform: `translate(${dx}px, ${dy}px) rotate(${r}deg) scale(${scale}) scaleY(${sy})`,
      transformOrigin: "50% 50%",
      opacity,
      background: "linear-gradient(90deg, rgba(214,212,206,0.95) 0%, rgba(226,224,218,0.95) 30%, rgba(212,210,204,0.95) 60%, rgba(222,220,214,0.95) 100%)",
      // 撕边：两端锯齿
      clipPath: "polygon(0% 8%, 2.5% 0%, 97% 3%, 100% 12%, 98.2% 30%, 100% 52%, 98% 74%, 100% 90%, 96.5% 100%, 3% 97%, 0% 88%, 1.8% 64%, 0% 42%, 2% 22%)",
      boxShadow: "0 1px 3px rgba(0,0,0,0.15)"
    } });
  };
  var MaskingTapeSlap = () => {
    const frame = useCurrentFrame();
    const floatY = interpolate2(frame, [FLOAT_START, FLOAT_END], [-120, 0], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const floatOp = interpolate2(frame, [FLOAT_START, FLOAT_START + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const rot = frozen(frame, rawRot);
    const bob = frozen(frame, rawBob);
    const sink = interpolate2(frame, [SLAP2, SLAP2 + FREEZE], [0, 2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const shOff = interpolate2(frame, [SLAP2, SLAP2 + FREEZE], [16, 3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const shBlur = interpolate2(frame, [SLAP2, SLAP2 + FREEZE], [34, 8], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const shAlpha = interpolate2(frame, [SLAP2, SLAP2 + FREEZE], [0.22, 0.1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", top: 110, width: "100%", textAlign: "center" } },
        __hf2.h(TitleBlock, { text: "MASKING TAPE SLAP", size: 72 })
      ),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          left: CX,
          top: CY,
          transform: `translateY(${floatY + bob + sink}px) rotate(${rot}deg)`,
          transformOrigin: "50% 50%",
          opacity: floatOp
        } },
        __hf2.h(Card, { w: CARD_W, h: CARD_H, seed: 3, style: { boxShadow: `0 ${shOff}px ${shBlur}px rgba(0,0,0,${shAlpha})` } })
      ),
      __hf2.h(Tape, { frame, land: SLAP1, cx: CX + 55, cy: CY + 40, rot: -45, fromX: -170, fromY: -130 }),
      __hf2.h(Tape, { frame, land: SLAP2, cx: CX + CARD_W - 55, cy: CY + CARD_H - 40, rot: -45, fromX: 170, fromY: 130 })
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = MaskingTapeSlap;
})();
