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
  var FakeDashboard = ({ variant = "A" }) => __hf.h(
    "div",
    { style: { width: 1920, height: 1080, background: G.bg, display: "flex" } },
    __hf.h(
      "div",
      { style: { width: 220, background: G.side, padding: "28px 22px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 18 } },
      __hf.h("div", { style: { width: 40, height: 40, borderRadius: 10, background: "#777775" } }),
      Array.from({ length: 7 }).map((_, i) => __hf.h("div", { key: i, style: { height: 12, width: `${60 + i * 29 % 35}%`, background: G.sideBar, borderRadius: 6 } }))
    ),
    __hf.h(
      "div",
      { style: { flex: 1, display: "flex", flexDirection: "column" } },
      __hf.h(
        "div",
        { style: { height: 72, background: G.panel, borderBottom: `2px solid ${G.line}`, display: "flex", alignItems: "center", padding: "0 32px", gap: 20, boxSizing: "border-box" } },
        __hf.h("div", { style: { height: 18, width: 180, background: G.bar, borderRadius: 9 } }),
        __hf.h("div", { style: { marginLeft: "auto", height: 36, width: 320, background: "#fff", border: `2px solid ${G.line}`, borderRadius: 18, boxSizing: "border-box" } }),
        __hf.h("div", { style: { width: 36, height: 36, borderRadius: 18, background: G.mid } })
      ),
      variant === "A" ? __hf.h("div", { style: { flex: 1, padding: 36, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridAutoRows: "1fr", gap: 28, boxSizing: "border-box" } }, Array.from({ length: 6 }).map((_, i) => __hf.h(Card, { key: i, w: 0, h: 0, seed: i + 1, style: { width: "100%", height: "100%" } }))) : __hf.h("div", { style: { flex: 1, padding: 36, display: "flex", flexDirection: "column", gap: 20, boxSizing: "border-box" } }, Array.from({ length: 5 }).map((_, i) => __hf.h(
        "div",
        { key: i, style: { flex: 1, background: G.card, border: `2px solid ${G.border}`, borderRadius: 14, display: "flex", alignItems: "center", gap: 24, padding: "0 28px", boxSizing: "border-box" } },
        __hf.h("div", { style: { width: 44, height: 44, borderRadius: 10, background: G.mid } }),
        __hf.h("div", { style: { height: 14, width: `${30 + i * 23 % 25}%`, background: G.bar, borderRadius: 7 } }),
        __hf.h("div", { style: { marginLeft: "auto", height: 12, width: 120, background: G.line, borderRadius: 6 } })
      )))
    )
  );

  // work/shotcraft-generation/translated/demos/effects/fui-hud-moves/ReticleLockOn.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var CARD_X = 220 + 36 + 524 + 28;
  var CARD_Y = 72 + 36;
  var CARD_W = 524;
  var CARD_H = 425;
  var PAD = 14;
  var TCX = CARD_X + CARD_W / 2;
  var TCY = CARD_Y + CARD_H / 2;
  var FLY_IN = 14;
  var FLY_END = 24;
  var LOCK_END = 46;
  var LABEL_END = 56;
  var ARM = 56;
  var THICK = 10;
  var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var ReticleLockOn = () => {
    const frame = useCurrentFrame();
    const flyT = interpolate2(frame, [FLY_IN, FLY_END], [0, 1], {
      easing: Easing2.out(Easing2.cubic),
      ...clamp
    });
    const flyDX = (1 - flyT) * 1100;
    const flyDY = (1 - flyT) * 620;
    const shrink = interpolate2(frame, [FLY_END, LOCK_END - 8, LOCK_END - 3, LOCK_END], [2.2, 1.06, 0.94, 1], { easing: Easing2.inOut(Easing2.cubic), ...clamp });
    const hw = (CARD_W / 2 + PAD) * shrink;
    const hh = (CARD_H / 2 + PAD) * shrink;
    const glow = interpolate2(frame, [LOCK_END, LOCK_END + 3, LOCK_END + 10], [0, 0.55, 0.28], clamp);
    const labelT = interpolate2(frame, [LOCK_END + 2, LABEL_END], [0, 1], {
      easing: Easing2.out(Easing2.back(1.8)),
      ...clamp
    });
    const showReticle = frame >= FLY_IN;
    const locked = frame >= LOCK_END;
    const corners = [
      { x: TCX - hw, y: TCY - hh, sx: 1, sy: 1 },
      { x: TCX + hw, y: TCY - hh, sx: -1, sy: 1 },
      { x: TCX - hw, y: TCY + hh, sx: 1, sy: -1 },
      { x: TCX + hw, y: TCY + hh, sx: -1, sy: -1 }
    ];
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, overflow: "hidden", position: "relative" } },
      __hf2.h(FakeDashboard, { variant: "A" }),
      locked && __hf2.h("div", { style: {
        position: "absolute",
        left: CARD_X,
        top: CARD_Y,
        width: CARD_W,
        height: CARD_H,
        borderRadius: 14,
        background: "#ffffff",
        opacity: glow,
        pointerEvents: "none"
      } }),
      showReticle && __hf2.h(
        "div",
        { style: { position: "absolute", left: 0, top: 0, transform: `translate(${flyDX}px, ${flyDY}px)` } },
        corners.map((c, i) => __hf2.h(
          "div",
          { key: i, style: {
            position: "absolute",
            left: c.x,
            top: c.y,
            transform: `scale(${c.sx}, ${c.sy})`,
            transformOrigin: "0 0"
          } },
          __hf2.h("div", { style: { position: "absolute", left: 0, top: 0, width: ARM, height: THICK, background: G.ink } }),
          __hf2.h("div", { style: { position: "absolute", left: 0, top: 0, width: THICK, height: ARM, background: G.ink } })
        )),
        frame >= LOCK_END + 2 && __hf2.h("div", { style: {
          position: "absolute",
          left: TCX + hw + 18,
          top: TCY - hh - 6,
          transform: `scale(${labelT})`,
          transformOrigin: "0 50%",
          background: G.ink,
          color: "#fff",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 700,
          fontSize: 26,
          padding: "10px 18px",
          borderRadius: 8,
          whiteSpace: "nowrap",
          opacity: Math.min(1, labelT * 1.5)
        } }, "TARGET \xB7 CARD_02")
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = ReticleLockOn;
})();
