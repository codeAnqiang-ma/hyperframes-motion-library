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

  // work/shotcraft-generation/translated/demos/transition/transition-travel/LetterformZoom.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useId = __hf2.stableId;
  var useCurrentFrame = __hf2.getFrame;
  var FS = 560;
  var ORIGIN = { x: 773, y: 508 };
  var BASELINE = 741;
  var ZOOM_MAX = 28;
  var titleFont = {
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif",
    fontWeight: 900,
    fontSize: FS
  };
  var LetterformZoom = () => {
    const frame = useCurrentFrame();
    const cutId = `lfz-cut-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
    const t = interpolate2(frame, [25, 85], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.bezier(0.6, 0, 0.85, 0.5)
    });
    const scale = Math.pow(ZOOM_MAX, t);
    const plateOpacity = interpolate2(scale, [15, 24], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const visBlur = interpolate2(t, [0, 0.45, 1], [0, 1.5, 16], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const blurCss = visBlur / scale;
    const bScale = frame < 85 ? interpolate2(t, [0, 1], [1, 1.1]) : interpolate2(frame, [85, 110], [1.1, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    });
    return __hf2.h(
      AbsoluteFill2,
      { style: { background: G.bg, overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `scale(${bScale})`,
          transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`
        } },
        __hf2.h(FakeDashboard, { variant: "B" })
      ),
      plateOpacity > 0 && __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `scale(${scale})`,
          transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`,
          opacity: plateOpacity,
          filter: blurCss > 0.02 ? `blur(${blurCss}px)` : void 0
        } },
        __hf2.h(
          "svg",
          { width: 1920, height: 1080, viewBox: "0 0 1920 1080", style: { position: "absolute", inset: 0, display: "block" } },
          __hf2.h(
            "defs",
            null,
            __hf2.h(
              "mask",
              { id: cutId },
              __hf2.h("rect", { width: 1920, height: 1080, fill: "#fff" }),
              __hf2.h("text", { x: 960, y: BASELINE, textAnchor: "middle", fill: "#000", style: titleFont }, "DASH")
            )
          ),
          __hf2.h("rect", { width: 1920, height: 1080, fill: G.bg, mask: `url(#${cutId})` }),
          __hf2.h("text", { x: 960, y: BASELINE, textAnchor: "middle", fill: "none", stroke: G.ink, strokeWidth: 3, opacity: 0.3, style: titleFont }, "DASH")
        ),
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            left: 0,
            right: 0,
            top: 812,
            display: "flex",
            justifyContent: "center",
            gap: 16
          } },
          __hf2.h("div", { style: { width: 240, height: 16, background: G.bar, borderRadius: 8 } }),
          __hf2.h("div", { style: { width: 130, height: 16, background: G.line, borderRadius: 8 } })
        )
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = LetterformZoom;
})();
