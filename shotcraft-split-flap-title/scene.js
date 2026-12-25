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

  // work/shotcraft-generation/translated/demos/typography/split-flap-title/SplitFlapFlip.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var TEXT = "SHIP FASTER";
  var CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&";
  var START = 22;
  var STAGGER = 4;
  var FLIP = 5;
  var NFLIP = 3;
  var CELL_W = 118;
  var CELL_H = 156;
  var rnd = (a) => {
    const x = Math.sin(a * 127.3) * 43758.5453;
    return x - Math.floor(x);
  };
  var garble = (i, k) => CHARSET[Math.floor(rnd(i * 7.13 + k * 3.71 + 1) * CHARSET.length)];
  var FLAP_BG = "#262624";
  var FLAP_INK = "#f4f4f2";
  var Half = ({ ch, part }) => __hf2.h(
    "div",
    { style: {
      position: "absolute",
      left: 0,
      top: part === "top" ? 0 : CELL_H / 2,
      width: CELL_W,
      height: CELL_H / 2,
      overflow: "hidden",
      background: FLAP_BG,
      borderRadius: part === "top" ? "10px 10px 0 0" : "0 0 10px 10px"
    } },
    __hf2.h("div", { style: {
      position: "absolute",
      left: 0,
      top: part === "top" ? 0 : -CELL_H / 2,
      width: CELL_W,
      height: CELL_H,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Helvetica, Arial, sans-serif",
      fontWeight: 800,
      fontSize: 100,
      color: FLAP_INK
    } }, ch)
  );
  var FlapCell = ({ target, i, frame }) => {
    const seq = [garble(i, 0), garble(i, 1), garble(i, 2), target];
    const local = frame - (START + i * STAGGER);
    const done = local >= NFLIP * FLIP;
    const clickY = done ? interpolate2(local, [15, 17, 19, 22], [0, 6, -1.5, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.quad)
    }) : 0;
    let topCh = seq[0];
    let bottomCh = seq[0];
    let flap = null;
    if (done) {
      topCh = target;
      bottomCh = target;
    } else if (local > 0) {
      const k = Math.min(NFLIP - 1, Math.floor(local / FLIP));
      const from = seq[k];
      const to = seq[k + 1];
      const p = Easing2.in(Easing2.quad)((local - k * FLIP) / FLIP);
      topCh = to;
      bottomCh = from;
      if (p < 0.5) {
        const deg = p * 2 * 90;
        flap = __hf2.h(
          "div",
          { style: {
            position: "absolute",
            inset: 0,
            transform: `rotateX(${-deg}deg)`,
            transformOrigin: `center ${CELL_H / 2}px`,
            backfaceVisibility: "hidden",
            filter: `brightness(${1 - p * 2 * 0.45})`,
            zIndex: 2
          } },
          __hf2.h(Half, { ch: from, part: "top" })
        );
      } else {
        const deg = 90 - (p - 0.5) * 2 * 90;
        flap = __hf2.h(
          "div",
          { style: {
            position: "absolute",
            inset: 0,
            transform: `rotateX(${deg}deg)`,
            transformOrigin: `center ${CELL_H / 2}px`,
            backfaceVisibility: "hidden",
            filter: `brightness(${0.55 + (p - 0.5) * 2 * 0.45})`,
            zIndex: 2
          } },
          __hf2.h(Half, { ch: to, part: "bottom" })
        );
      }
    }
    return __hf2.h(
      "div",
      { style: {
        position: "relative",
        width: CELL_W,
        height: CELL_H,
        transform: `translateY(${clickY}px)`,
        perspective: 420,
        borderRadius: 10,
        boxShadow: "0 6px 18px rgba(0,0,0,0.3)"
      } },
      __hf2.h(Half, { ch: topCh, part: "top" }),
      __hf2.h(Half, { ch: bottomCh, part: "bottom" }),
      flap,
      __hf2.h("div", { style: {
        position: "absolute",
        left: 0,
        top: CELL_H / 2 - 2,
        width: CELL_W,
        height: 4,
        background: "#141412",
        zIndex: 3
      } })
    );
  };
  var SplitFlapFlip = () => {
    const frame = useCurrentFrame();
    let letterIdx = 0;
    return __hf2.h(
      AbsoluteFill2,
      { style: { background: G.bg, overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", inset: 0, opacity: 0.3, filter: "saturate(0.8)" } },
        __hf2.h(FakeDashboard, { variant: "A" })
      ),
      __hf2.h(
        AbsoluteFill2,
        { style: { alignItems: "center", justifyContent: "center" } },
        __hf2.h("div", { style: { display: "flex", gap: 12, alignItems: "center" } }, TEXT.split("").map((ch, idx) => {
          if (ch === " ") {
            return __hf2.h("div", { key: idx, style: { width: 52 } });
          }
          const i = letterIdx++;
          return __hf2.h(FlapCell, { key: idx, target: ch, i, frame });
        }))
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = SplitFlapFlip;
})();
