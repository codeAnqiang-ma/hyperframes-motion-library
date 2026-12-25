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

  // work/shotcraft-generation/translated/demos/ui-entrance/element-body-moves/ContactShadowLift.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var outCubic = Easing2.out(Easing2.cubic);
  var inCubic = Easing2.in(Easing2.cubic);
  var LIFT_Y = -28;
  var LIFT_S = 1.08;
  var cardMotion = (t) => {
    const y = interpolate2(t, [0, 10], [0, LIFT_Y], {
      easing: outCubic,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    }) + interpolate2(t, [28, 36], [0, -LIFT_Y], {
      easing: inCubic,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    let s;
    if (t < 28) {
      s = interpolate2(t, [0, 10], [1, LIFT_S], {
        easing: outCubic,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      });
    } else if (t < 38) {
      s = interpolate2(t, [28, 36], [LIFT_S, 0.99], {
        easing: inCubic,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      });
    } else {
      s = interpolate2(t, [38, 43], [0.99, 1], {
        easing: outCubic,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      });
    }
    const lift = interpolate2(t, [0, 10], [0, 1], {
      easing: outCubic,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    }) - interpolate2(t, [28, 36], [0, 1], {
      easing: inCubic,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return { y, s, lift };
  };
  var CARD_W = 360;
  var CARD_H = 220;
  var GAP = 120;
  var STARTS = [2, 42, 82];
  var ContactShadowLift = () => {
    const frame = useCurrentFrame();
    const rowW = CARD_W * 3 + GAP * 2;
    const left0 = (1920 - rowW) / 2;
    const top = (1080 - CARD_H) / 2 - 20;
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", top: 0, left: 0, right: 0, height: 84, background: G.panel, borderBottom: `2px solid ${G.line}`, display: "flex", alignItems: "center", padding: "0 48px", gap: 24, boxSizing: "border-box" } },
        __hf2.h("div", { style: { width: 40, height: 40, borderRadius: 10, background: G.side } }),
        __hf2.h("div", { style: { height: 18, width: 220, background: G.bar, borderRadius: 9 } }),
        __hf2.h("div", { style: { marginLeft: "auto", width: 36, height: 36, borderRadius: 18, background: G.mid } })
      ),
      [0, 1, 2].map((i) => {
        const t = frame - STARTS[i];
        const { y, s, lift } = cardMotion(t);
        const x = left0 + i * (CARD_W + GAP);
        const shScale = 1 + 0.72 * lift;
        const shOpacity = 0.55 - 0.37 * lift;
        const shW = CARD_W * 0.88;
        const shH = 44;
        return __hf2.h(
          __hf2.Fragment,
          { key: i },
          __hf2.h("div", { style: {
            position: "absolute",
            left: x + (CARD_W - shW) / 2,
            top: top + CARD_H - shH / 2 - 4,
            width: shW,
            height: shH,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 72%)",
            transform: `scale(${shScale})`,
            opacity: shOpacity
          } }),
          __hf2.h(Card, { w: CARD_W, h: CARD_H, seed: i + 2, style: {
            position: "absolute",
            left: x,
            top,
            boxShadow: "none",
            transform: `translateY(${y}px) scale(${s})`
          } })
        );
      })
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = ContactShadowLift;
})();
