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

  // work/shotcraft-generation/translated/demos/interaction/input-trigger-moves/CursorPerformancePunchIn.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var T = {
    cursorInEnd: 30,
    // 0–30f 光标贝塞尔滑入（f24 过冲峰值，f24–30 拐回落定）
    click: 40,
    // 30–40f 悬停响应 10f；f40 点击
    punchEnd: 52,
    // 40–52f 推近 1→1.4（out-cubic）
    holdEnd: 72,
    // 52–72f 停 20f
    backEnd: 90,
    // 72–90f 缓退回 1.0（inOut-cubic）
    total: 150
    // 90–150f 真静止 60f
  };
  var BTN = { x: 1560, y: 130, w: 200, h: 64 };
  var CLICK = { x: 1665, y: 168 };
  var P0 = { x: 180, y: 1e3 };
  var P1 = { x: 820, y: 1075 };
  var P2 = { x: 1795, y: 560 };
  var P3 = { x: CLICK.x, y: CLICK.y };
  var bez = (t) => {
    const u = 1 - t;
    return {
      x: u * u * u * P0.x + 3 * u * u * t * P1.x + 3 * u * t * t * P2.x + t * t * t * P3.x,
      y: u * u * u * P0.y + 3 * u * u * t * P1.y + 3 * u * t * t * P2.y + t * t * t * P3.y
    };
  };
  var Cursor = ({ x, y }) => __hf2.h(
    "svg",
    { width: 48, height: 48, viewBox: "0 0 28 28", style: {
      position: "absolute",
      left: x - 3.4,
      top: y - 1.7,
      filter: "drop-shadow(0 4px 7px rgba(0,0,0,0.4))"
    } },
    __hf2.h("path", { d: "M2 1 L2 23 L8 17.5 L11.5 25 L15.5 23.2 L12 15.8 L20 15 Z", fill: "#ffffff", stroke: "#2f2f2f", strokeWidth: 1.6, strokeLinejoin: "round" })
  );
  var CursorPerformancePunchIn = () => {
    const frame = useCurrentFrame();
    const t = frame < 24 ? interpolate2(frame, [0, 24], [0, 1.05], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    }) : interpolate2(frame, [24, T.cursorInEnd], [1.05, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.inOut(Easing2.quad)
    });
    const cur = bez(t);
    const dip = interpolate2(frame, [T.click, T.click + 2, T.click + 6], [0, 3, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const lift = interpolate2(frame, [T.cursorInEnd, T.cursorInEnd + 4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const c = Math.round(47 + 38 * lift);
    const hoverScale = 1 + 0.05 * lift;
    const press = interpolate2(frame, [T.click, T.click + 2, T.click + 6], [1, 0.94, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const zoom = frame < T.holdEnd ? interpolate2(frame, [T.click, T.punchEnd], [1, 1.4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    }) : interpolate2(frame, [T.holdEnd, T.backEnd], [1.4, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.inOut(Easing2.cubic)
    });
    const rippleAlive = frame >= T.click && frame < T.click + 26;
    const rippleD = interpolate2(frame, [T.click, T.click + 22], [60, 380], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.cubic)
    });
    const rippleOp = interpolate2(frame, [T.click, T.click + 26], [0.9, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const rippleBw = interpolate2(frame, [T.click, T.click + 22], [9, 3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, overflow: "hidden", position: "relative" } },
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          transform: `scale(${zoom})`,
          transformOrigin: `${CLICK.x}px ${CLICK.y}px`
        } },
        __hf2.h(FakeDashboard, { variant: "A" }),
        __hf2.h("div", { style: {
          position: "absolute",
          left: BTN.x,
          top: BTN.y,
          width: BTN.w,
          height: BTN.h,
          borderRadius: 14,
          background: `rgb(${c},${c},${c - 2})`,
          boxShadow: "0 6px 18px rgba(0,0,0,0.28)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${hoverScale * press})`,
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 700,
          fontSize: 27,
          color: "#ffffff",
          letterSpacing: 0.5
        } }, "Deploy"),
        rippleAlive && __hf2.h("div", { style: {
          position: "absolute",
          left: CLICK.x - rippleD / 2,
          top: CLICK.y - rippleD / 2,
          width: rippleD,
          height: rippleD,
          borderRadius: "50%",
          border: `${rippleBw}px solid ${G.ink}`,
          opacity: rippleOp
        } }),
        __hf2.h(Cursor, { x: cur.x, y: cur.y + dip })
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = CursorPerformancePunchIn;
})();
