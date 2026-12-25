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

  // work/shotcraft-generation/translated/demos/interaction/input-trigger-moves/KeycapSmashCut.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var T = {
    press: 25,
    // 按下起始（呼吸周期 25f，此帧位移恰好归零）
    pressEnd: 28,
    // 3f 压到底，同帧引爆轰鸣段
    ringGrowEnd: 46,
    // 亮环扩散结束（out-cubic）
    ringFadeEnd: 52,
    // 亮环消散结束（线性，帧时间与扩散解耦）
    cut: 58,
    // 猛切帧：>=58 全静止
    total: 140
    // 死寂 82f
  };
  var Keycap = ({ size, thick, bright, label = "\u2318\u23CE" }) => __hf2.h(
    "div",
    { style: {
      width: size,
      height: size,
      borderRadius: size * 0.117,
      background: "linear-gradient(165deg, #ffffff 0%, #f2f2f0 45%, #e2e2e0 100%)",
      border: `2px solid ${G.border}`,
      boxSizing: "border-box",
      boxShadow: [
        `0 ${thick}px 0 #6e6e6c`,
        `0 ${thick + 4}px 2px #565654`,
        `0 ${thick * 2 + 10}px ${thick * 2 + 14}px rgba(0,0,0,0.28)`,
        "inset 0 3px 0 rgba(255,255,255,0.9)",
        "inset 0 -6px 10px rgba(0,0,0,0.07)"
      ].join(", "),
      filter: `brightness(${bright})`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    } },
    __hf2.h("div", { style: {
      fontSize: size * 0.3,
      fontWeight: 700,
      color: G.ink,
      fontFamily: "Helvetica, Arial, sans-serif"
    } }, label)
  );
  var FLIES = [
    { from: [-1400, -140], to: [1400, 80], rot: [-6, 5], seed: 1, w: 440, h: 290 },
    { from: [1400, 200], to: [-1400, -120], rot: [7, -4], seed: 2, w: 400, h: 260 },
    { from: [-260, -900], to: [180, 900], rot: [-3, 8], seed: 3, w: 460, h: 300 },
    { from: [-1300, 820], to: [1300, -760], rot: [5, -7], seed: 4, w: 420, h: 280 },
    { from: [1350, -800], to: [-1350, 840], rot: [-8, 4], seed: 5, w: 480, h: 310 },
    // 第 6 位：面板（更大更重，斜穿）
    { from: [1500, 700], to: [-1500, -600], rot: [4, -6], seed: 6, w: 700, h: 430, panel: true }
  ];
  var passWindow = (i, k) => {
    const start = T.pressEnd + i * 3 + k * 16;
    const dur = k === 0 ? 15 : 11;
    return [start, start + dur];
  };
  var FlyPanel = ({ w, h }) => __hf2.h(
    "div",
    { style: {
      width: w,
      height: h,
      background: G.card,
      border: `2px solid ${G.border}`,
      borderRadius: 20,
      padding: 26,
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      gap: 16,
      boxShadow: "0 16px 44px rgba(0,0,0,0.28)"
    } },
    __hf2.h("div", { style: { height: 52, border: `2px solid ${G.line}`, borderRadius: 12, background: G.panel } }),
    Array.from({ length: 3 }).map((_, i) => __hf2.h(
      "div",
      { key: i, style: { flex: 1, display: "flex", alignItems: "center", gap: 16 } },
      __hf2.h("div", { style: { width: 28, height: 28, borderRadius: 8, background: G.mid } }),
      __hf2.h("div", { style: { height: 12, width: `${50 + i * 27 % 30}%`, background: G.line, borderRadius: 6 } })
    ))
  );
  var FlyItem = ({ fly, i, frame }) => {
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
    return __hf2.h("div", { style: {
      position: "absolute",
      left: 960 - fly.w / 2,
      top: 540 - fly.h / 2,
      transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`,
      filter: `blur(${blur}px)`
    } }, fly.panel ? __hf2.h(FlyPanel, { w: fly.w, h: fly.h }) : __hf2.h(Card, { w: fly.w, h: fly.h, seed: fly.seed, style: { boxShadow: "0 12px 40px rgba(0,0,0,0.25)" } }));
  };
  var KeycapSmashCut = () => {
    const frame = useCurrentFrame();
    if (frame >= T.cut) {
      return __hf2.h(
        "div",
        { style: { width: 1920, height: 1080, position: "relative" } },
        __hf2.h(FakeDashboard, { variant: "A" }),
        __hf2.h(
          "div",
          { style: { position: "absolute", left: 464, top: 12 } },
          __hf2.h(Keycap, { size: 44, thick: 4, bright: 1 })
        )
      );
    }
    const breathY = frame < T.press ? -5 * Math.sin(2 * Math.PI * frame / T.press) : 0;
    const pressY = interpolate2(frame, [T.press, T.pressEnd], [0, 14], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const thick = interpolate2(frame, [T.press, T.pressEnd], [12, 3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const bright = interpolate2(frame, [T.press, T.pressEnd], [1, 0.9], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const ringOn = frame >= T.press && frame < T.ringFadeEnd;
    const ringD = interpolate2(frame, [T.press, T.ringGrowEnd], [90, 640], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    });
    const ringA = interpolate2(frame, [T.press, T.ringFadeEnd], [0.9, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const ringBorder = interpolate2(frame, [T.press, T.ringGrowEnd], [14, 3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    });
    const bgScale = interpolate2(frame, [T.pressEnd, T.cut], [1, 1.3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.in(Easing2.quad)
    });
    const bgRot = interpolate2(frame, [T.pressEnd, T.cut], [0, 1.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.in(Easing2.quad)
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
      __hf2.h(
        "div",
        { style: {
          width: 1920,
          height: 1080,
          position: "absolute",
          transform: `scale(${bgScale}) rotate(${bgRot}deg)`,
          transformOrigin: "50% 50%",
          background: G.bg
        } },
        ringOn && __hf2.h("div", { style: {
          position: "absolute",
          left: 960 - ringD / 2,
          top: 540 + 120 + pressY - ringD / 2,
          width: ringD,
          height: ringD,
          borderRadius: "50%",
          border: `${ringBorder}px solid #4a4a48`,
          opacity: ringA,
          boxSizing: "border-box"
        } }),
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            left: 960 - 120,
            top: 540 - 120,
            transform: `translateY(${breathY + pressY}px)`
          } },
          __hf2.h(Keycap, { size: 240, thick, bright })
        )
      ),
      frame >= T.pressEnd && FLIES.map((fly, i) => __hf2.h(FlyItem, { key: i, fly, i, frame }))
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = KeycapSmashCut;
})();
