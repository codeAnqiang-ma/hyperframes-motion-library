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

  // work/shotcraft-generation/translated/demos/transition/wipe-transitions/BlindsSlice.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var STRIPS = 12;
  var W = 160;
  var WAVE_START = 20;
  var STAGGER = 2;
  var FLIP = 10;
  var WAVE_END = WAVE_START + (STRIPS - 1) * STAGGER + FLIP;
  var Slice = ({ x, variant }) => __hf2.h(
    "div",
    { style: { width: 1920, height: 1080, marginLeft: -x } },
    __hf2.h(FakeDashboard, { variant })
  );
  var BlindsSlice = () => {
    const frame = useCurrentFrame();
    if (frame >= WAVE_END) {
      return __hf2.h(
        AbsoluteFill2,
        { style: { background: "#ececea" } },
        __hf2.h(FakeDashboard, { variant: "B" })
      );
    }
    const seams = [];
    const strips = Array.from({ length: STRIPS }).map((_, i) => {
      const x = i * W;
      const start = WAVE_START + i * STAGGER;
      const end = start + FLIP;
      if (frame < start) {
        return __hf2.h(
          "div",
          { key: i, style: { position: "absolute", left: x, top: 0, width: W, height: 1080, overflow: "hidden" } },
          __hf2.h(Slice, { x, variant: "A" })
        );
      }
      if (frame >= end) {
        return __hf2.h(
          "div",
          { key: i, style: { position: "absolute", left: x, top: 0, width: W, height: 1080, overflow: "hidden" } },
          __hf2.h(Slice, { x, variant: "B" })
        );
      }
      const p = interpolate2(frame, [start, end], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing2.in(Easing2.cubic)
      });
      const seamOpacity = Math.min(interpolate2(frame, [start, start + 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), interpolate2(frame, [end - 2, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
      seams.push({ x: x + W * (1 - p), opacity: seamOpacity });
      return __hf2.h(
        "div",
        { key: i, style: { position: "absolute", left: x, top: 0, width: W, height: 1080, overflow: "hidden" } },
        __hf2.h(
          "div",
          { style: { position: "absolute", inset: 0, overflow: "hidden", transform: `scaleX(${1 - p})`, transformOrigin: "0% 50%" } },
          __hf2.h(Slice, { x, variant: "A" })
        ),
        __hf2.h(
          "div",
          { style: { position: "absolute", inset: 0, overflow: "hidden", transform: `scaleX(${p})`, transformOrigin: "100% 50%" } },
          __hf2.h(Slice, { x, variant: "B" })
        )
      );
    });
    return __hf2.h(
      AbsoluteFill2,
      { style: { background: "#ececea" } },
      strips,
      seams.length > 0 && __hf2.h("svg", { width: 1920, height: 1080, style: { position: "absolute", inset: 0, pointerEvents: "none" } }, seams.map((s, i) => __hf2.h(
        "g",
        { key: i, opacity: s.opacity },
        __hf2.h("line", { x1: s.x, y1: 0, x2: s.x, y2: 1080, stroke: "rgba(255,255,255,0.45)", strokeWidth: 16 }),
        __hf2.h("line", { x1: s.x, y1: 0, x2: s.x, y2: 1080, stroke: "rgba(0,0,0,0.55)", strokeWidth: 6 }),
        __hf2.h("line", { x1: s.x, y1: 0, x2: s.x, y2: 1080, stroke: "rgba(255,255,255,0.95)", strokeWidth: 3 })
      )))
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = BlindsSlice;
})();
