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

  // work/shotcraft-generation/translated/demos/rhythm/trailer-grammar-moves/CardFootageCadence.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var TitleCard = ({ text, local, underline = false }) => {
    const scale = interpolate2(local, [0, 5], [1.05, 1], {
      ...CLAMP,
      easing: Easing2.out(Easing2.cubic)
    });
    return __hf2.h(
      AbsoluteFill2,
      { style: { background: "#0d0d0d", alignItems: "center", justifyContent: "center" } },
      __hf2.h(
        "div",
        { style: {
          transform: `scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 26
        } },
        __hf2.h("div", { style: {
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: 170,
          color: "#ffffff",
          letterSpacing: 2,
          lineHeight: 1
        } }, text),
        underline && __hf2.h("div", { style: { width: 560, height: 14, background: "#ffffff", borderRadius: 7 } })
      )
    );
  };
  var UiShot = ({ variant, transform, origin = "50% 50%" }) => __hf2.h(
    AbsoluteFill2,
    { style: { overflow: "hidden", background: "#ececea" } },
    __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, transform, transformOrigin: origin } },
      __hf2.h(FakeDashboard, { variant })
    )
  );
  var CardFootageCadence = () => {
    const frame = useCurrentFrame();
    if (frame < 14) {
      const s2 = interpolate2(frame, [0, 14], [1, 1.08], CLAMP);
      return __hf2.h(UiShot, { variant: "A", transform: `scale(${s2})` });
    }
    if (frame < 22) {
      return __hf2.h(TitleCard, { text: "SHIP", local: frame - 14 });
    }
    if (frame < 34) {
      const tx = interpolate2(frame - 22, [0, 12], [60, -60], CLAMP);
      return __hf2.h(UiShot, { variant: "B", transform: `scale(1.6) translateX(${tx}px)`, origin: "35% 50%" });
    }
    if (frame < 42) {
      return __hf2.h(TitleCard, { text: "FASTER", local: frame - 34 });
    }
    if (frame < 52) {
      const s2 = interpolate2(frame - 42, [0, 10], [2, 2.14], CLAMP);
      return __hf2.h(UiShot, { variant: "A", transform: `scale(${s2})`, origin: "32% 30%" });
    }
    if (frame < 62) {
      return __hf2.h(TitleCard, { text: "TODAY", local: frame - 52, underline: true });
    }
    const s = interpolate2(frame, [62, 105], [1, 1.02], {
      ...CLAMP,
      easing: Easing2.out(Easing2.cubic)
    });
    return __hf2.h(UiShot, { variant: "B", transform: `scale(${s})` });
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = CardFootageCadence;
})();
