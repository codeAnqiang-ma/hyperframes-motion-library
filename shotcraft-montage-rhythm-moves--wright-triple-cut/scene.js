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

  // work/shotcraft-generation/translated/demos/rhythm/montage-rhythm-moves/WrightTripleCut.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var HOLD_END = 25;
  var C1 = 25;
  var C2 = 35;
  var C3 = 45;
  var WHIP = 55;
  var CloseupStage = ({ children }) => __hf2.h(
    "div",
    { style: { width: 1920, height: 1080, background: G.panel, display: "flex", alignItems: "center", justifyContent: "center" } },
    __hf2.h("div", { style: {
      width: 1400,
      height: 800,
      background: G.card,
      border: `4px solid ${G.border}`,
      borderRadius: 28,
      boxShadow: "0 6px 24px rgba(0,0,0,0.08)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    } }, children)
  );
  var RESULT = { left: 808, top: 108, w: 524, h: 454 };
  var WrightTripleCut = () => {
    const f = useCurrentFrame();
    if (f < HOLD_END) {
      return __hf2.h(FakeDashboard, { variant: "A" });
    }
    if (f < C2) {
      const t2 = f - C1;
      const p = interpolate2(t2, [4, 7], [0, 1], {
        easing: Easing2.out(Easing2.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      });
      const cursorScale = 1 - 0.3 * p;
      const btnBg = p < 0.5 ? G.bar : "#5c5c5a";
      const btnY = 8 * p;
      return __hf2.h(
        CloseupStage,
        null,
        __hf2.h(
          "div",
          { style: { position: "relative", display: "flex", alignItems: "center", justifyContent: "center" } },
          __hf2.h(
            "div",
            { style: {
              width: 620,
              height: 190,
              borderRadius: 40,
              background: btnBg,
              border: `5px solid ${G.mid}`,
              boxSizing: "border-box",
              transform: `translateY(${btnY}px)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14
            } },
            __hf2.h("div", { style: { width: 260, height: 30, borderRadius: 15, background: p < 0.5 ? G.card : G.line } })
          ),
          __hf2.h("div", { style: {
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 96,
            height: 96,
            marginLeft: -48,
            marginTop: -48 + btnY,
            borderRadius: 48,
            background: G.ink,
            border: "8px solid #ffffff",
            boxSizing: "border-box",
            transform: `scale(${cursorScale})`,
            boxShadow: "0 4px 14px rgba(0,0,0,0.3)"
          } })
        )
      );
    }
    if (f < C3) {
      const t2 = f - C2;
      const p = interpolate2(t2, [4, 7], [0, 1], {
        easing: Easing2.out(Easing2.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      });
      const trackW = 560;
      const trackH = 240;
      const knob = 192;
      const pad = 24;
      const knobX = pad + p * (trackW - knob - pad * 2);
      const trackBg = p < 0.5 ? G.mid : G.ink;
      return __hf2.h(
        CloseupStage,
        null,
        __hf2.h(
          "div",
          { style: {
            position: "relative",
            width: trackW,
            height: trackH,
            borderRadius: trackH / 2,
            background: trackBg,
            boxSizing: "border-box"
          } },
          __hf2.h("div", { style: {
            position: "absolute",
            top: pad,
            left: knobX,
            width: knob,
            height: knob,
            borderRadius: knob / 2,
            background: G.card,
            boxShadow: "0 6px 18px rgba(0,0,0,0.35)"
          } })
        )
      );
    }
    if (f < WHIP) {
      const t2 = f - C3;
      const p = interpolate2(t2, [4, 7], [0, 1], {
        easing: Easing2.inOut(Easing2.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      });
      const showOne = p >= 0.5;
      const angle = showOne ? (1 - p) * 2 * 90 : -p * 2 * 90;
      const digit = showOne ? "1" : "0";
      return __hf2.h(
        CloseupStage,
        null,
        __hf2.h(
          "div",
          { style: { perspective: 1200 } },
          __hf2.h(
            "div",
            { style: {
              width: 440,
              height: 560,
              borderRadius: 32,
              background: G.ink,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotateX(${angle}deg)`,
              backfaceVisibility: "hidden",
              boxShadow: "0 8px 28px rgba(0,0,0,0.25)"
            } },
            __hf2.h("div", { style: {
              fontFamily: "Helvetica, Arial, sans-serif",
              fontWeight: 800,
              fontSize: 420,
              color: "#ffffff",
              lineHeight: 1
            } }, digit)
          )
        )
      );
    }
    const t = f - WHIP;
    const whipX = t >= 6 ? 0 : interpolate2(t, [0, 6], [900, 0], {
      easing: Easing2.out(Easing2.poly(5)),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const speeding = t < 4;
    const glow = interpolate2(f, [57, 84], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const pop = f >= 64 ? 1 : interpolate2(f, [57, 60, 64], [1, 1.07, 1], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const dash = (x, opacity, key) => __hf2.h(
      "div",
      { key, style: { position: "absolute", left: 0, top: 0, transform: `translateX(${x}px)`, opacity } },
      __hf2.h(FakeDashboard, { variant: "A" })
    );
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, overflow: "hidden", position: "relative" } },
      speeding && dash(whipX + 220, 0.18, "echo2"),
      speeding && dash(whipX + 110, 0.35, "echo1"),
      dash(whipX, 1, "main"),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          left: RESULT.left,
          top: RESULT.top,
          width: RESULT.w,
          height: RESULT.h,
          transform: `translateX(${whipX}px) scale(${pop})`,
          borderRadius: 14,
          boxSizing: "border-box",
          background: `rgba(255,255,255,${0.72 * glow})`,
          border: `5px solid rgba(47,47,47,${glow})`,
          boxShadow: `0 0 ${70 * glow}px rgba(255,255,255,${0.95 * glow}), 0 0 ${26 * glow}px rgba(47,47,47,${0.28 * glow})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: glow
        } },
        __hf2.h("div", { style: {
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: 260,
          color: G.ink,
          lineHeight: 1
        } }, "1")
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = WrightTripleCut;
})();
