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

  // work/shotcraft-generation/translated/demos/rhythm/trailer-grammar-moves/SmashCut.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var CUT = 42;
  var FLIES = [
    { from: [-1400, -120], to: [1400, 60], rot: [-6, 5], seed: 1, w: 440, h: 290 },
    { from: [1400, 180], to: [-1400, -100], rot: [7, -4], seed: 2, w: 400, h: 260 },
    { from: [-300, -900], to: [200, 900], rot: [-3, 8], seed: 3, w: 460, h: 300 },
    { from: [-1300, 800], to: [1300, -750], rot: [5, -7], seed: 4, w: 420, h: 280 },
    { from: [1350, -780], to: [-1350, 820], rot: [-8, 4], seed: 5, w: 480, h: 310 }
  ];
  var passWindow = (i, k) => {
    const start = i * 4 + k * 20;
    const dur = k === 0 ? 16 : 12;
    return [start, start + dur];
  };
  var FlyCard = ({ fly, i, frame }) => {
    let active = null;
    for (let k = 0; k < 2; k++) {
      const [s2, e2] = passWindow(i, k);
      if (frame >= s2 && frame < e2) {
        active = [s2, e2];
        break;
      }
    }
    if (!active)
      return null;
    const [s, e] = active;
    const p = interpolate2(frame, [s, e], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.in(Easing2.quad)
    });
    const x = fly.from[0] + (fly.to[0] - fly.from[0]) * p;
    const y = fly.from[1] + (fly.to[1] - fly.from[1]) * p;
    const rot = fly.rot[0] + (fly.rot[1] - fly.rot[0]) * p;
    const scale = 1.5 + 1.5 * p;
    const blur = 1 + 4 * p;
    return __hf2.h(
      "div",
      { style: {
        position: "absolute",
        left: 960 - fly.w / 2,
        top: 540 - fly.h / 2,
        transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`,
        filter: `blur(${blur}px)`
      } },
      __hf2.h(Card, { w: fly.w, h: fly.h, seed: fly.seed, style: { boxShadow: "0 12px 40px rgba(0,0,0,0.25)" } })
    );
  };
  var SmashCut = () => {
    const frame = useCurrentFrame();
    if (frame >= CUT) {
      return __hf2.h(FakeDashboard, { variant: "B" });
    }
    const bgScale = interpolate2(frame, [0, CUT], [1, 1.55], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.in(Easing2.quad)
    });
    const bgRot = interpolate2(frame, [0, CUT], [0, 1.8], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.in(Easing2.quad)
    });
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, overflow: "hidden", position: "relative" } },
      __hf2.h(
        "div",
        { style: {
          width: 1920,
          height: 1080,
          transform: `scale(${bgScale}) rotate(${bgRot}deg)`,
          transformOrigin: "50% 50%",
          filter: "blur(1.5px)"
          // 背景轻糊，衬前景飞卡
        } },
        __hf2.h(FakeDashboard, { variant: "A" })
      ),
      FLIES.map((fly, i) => __hf2.h(FlyCard, { key: i, fly, i, frame }))
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = SmashCut;
})();
