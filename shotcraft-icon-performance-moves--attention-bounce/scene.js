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

  // work/shotcraft-generation/translated/demos/effects/icon-performance-moves/AttentionBounce.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var AMBER = "#b45309";
  var ICON = 400;
  var GROUND = 940;
  var CX = 760;
  var JUMPS = [
    { start: 12, dur: 16, peak: 0.5 * ICON },
    { start: 30, dur: 18, peak: 0.75 * ICON },
    { start: 50, dur: 20, peak: 0.95 * ICON },
    { start: 72, dur: 24, peak: 1.2 * ICON }
  ];
  var AttentionBounce = () => {
    const f = useCurrentFrame();
    let y = 0;
    let squash = 0;
    let stretch = 0;
    JUMPS.forEach((j) => {
      const t = (f - j.start) / j.dur;
      if (t > 0 && t < 1) {
        y = j.peak * 4 * t * (1 - t);
        stretch = Math.abs(1 - 2 * t) * 0.14;
      }
      const land = j.start + j.dur;
      if (f >= land && f < land + 6) {
        squash = Math.max(squash, 1 - (f - land) / 6);
      }
    });
    if (f >= 9 && f < 12)
      squash = Math.max(squash, (f - 9) / 3 * 0.7);
    const sx = 1 + squash * 0.2 - stretch * 0.5;
    const sy = 1 - squash * 0.2 + stretch;
    const zoomT = interpolate2(f, [72, 88], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.inOut(Easing2.quad)
    });
    const zoom = 1 + 0.08 * zoomT;
    const dusts = [];
    JUMPS.forEach((j, ji) => {
      const land = j.start + j.dur;
      const life = (f - land) / 12;
      if (life <= 0 || life >= 1)
        return;
      for (let k = 0; k < 3; k++) {
        const seed = ji * 3 + k;
        const dir = k === 1 ? 0 : k === 0 ? -1 : 1;
        const spread = (60 + 40 * Math.abs(Math.sin(seed * 5.7))) * (ji + 2) * 0.45;
        const e = Easing2.out(Easing2.cubic)(life);
        dusts.push({
          x: CX + dir * (ICON * 0.42 + spread * e) + (dir === 0 ? 30 * Math.sin(seed * 3.1) * e : 0),
          y: GROUND - 14 - 46 * e * (0.6 + 0.5 * Math.abs(Math.sin(seed * 2.3))),
          r: 12 + 6 * Math.abs(Math.sin(seed * 4.9)) - 8 * life,
          op: (1 - life) * 0.8
        });
      }
    });
    const panelT = interpolate2(f, [98, 110], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.back(1.8))
    });
    const iconTop = GROUND - ICON - y;
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: {
          width: 1920,
          height: 1080,
          transform: `scale(${zoom})`,
          transformOrigin: `${CX}px ${GROUND - ICON / 2}px`,
          position: "relative"
        } },
        __hf2.h("div", { style: { position: "absolute", left: 120, top: GROUND, width: 1680, height: 8, background: G.bar, borderRadius: 4 } }),
        dusts.map((d, i) => __hf2.h("div", { key: i, style: {
          position: "absolute",
          left: d.x - d.r,
          top: d.y - d.r,
          width: d.r * 2,
          height: d.r * 2,
          borderRadius: d.r,
          background: G.mid,
          opacity: d.op
        } })),
        __hf2.h("div", { style: {
          position: "absolute",
          left: CX - ICON * 0.42 * (1 - y / (ICON * 2.4)),
          top: GROUND + 16,
          width: ICON * 0.84 * (1 - y / (ICON * 2.4)),
          height: 30,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.18)",
          filter: "blur(6px)",
          opacity: 1 - y / (ICON * 1.6) * 0.5
        } }),
        __hf2.h(
          "svg",
          { width: ICON, height: ICON, viewBox: "0 0 420 420", style: {
            position: "absolute",
            left: CX - ICON / 2,
            top: iconTop,
            transform: `scale(${sx}, ${sy})`,
            transformOrigin: "50% 100%"
          } },
          __hf2.h("rect", { x: 14, y: 14, width: 392, height: 392, rx: 88, fill: G.card, stroke: G.ink, strokeWidth: 18 }),
          __hf2.h("path", { d: "M 210 110 C 160 110 140 155 138 200 C 136 245 118 272 100 290 L 320 290 C 302 272 284 245 282 200 C 280 155 260 110 210 110 Z", fill: "none", stroke: G.ink, strokeWidth: 22, strokeLinejoin: "round" }),
          __hf2.h("circle", { cx: 210, cy: 322, r: 22, fill: AMBER })
        ),
        panelT > 0 && __hf2.h(
          "div",
          { style: {
            position: "absolute",
            left: CX + ICON / 2 + 60,
            top: GROUND - ICON - 40,
            transform: `scale(${panelT})`,
            transformOrigin: "left bottom",
            opacity: Math.min(1, panelT * 1.5)
          } },
          __hf2.h(Card, { w: 520, h: 330, seed: 4 }),
          __hf2.h("div", { style: {
            position: "absolute",
            top: -28,
            left: 24,
            padding: "10px 24px",
            borderRadius: 24,
            background: AMBER,
            color: "#fff",
            fontFamily: "Helvetica, Arial, sans-serif",
            fontWeight: 800,
            fontSize: 26
          } }, "New")
        )
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = AttentionBounce;
})();
