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
  var Card = ({ w, h: h2, seed = 0, style }) => {
    const titleW = 45 + seed * 37 % 40;
    const lines = 2 + seed % 3;
    return __hf.h(
      "div",
      { style: {
        width: w,
        height: h2,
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

  // work/shotcraft-generation/translated/demos/rhythm/panel-grid-moves/GridFlashMosaic.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var CELL_W = 600;
  var CELL_H = 340;
  var GAP = 12;
  var GRID_X = (1920 - (CELL_W * 3 + GAP * 2)) / 2;
  var GRID_Y = (1080 - (CELL_H * 3 + GAP * 2)) / 2;
  var FILL_START = 25;
  var STEP = 2;
  var ORDER = Array.from({ length: 9 }, (_, i) => i).sort((a, b) => h(a + 1) - h(b + 1));
  var RANK = [];
  ORDER.forEach((cell, k) => RANK[cell] = k);
  var LAST_IN = FILL_START + 8 * STEP + 3;
  var HOLD_END = LAST_IN + 14;
  var ZOOM_DUR = 14;
  var ZOOM_END = HOLD_END + ZOOM_DUR;
  var MINI_SCALE = CELL_W / 1920;
  var ZOOM_SCALE = 3.28;
  var CROPS = [
    { x: -120, y: -60, v: "A" },
    null,
    // 灰卡
    { x: -1260, y: -120, v: "B" },
    { x: -60, y: -520, v: "B" },
    null,
    // 中心格(单独处理，占位)
    { x: -1300, y: -640, v: "A" },
    { x: -420, y: -300, v: "B" },
    null,
    // 灰卡
    { x: -900, y: -680, v: "A" }
  ];
  var CellContent = ({ i }) => {
    if (i === 4) {
      return __hf2.h(
        "div",
        { style: {
          position: "absolute",
          left: 0,
          top: (CELL_H - 1080 * MINI_SCALE) / 2,
          transform: `scale(${MINI_SCALE})`,
          transformOrigin: "top left"
        } },
        __hf2.h(FakeDashboard, { variant: "A" })
      );
    }
    const crop = CROPS[i];
    if (crop === null) {
      return __hf2.h(
        "div",
        { style: {
          width: "100%",
          height: "100%",
          background: G.panel,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        } },
        __hf2.h(Card, { w: 430, h: 240, seed: i * 3 + 2 })
      );
    }
    return __hf2.h(
      "div",
      { style: { position: "absolute", left: crop.x, top: crop.y } },
      __hf2.h(FakeDashboard, { variant: crop.v })
    );
  };
  var GridFlashMosaic = () => {
    const f = useCurrentFrame();
    const breath = f >= LAST_IN && f < HOLD_END ? 1 + 8e-3 * Math.sin(Math.PI * (f - LAST_IN) / 14) : 1;
    const zoom = interpolate2(f, [HOLD_END, ZOOM_END], [1, ZOOM_SCALE], {
      easing: Easing2.in(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf2.h(
      "div",
      { style: {
        width: 1920,
        height: 1080,
        background: G.bg,
        position: "relative",
        overflow: "hidden"
      } },
      __hf2.h("div", { style: {
        position: "absolute",
        inset: 0,
        transform: `scale(${breath})`,
        transformOrigin: "960px 540px"
      } }, Array.from({ length: 9 }).map((_, i) => {
        const start = FILL_START + RANK[i] * STEP;
        if (f < start)
          return null;
        const row = Math.floor(i / 3);
        const col = i % 3;
        const popScale = interpolate2(f, [start, start + 3], [1.18, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        });
        const darken = interpolate2(f, [start, start + 2], [0.45, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        });
        const isCenter = i === 4;
        const cellScale = isCenter ? popScale * zoom : popScale;
        return __hf2.h(
          "div",
          { key: i, style: {
            position: "absolute",
            left: GRID_X + col * (CELL_W + GAP),
            top: GRID_Y + row * (CELL_H + GAP),
            width: CELL_W,
            height: CELL_H,
            overflow: "hidden",
            background: G.card,
            border: `3px solid ${G.ink}`,
            boxSizing: "border-box",
            transform: `scale(${cellScale})`,
            transformOrigin: "center",
            zIndex: isCenter ? 10 : 1
          } },
          __hf2.h(CellContent, { i }),
          darken > 1e-3 && __hf2.h("div", { style: {
            position: "absolute",
            inset: 0,
            background: "#000",
            opacity: darken
          } })
        );
      }))
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = GridFlashMosaic;
})();
