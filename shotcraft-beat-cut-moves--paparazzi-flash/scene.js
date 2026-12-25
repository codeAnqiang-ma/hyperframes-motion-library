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
  var TitleBlock = ({ text, size = 88 }) => __hf.h("div", { style: { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 800, fontSize: size, color: G.ink, letterSpacing: -1 } }, text);

  // work/shotcraft-generation/translated/demos/rhythm/beat-cut-moves/PaparazziFlash.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var F1 = 30;
  var F2 = 52;
  var F3 = 70;
  var SETTLE = 6;
  var DECAY = 4;
  var FLASHES = [F1, F2, F3];
  var hash = (i) => {
    const s = Math.sin(i * 127.3) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  };
  var Footage = () => __hf2.h(
    "div",
    { style: { position: "absolute", width: 1920, height: 1080 } },
    __hf2.h(FakeDashboard, { variant: "A" }),
    __hf2.h(
      "div",
      { style: { position: "absolute", left: 1070, top: 350, transform: "translate(-50%, -50%)" } },
      __hf2.h(TitleBlock, { text: "84,213", size: 104 })
    )
  );
  var VIEW_WIDE = { scale: 1, origin: "960px 540px" };
  var VIEW_CARD = { scale: 2.3, origin: "1070px 335px" };
  var VIEW_DIGIT = { scale: 4, origin: "1070px 350px" };
  var PaparazziFlash = () => {
    const frame = useCurrentFrame();
    let seg = -1;
    for (let i = 0; i < FLASHES.length; i++) {
      if (frame >= FLASHES[i])
        seg = i;
    }
    let scale;
    let origin;
    let settleScale = 1;
    let settleY = 0;
    if (seg === -1) {
      origin = "900px 480px";
      scale = interpolate2(frame, [0, F1], [1.16, 1.2], {
        extrapolateRight: "clamp",
        easing: Easing2.inOut(Easing2.quad)
      });
    } else {
      const view = [VIEW_WIDE, VIEW_CARD, VIEW_DIGIT][seg];
      scale = view.scale;
      origin = view.origin;
      const t = interpolate2(frame, [FLASHES[seg], FLASHES[seg] + SETTLE], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing2.out(Easing2.cubic)
      });
      settleScale = 1 + 0.03 * t;
      settleY = -16 * t;
    }
    let flash = 0;
    for (const f of FLASHES) {
      const o = interpolate2(frame, [f, f + DECAY], [0.95, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing2.out(Easing2.quad)
      });
      if (frame >= f && frame < f + DECAY + 1)
        flash = Math.max(flash, o);
    }
    const inFlash = FLASHES.some((f) => frame >= f && frame < f + DECAY);
    const jx = inFlash ? 2 * hash(frame * 7 + 1) : 0;
    const jy = inFlash ? 2 * hash(frame * 13 + 5) : 0;
    return __hf2.h(
      AbsoluteFill2,
      { style: { background: G.ink, overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `translate(${jx}px, ${jy + settleY}px)`
        } },
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            width: 1920,
            height: 1080,
            transform: `scale(${scale * settleScale})`,
            transformOrigin: origin
          } },
          __hf2.h(Footage, null)
        )
      ),
      flash > 0 && __hf2.h(AbsoluteFill2, { style: { background: "#ffffff", opacity: flash } })
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = PaparazziFlash;
})();
