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

  // work/shotcraft-generation/translated/demos/rhythm/panel-grid-moves/ComicPanelSplit.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var SPLIT = 20;
  var POP = 3;
  var STAGGER = 2;
  var HOLD_END = 45;
  var EXPAND_END = 57;
  var outCubic = Easing2.out(Easing2.cubic);
  var PageA = () => __hf2.h(
    "div",
    { style: { width: 1920, height: 1080, position: "relative" } },
    __hf2.h(FakeDashboard, { variant: "A" }),
    __hf2.h(
      "div",
      { style: {
        position: "absolute",
        left: 328,
        top: 320,
        width: 380,
        height: 160,
        background: G.card,
        borderRadius: 12,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8
      } },
      __hf2.h("div", { style: { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 800, fontSize: 96, color: G.ink, letterSpacing: -2, lineHeight: 1 } }, "1,284"),
      __hf2.h("div", { style: { height: 10, width: 150, background: G.mid, borderRadius: 5 } })
    )
  );
  var ComicPanelSplit = () => {
    const frame = useCurrentFrame();
    if (frame >= EXPAND_END) {
      return __hf2.h(
        AbsoluteFill2,
        { style: { background: G.bg, overflow: "hidden" } },
        __hf2.h(
          "div",
          { style: {
            width: 1920,
            height: 1080,
            transform: "translate(442px, 140px) scale(2.6)",
            transformOrigin: "518px 400px"
          } },
          __hf2.h(PageA, null)
        )
      );
    }
    if (frame < SPLIT) {
      return __hf2.h(
        AbsoluteFill2,
        { style: { background: G.bg } },
        __hf2.h(PageA, null)
      );
    }
    const push = interpolate2(frame, [SPLIT + 2 * STAGGER + POP, HOLD_END], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const ex = interpolate2(frame, [HOLD_END, EXPAND_END], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: outCubic
    });
    const e3Top = 1410 + ex * (-60 - 1410);
    const e3Bot = 1180 + ex * (-290 - 1180);
    const panels = [
      {
        clip: () => "polygon(0px 0px, 745px 0px, 515px 1080px, 0px 1080px)",
        centroidX: 315,
        originX: 960,
        originY: 540,
        baseScale: 1 + push * 0.03,
        tx: 0,
        ty: 0,
        z: 1
      },
      {
        clip: () => "polygon(755px 0px, 1400px 0px, 1170px 1080px, 525px 1080px)",
        centroidX: 962,
        originX: 1070,
        originY: 371,
        baseScale: 1.9 + push * 0.055,
        tx: -108,
        ty: 169,
        z: 1
      },
      {
        clip: () => `polygon(${e3Top}px 0px, 1920px 0px, 1920px 1080px, ${e3Bot}px 1080px)`,
        centroidX: 1607,
        originX: 518,
        originY: 400,
        // 扩张时 push 增量退掉，scale 收敛回 2.6（与摘罩帧完全一致）
        baseScale: 2.6 + push * 0.08 * (1 - ex),
        tx: 1089 + ex * (442 - 1089),
        ty: 140,
        z: 3
      }
    ];
    const seam1O = Math.min(interpolate2(frame, [SPLIT + STAGGER, SPLIT + STAGGER + 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), interpolate2(frame, [HOLD_END, HOLD_END + 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const seam2O = Math.min(interpolate2(frame, [SPLIT + 2 * STAGGER, SPLIT + 2 * STAGGER + 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), interpolate2(frame, [EXPAND_END - 4, EXPAND_END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    return __hf2.h(
      AbsoluteFill2,
      { style: { background: "#ffffff" } },
      panels.map((p, i) => {
        const start = SPLIT + i * STAGGER;
        if (frame < start)
          return null;
        const pop = interpolate2(frame, [start, start + POP], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: outCubic
        });
        const popScale = 1.06 - 0.06 * pop;
        const pulse = 0.3 * (1 - pop);
        return __hf2.h(
          "div",
          { key: i, style: {
            position: "absolute",
            inset: 0,
            zIndex: p.z,
            clipPath: p.clip(frame),
            transform: `scale(${popScale})`,
            transformOrigin: `${p.centroidX}px 540px`
          } },
          __hf2.h(
            "div",
            { style: {
              width: 1920,
              height: 1080,
              transform: `translate(${p.tx}px, ${p.ty}px) scale(${p.baseScale})`,
              transformOrigin: `${p.originX}px ${p.originY}px`
            } },
            __hf2.h(PageA, null)
          ),
          pulse > 5e-3 && __hf2.h("div", { style: { position: "absolute", inset: 0, background: `rgba(0,0,0,${pulse})` } })
        );
      }),
      (seam1O > 5e-3 || seam2O > 5e-3) && __hf2.h(
        "svg",
        { width: 1920, height: 1080, style: { position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" } },
        seam1O > 5e-3 && __hf2.h(
          "g",
          { opacity: seam1O },
          __hf2.h("line", { x1: 750, y1: -10, x2: 520, y2: 1090, stroke: "#2f2f2f", strokeWidth: 16 }),
          __hf2.h("line", { x1: 750, y1: -10, x2: 520, y2: 1090, stroke: "#ffffff", strokeWidth: 10 })
        ),
        seam2O > 5e-3 && __hf2.h(
          "g",
          { opacity: seam2O },
          __hf2.h("line", { x1: e3Top - 5, y1: -10, x2: e3Bot - 5, y2: 1090, stroke: "#2f2f2f", strokeWidth: 16 }),
          __hf2.h("line", { x1: e3Top - 5, y1: -10, x2: e3Bot - 5, y2: 1090, stroke: "#ffffff", strokeWidth: 10 })
        )
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = ComicPanelSplit;
})();
