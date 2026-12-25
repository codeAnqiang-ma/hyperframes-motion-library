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

  // work/shotcraft-generation/translated/demos/rhythm/montage-rhythm-moves/DominoCascade.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var easeInCubic = Easing2.in(Easing2.cubic);
  var easeOutCubic = Easing2.out(Easing2.cubic);
  var TITLE_START = 36;
  var IMPACT_1 = 51;
  var CARD_STAGGER = 5;
  var CARD_DUR = 12;
  var IMPACT_2 = IMPACT_1 + 3 * CARD_STAGGER + CARD_DUR;
  var SIDE_END = IMPACT_2 + 14;
  var SIDE_SETTLE = SIDE_END + 8;
  var shake = (f, at, amp) => {
    if (f < at || f > at + 4)
      return 0;
    const seq = [amp, -amp * 0.6, amp * 0.3, -amp * 0.12, 0];
    return seq[f - at];
  };
  var CARD_W = 340;
  var CARD_H = 220;
  var GAP = 40;
  var ROW_W = 4 * CARD_W + 3 * GAP;
  var ROW_LEFT = 1080 - ROW_W / 2;
  var CARD_TOP = 700;
  var DominoCascade = () => {
    const frame = useCurrentFrame();
    const titleTop = interpolate2(frame, [TITLE_START, IMPACT_1], [-260, 240], {
      easing: easeInCubic,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const shakeY = shake(frame, IMPACT_1, 10) + shake(frame, IMPACT_2, 6);
    const cardDy = (i) => {
      const s = IMPACT_1 + i * CARD_STAGGER;
      const t = Math.min(1, Math.max(0, (frame - s) / CARD_DUR));
      return -60 * 4 * t * (1 - t);
    };
    const lastCardRot = interpolate2(frame, [IMPACT_2 - 9, IMPACT_2, SIDE_END], [0, -3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    let sideX;
    if (frame < IMPACT_2) {
      sideX = -260;
    } else if (frame < SIDE_END) {
      const t = (frame - IMPACT_2) / (SIDE_END - IMPACT_2);
      sideX = -260 + 272 * easeOutCubic(t);
    } else if (frame < SIDE_SETTLE) {
      const t = (frame - SIDE_END) / (SIDE_SETTLE - SIDE_END);
      sideX = 12 * (1 - Easing2.inOut(Easing2.quad)(t));
    } else {
      sideX = 0;
    }
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, overflow: "hidden", position: "relative" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `translateY(${shakeY}px)` } },
        __hf2.h("div", { style: { position: "absolute", left: ROW_LEFT - 30, top: 928, width: ROW_W + 60, height: 6, background: G.bar, borderRadius: 3 } }),
        __hf2.h(
          "div",
          { style: { position: "absolute", left: 240, width: 1680, top: titleTop, display: "flex", justifyContent: "center" } },
          __hf2.h(TitleBlock, { text: "CHAIN REACTION", size: 120 })
        ),
        [0, 1, 2, 3].map((i) => __hf2.h(
          "div",
          { key: i, style: {
            position: "absolute",
            left: ROW_LEFT + i * (CARD_W + GAP),
            top: CARD_TOP,
            transform: `translateY(${cardDy(i)}px)${i === 3 ? ` rotate(${lastCardRot}deg)` : ""}`,
            transformOrigin: "50% 100%"
          } },
          __hf2.h(Card, { w: CARD_W, h: CARD_H, seed: i + 2 })
        )),
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            left: 0,
            top: 0,
            width: 240,
            height: 1080,
            background: G.side,
            transform: `translateX(${sideX}px)`,
            padding: "32px 24px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 22
          } },
          __hf2.h("div", { style: { width: 44, height: 44, borderRadius: 10, background: "#777775" } }),
          Array.from({ length: 8 }).map((_, i) => __hf2.h("div", { key: i, style: { height: 13, width: `${58 + i * 31 % 38}%`, background: G.sideBar, borderRadius: 6 } }))
        )
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = DominoCascade;
})();
