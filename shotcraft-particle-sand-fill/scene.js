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
  var TitleBlock = ({ text, size = 88 }) => __hf.h("div", { style: { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 800, fontSize: size, color: G.ink, letterSpacing: -1 } }, text);

  // work/shotcraft-generation/translated/demos/data/particle-sand-fill/ParticleSandFill.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var AMBER = "#b45309";
  var frac = (x) => x - Math.floor(x);
  var rnd = (i, salt) => frac(Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453);
  var CARD = { x: 460, y: 300, w: 1e3, h: 560 };
  var PLOT_BOTTOM = CARD.y + CARD.h - 70;
  var GRAIN = 14;
  var PER_LAYER = 9;
  var BAR_W = GRAIN * PER_LAYER;
  var DROP_FROM = 230;
  var GRAV = 1.6;
  var STAGGER = 6;
  var RATE = 0.28;
  var BARS = [
    { cx: CARD.x + 175, h: 238, label: "238" },
    { cx: CARD.x + 395, h: 336, label: "336" },
    { cx: CARD.x + 615, h: 182, label: "182" },
    { cx: CARD.x + 835, h: 294, label: "294" }
  ].map((b) => ({ ...b, layers: Math.round(b.h / GRAIN), n: Math.round(b.h / GRAIN) * PER_LAYER }));
  var fallTime = (dist) => Math.sqrt(2 * dist / GRAV);
  var departOf = (bar, i) => 8 + bar * STAGGER + i * RATE + rnd(i, bar * 7 + 1) * 1.5;
  var ParticleSandFill = () => {
    const frame = useCurrentFrame();
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", top: 110, width: "100%", textAlign: "center" } },
        __hf2.h(TitleBlock, { text: "PARTICLE SAND FILL", size: 72 })
      ),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          left: CARD.x,
          top: CARD.y,
          width: CARD.w,
          height: CARD.h,
          background: G.card,
          border: `2px solid ${G.border}`,
          borderRadius: 14,
          boxSizing: "border-box",
          padding: 28,
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
        } },
        __hf2.h("div", { style: { height: 14, width: 260, background: G.bar, borderRadius: 7 } }),
        __hf2.h("div", { style: { height: 10, width: 160, background: G.line, borderRadius: 5, marginTop: 10 } })
      ),
      __hf2.h("div", { style: { position: "absolute", left: CARD.x + 40, top: PLOT_BOTTOM, width: CARD.w - 80, height: 3, background: G.line } }),
      BARS.map((bar, b) => {
        const left = bar.cx - BAR_W / 2;
        const lastLand = departOf(b, bar.n - 1) + fallTime(DROP_FROM);
        const doneAt = lastLand + 7;
        const solidOp = interpolate2(frame, [doneAt, doneAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const labelScale = interpolate2(frame, [doneAt + 6, doneAt + 18], [0, 1], {
          easing: Easing2.out(Easing2.back(2.2)),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        });
        return __hf2.h(
          __hf2.Fragment,
          { key: b },
          solidOp > 0 && __hf2.h("div", { style: {
            position: "absolute",
            left,
            top: PLOT_BOTTOM - bar.h,
            width: BAR_W,
            height: bar.h,
            background: b === 1 ? AMBER : G.bar,
            borderRadius: "6px 6px 0 0",
            opacity: solidOp
          } }),
          labelScale > 0 && __hf2.h("div", { style: {
            position: "absolute",
            left: bar.cx - 70,
            top: PLOT_BOTTOM - bar.h - 62,
            width: 140,
            textAlign: "center",
            fontFamily: "Helvetica, Arial, sans-serif",
            fontWeight: 800,
            fontSize: 46,
            color: b === 1 ? AMBER : G.ink,
            transform: `scale(${labelScale})`
          } }, bar.label),
          solidOp < 1 && Array.from({ length: bar.n }).map((_, i) => {
            const depart = departOf(b, i);
            const age = frame - depart;
            if (age <= 0)
              return null;
            const layer = Math.floor(i / PER_LAYER);
            const col = i % PER_LAYER;
            const targetTop = PLOT_BOTTOM - (layer + 1) * GRAIN;
            const startTop = targetTop - DROP_FROM - rnd(i, b * 13 + 3) * 70;
            const dist = targetTop - startTop;
            const tLand = fallTime(dist);
            let top;
            if (age < tLand) {
              top = startTop + 0.5 * GRAV * age * age;
            } else {
              const ba = age - tLand;
              const bounce = ba < 6 ? Math.sin(ba / 6 * Math.PI) * GRAIN * 2 * 0.15 * (1 + rnd(i, b * 13 + 9)) : 0;
              top = targetTop - bounce;
            }
            const amber = b === 1 || rnd(i, b * 13 + 7) < 0.18;
            return __hf2.h("div", { key: i, style: {
              position: "absolute",
              left: left + col * GRAIN + 1,
              top,
              width: GRAIN - 2,
              height: GRAIN - 2,
              background: amber ? AMBER : G.mid,
              opacity: 1 - solidOp,
              borderRadius: 2
            } });
          })
        );
      })
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = ParticleSandFill;
})();
