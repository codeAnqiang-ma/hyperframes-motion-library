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

  // work/shotcraft-generation/translated/demos/outro/edit-hook-moves/LogoStingButton.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var T = {
    shotAEnd: 24,
    // 0–24f 上一镜（B），f14–24 压暗到纯黑
    darkenStart: 14,
    blackEnd: 30,
    // 24–30f 黑场 6f
    logoInEnd: 40,
    // 30–40f LOGO 入场 10f
    holdEnd: 70,
    // 40–70f 定住 30f（观众以为结束）
    eggEnd: 82,
    // 70–82f 彩蛋硬切 12f
    total: 142
    // 82–142f 黑底 LOGO 真静止 60f
  };
  var LogoLockup = ({ opacity, scale }) => __hf2.h(
    "div",
    { style: {
      width: 1920,
      height: 1080,
      background: "#000",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    } },
    __hf2.h(
      "div",
      { style: {
        display: "flex",
        alignItems: "center",
        gap: 44,
        opacity,
        transform: `scale(${scale})`
      } },
      __hf2.h(
        "div",
        { style: {
          width: 120,
          height: 120,
          borderRadius: 28,
          background: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        } },
        __hf2.h("div", { style: { width: 44, height: 44, borderRadius: 12, background: "#000" } })
      ),
      __hf2.h("div", { style: {
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 800,
        fontSize: 90,
        color: "#fff",
        letterSpacing: 2
      } }, "ACME")
    )
  );
  var LogoStingButton = () => {
    const frame = useCurrentFrame();
    if (frame < T.shotAEnd) {
      const dark = interpolate2(frame, [T.darkenStart, T.shotAEnd - 1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing2.in(Easing2.cubic)
      });
      return __hf2.h(
        "div",
        { style: { width: 1920, height: 1080, background: "#000", position: "relative", overflow: "hidden" } },
        __hf2.h(FakeDashboard, { variant: "B" }),
        __hf2.h("div", { style: { position: "absolute", inset: 0, background: "#000", opacity: dark } })
      );
    }
    if (frame < T.blackEnd) {
      return __hf2.h("div", { style: { width: 1920, height: 1080, background: "#000" } });
    }
    if (frame >= T.holdEnd && frame < T.eggEnd) {
      const egg = frame - T.holdEnd;
      const tickOn = egg >= 4 && egg < 6;
      return __hf2.h(
        "div",
        { style: { width: 1920, height: 1080, background: "#ececea", position: "relative", overflow: "hidden" } },
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            inset: 0,
            // 2.4x 放大：把第 1 张卡片底部"按钮行"（头像圆+文字条）平移到画面中心
            // 原坐标 (839, 531)（第 2 列卡片底部头像圆+文字条）→ 屏幕中心 (960, 540)
            // 选中列卡片可把左侧深色 sidebar 完全推出画面，特写更纯粹
            transform: "translate(-1054px, -734px) scale(2.4)",
            transformOrigin: "0 0"
          } },
          __hf2.h(FakeDashboard, { variant: "A" })
        ),
        tickOn && __hf2.h(
          "div",
          { style: {
            position: "absolute",
            right: 90,
            bottom: 80,
            width: 56,
            height: 56,
            borderRadius: 28,
            background: "#2f2f2f",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          } },
          __hf2.h("div", { style: { width: 20, height: 20, borderRadius: 10, background: "#fff" } })
        )
      );
    }
    const opacity = interpolate2(frame, [T.blackEnd, T.logoInEnd], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    });
    const scale = interpolate2(frame, [T.blackEnd, T.logoInEnd], [0.96, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    });
    return __hf2.h(LogoLockup, { opacity, scale });
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = LogoStingButton;
})();
