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

  // work/shotcraft-generation/translated/demos/ui-entrance/wall-reveal-moves/GridWaveFlip.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var COLS = 3;
  var ROWS = 3;
  var CELL_W = 520;
  var CELL_H = 280;
  var GAP = 36;
  var HOLD = 20;
  var STAGGER = 6;
  var FLIP = 14;
  var flipEase = Easing2.bezier(0.35, 0, 0.25, 1);
  var angleAt = (frame, row, col) => {
    const delay = HOLD + (row + col) * STAGGER;
    const isLast = row === ROWS - 1 && col === COLS - 1;
    if (!isLast) {
      return interpolate2(frame, [delay, delay + FLIP], [0, 180], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: flipEase
      });
    }
    const main = interpolate2(frame, [delay, delay + FLIP], [0, 190], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: flipEase
    });
    const settle = interpolate2(frame, [delay + FLIP, delay + FLIP + 8], [0, -10], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    });
    return main + settle;
  };
  var GridWaveFlip = () => {
    const frame = useCurrentFrame();
    const wallW = COLS * CELL_W + (COLS - 1) * GAP;
    const wallH = ROWS * CELL_H + (ROWS - 1) * GAP;
    return __hf2.h(
      AbsoluteFill2,
      { style: {
        background: G.bg,
        justifyContent: "center",
        alignItems: "center"
      } },
      __hf2.h("div", { style: {
        width: wallW,
        height: wallH,
        perspective: 1200,
        perspectiveOrigin: "50% 50%",
        display: "grid",
        gridTemplateColumns: `repeat(${COLS}, ${CELL_W}px)`,
        gridTemplateRows: `repeat(${ROWS}, ${CELL_H}px)`,
        gap: GAP
      } }, Array.from({ length: ROWS * COLS }).map((_, i) => {
        const row = Math.floor(i / COLS);
        const col = i % COLS;
        const angle = angleAt(frame, row, col);
        const glow = Math.max(0, 1 - Math.abs(angle - 90) / 45);
        const glowTop = interpolate2(angle, [45, 135], [8, 92], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        });
        const lift = Math.sin(Math.min(Math.max(angle, 0), 180) * (Math.PI / 180));
        return __hf2.h(
          "div",
          { key: i, style: { width: CELL_W, height: CELL_H, position: "relative" } },
          __hf2.h(
            "div",
            { style: {
              position: "absolute",
              inset: 0,
              transformStyle: "preserve-3d",
              transform: `rotateX(${angle}deg)`,
              boxShadow: `0 ${4 + lift * 22}px ${10 + lift * 40}px rgba(0,0,0,${0.08 + lift * 0.16})`,
              borderRadius: 14
            } },
            __hf2.h(
              "div",
              { style: {
                position: "absolute",
                inset: 0,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                background: "#c7c7c5",
                border: `2px solid ${G.bar}`,
                borderRadius: 14,
                boxSizing: "border-box",
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
              } },
              __hf2.h("div", { style: {
                width: 44,
                height: 44,
                borderRadius: 22,
                background: G.mid,
                opacity: 0.55
              } })
            ),
            __hf2.h(
              "div",
              { style: {
                position: "absolute",
                inset: 0,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateX(180deg)",
                borderRadius: 14
              } },
              __hf2.h(Card, { w: CELL_W, h: CELL_H, seed: i + 1, style: { width: "100%", height: "100%" } })
            )
          ),
          glow > 0.01 && __hf2.h("div", { style: {
            position: "absolute",
            left: "4%",
            width: "92%",
            top: `${glowTop}%`,
            height: 4,
            borderRadius: 2,
            background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0) 100%)",
            boxShadow: "0 0 14px rgba(255,255,255,0.8)",
            opacity: glow,
            pointerEvents: "none"
          } })
        );
      }))
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = GridWaveFlip;
})();
