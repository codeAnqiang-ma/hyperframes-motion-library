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

  // work/shotcraft-generation/translated/demos/effects/fui-hud-moves/LineUnfoldPanel.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var PANEL_W = 760;
  var PANEL_H = 460;
  var CX = 960;
  var CY = 540;
  var T0 = 12;
  var LINE_END = T0 + 5;
  var UNFOLD_END = LINE_END + 9;
  var CONTENT_END = UNFOLD_END + 8;
  var OUT0 = 78;
  var COLLAPSE_END = OUT0 + 7;
  var SHRINK_END = COLLAPSE_END + 6;
  var OFF = SHRINK_END + 4;
  var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var LineUnfoldPanel = () => {
    const frame = useCurrentFrame();
    const inSX = interpolate2(frame, [T0, LINE_END], [4e-3, 1], {
      easing: Easing2.out(Easing2.poly(4)),
      ...clamp
    });
    const inSY = interpolate2(frame, [LINE_END, UNFOLD_END], [3 / PANEL_H, 1], {
      easing: Easing2.out(Easing2.cubic),
      ...clamp
    });
    const contentOp = interpolate2(frame, [UNFOLD_END - 3, CONTENT_END], [0, 1], {
      easing: Easing2.out(Easing2.quad),
      ...clamp
    });
    const outSY = interpolate2(frame, [OUT0, COLLAPSE_END], [1, 3 / PANEL_H], {
      easing: Easing2.in(Easing2.cubic),
      ...clamp
    });
    const outSX = interpolate2(frame, [COLLAPSE_END, SHRINK_END], [1, 4e-3], {
      easing: Easing2.in(Easing2.poly(4)),
      ...clamp
    });
    const contentOutOp = interpolate2(frame, [OUT0 - 4, OUT0 + 2], [1, 0], clamp);
    const sx = frame < OUT0 ? inSX : outSX;
    const sy = frame < OUT0 ? inSY : outSY;
    const dotOp = interpolate2(frame, [SHRINK_END, OFF], [1, 0], {
      easing: Easing2.in(Easing2.quad),
      ...clamp
    });
    const alive = frame >= T0 && frame < OFF;
    const isPanel = sy > 0.15;
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: "#1c1c1b", overflow: "hidden", position: "relative" } },
      __hf2.h("div", { style: {
        position: "absolute",
        top: 120,
        width: "100%",
        textAlign: "center",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 800,
        fontSize: 52,
        color: G.mid,
        letterSpacing: 2
      } }, "LINE UNFOLD PANEL"),
      alive && __hf2.h("div", { style: {
        position: "absolute",
        left: CX - PANEL_W / 2,
        top: CY - PANEL_H / 2,
        width: PANEL_W,
        height: PANEL_H,
        transform: `scaleX(${sx}) scaleY(${sy})`,
        transformOrigin: "50% 50%",
        opacity: dotOp
      } }, isPanel ? __hf2.h(
        __hf2.Fragment,
        null,
        __hf2.h(Card, { w: PANEL_W, h: PANEL_H, seed: 3, style: { border: `2px solid ${G.mid}`, boxShadow: "0 0 40px rgba(255,255,255,0.18)" } }),
        __hf2.h("div", { style: {
          position: "absolute",
          inset: 2,
          borderRadius: 12,
          background: G.card,
          opacity: 1 - Math.min(contentOp, contentOutOp)
        } })
      ) : (
        // 线/点阶段：白色发光条填满整个盒（被 scale 压成线）
        __hf2.h("div", { style: { width: "100%", height: "100%", background: "#ffffff", boxShadow: "0 0 60px rgba(255,255,255,0.9)", borderRadius: 2 } })
      ))
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = LineUnfoldPanel;
})();
