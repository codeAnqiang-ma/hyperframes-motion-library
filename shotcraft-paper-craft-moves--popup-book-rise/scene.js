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

  // work/shotcraft-generation/translated/demos/ui-entrance/paper-craft-moves/PopupBookRise.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var FPS = 30;
  var HOLD = 14;
  var STAGGER = 7;
  var RISE_DUR = 34;
  var LAST_START = HOLD + 5 * STAGGER;
  var SETTLE = LAST_START + RISE_DUR;
  var REST = SETTLE + 25;
  var AREA_X = 220 + 36;
  var AREA_Y = 72 + 36;
  var AREA_W = 1920 - 220 - 72;
  var AREA_H = 1080 - 72 - 72;
  var GAP = 28;
  var CELL_W = (AREA_W - 2 * GAP) / 3;
  var CELL_H = (AREA_H - GAP) / 2;
  var PageCard = ({ i, frame }) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const order = row === 0 ? col : 3 + col;
    const start = HOLD + order * STAGGER;
    const s = spring2({
      frame: frame - start,
      fps: FPS,
      config: { damping: 11, stiffness: 130, mass: 0.9 },
      durationInFrames: RISE_DUR,
      durationRestThreshold: 1e-4
    });
    const rx = interpolate2(s, [0, 1], [0, -90]);
    const lie = 1 - Math.min(Math.abs(rx) / 90, 1);
    const shH = 14 + 90 * Math.max(lie, 0);
    const shAlpha = 0.1 + 0.16 * Math.max(lie, 0);
    return __hf2.h(
      "div",
      { style: {
        position: "absolute",
        left: AREA_X + col * (CELL_W + GAP),
        top: AREA_Y + row * (CELL_H + GAP),
        width: CELL_W,
        height: CELL_H,
        transformStyle: "preserve-3d"
      } },
      __hf2.h("div", { style: {
        position: "absolute",
        left: 6,
        right: 6,
        bottom: -4,
        height: shH,
        background: `rgba(0,0,0,${shAlpha})`,
        borderRadius: 12,
        filter: "blur(10px)"
      } }),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `rotateX(${rx}deg)`,
          transformOrigin: "50% 100%",
          backfaceVisibility: "hidden"
        } },
        __hf2.h(Card, { w: 0, h: 0, seed: i + 1, style: { width: "100%", height: "100%" } })
      )
    );
  };
  var PopupBookRise = () => {
    const frame = useCurrentFrame();
    const sceneRx = interpolate2(frame, [SETTLE, REST], [75, 68], {
      easing: Easing2.inOut(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: "#dddddb", position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", inset: 0, perspective: 2600, perspectiveOrigin: "50% 30%" } },
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            inset: 0,
            transform: `translateY(-40px) rotateX(${sceneRx}deg)`,
            transformOrigin: "50% 62%",
            transformStyle: "preserve-3d"
          } },
          __hf2.h(
            "div",
            { style: { position: "absolute", inset: 0, background: G.bg, boxShadow: "0 40px 80px rgba(0,0,0,0.25)" } },
            __hf2.h(
              "div",
              { style: { position: "absolute", left: 0, top: 0, bottom: 0, width: 220, background: G.side, padding: "28px 22px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 18 } },
              __hf2.h("div", { style: { width: 40, height: 40, borderRadius: 10, background: "#777775" } }),
              Array.from({ length: 7 }).map((_, i) => __hf2.h("div", { key: i, style: { height: 12, width: `${60 + i * 29 % 35}%`, background: G.sideBar, borderRadius: 6 } }))
            ),
            __hf2.h(
              "div",
              { style: { position: "absolute", left: 220, right: 0, top: 0, height: 72, background: G.panel, borderBottom: `2px solid ${G.line}`, display: "flex", alignItems: "center", padding: "0 32px", gap: 20, boxSizing: "border-box" } },
              __hf2.h("div", { style: { height: 18, width: 180, background: G.bar, borderRadius: 9 } }),
              __hf2.h("div", { style: { marginLeft: "auto", height: 36, width: 320, background: "#fff", border: `2px solid ${G.line}`, borderRadius: 18, boxSizing: "border-box" } }),
              __hf2.h("div", { style: { width: 36, height: 36, borderRadius: 18, background: G.mid } })
            )
          ),
          Array.from({ length: 6 }).map((_, i) => __hf2.h(PageCard, { key: i, i, frame }))
        )
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = PopupBookRise;
})();
