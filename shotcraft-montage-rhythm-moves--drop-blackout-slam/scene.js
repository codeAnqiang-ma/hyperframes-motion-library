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

  // work/shotcraft-generation/translated/demos/rhythm/montage-rhythm-moves/DropBlackoutSlam.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var BLACK_IN = 50;
  var SLAM = 62;
  var DropBlackoutSlam = () => {
    const f = useCurrentFrame();
    if (f < BLACK_IN) {
      const breathe = 1.01 + 0.01 * Math.sin(f / 48 * Math.PI * 2);
      const beatPhase = f % 12;
      const beatOn = interpolate2(beatPhase, [0, 1, 5], [0.25, 1, 0.25], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      });
      const beatScale = interpolate2(beatPhase, [0, 1, 5], [1, 1.5, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      });
      return __hf2.h(
        "div",
        { style: { width: 1920, height: 1080, background: G.bg, overflow: "hidden", position: "relative" } },
        __hf2.h(
          "div",
          { style: { width: 1920, height: 1080, transform: `scale(${breathe})`, transformOrigin: "50% 50%" } },
          __hf2.h(FakeDashboard, { variant: "B" })
        ),
        __hf2.h("div", { style: {
          position: "absolute",
          right: 56,
          bottom: 48,
          width: 36,
          height: 36,
          borderRadius: 18,
          background: G.ink,
          opacity: beatOn,
          transform: `scale(${beatScale})`
        } })
      );
    }
    if (f < SLAM) {
      return __hf2.h("div", { style: { width: 1920, height: 1080, background: "#0c0c0c" } });
    }
    const t = f - SLAM;
    const slamScale = interpolate2(t, [0, 5], [1.35, 1], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const amp = t >= 14 ? 0 : 10 * Math.exp(-t / 2.5);
    const shakeX = amp === 0 ? 0 : (h(f * 3.7 + 1) - 0.5) * 2 * amp;
    const shakeY = amp === 0 ? 0 : (h(f * 7.1 + 2) - 0.5) * 2 * amp;
    const ringR = interpolate2(t, [0, 16], [80, 900], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const ringOpacity = interpolate2(t, [0, 3, 16], [0.85, 0.55, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.ink, overflow: "hidden", position: "relative" } },
      __hf2.h(
        "div",
        { style: {
          width: 1920,
          height: 1080,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative"
        } },
        t < 16 && __hf2.h("div", { style: {
          position: "absolute",
          left: 960 - ringR,
          top: 540 - ringR,
          width: ringR * 2,
          height: ringR * 2,
          borderRadius: "50%",
          border: "10px solid #ffffff",
          opacity: ringOpacity
        } }),
        __hf2.h("div", { style: {
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: 340,
          color: "#ffffff",
          letterSpacing: -6,
          transform: `scale(${slamScale})`,
          lineHeight: 1
        } }, "DROP")
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = DropBlackoutSlam;
})();
