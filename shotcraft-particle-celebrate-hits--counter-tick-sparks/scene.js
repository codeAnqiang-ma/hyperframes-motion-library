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

  // work/shotcraft-generation/translated/demos/data/particle-celebrate-hits/CounterTickSparks.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var AMBER = "#b45309";
  var TARGET = 12847;
  var COUNT_END = 78;
  var easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  var valueAt = (f) => Math.round(TARGET * easeOutCubic(Math.min(Math.max(f / COUNT_END, 0), 1)));
  var frac = (x) => x - Math.floor(x);
  var rnd = (i, salt) => frac(Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453);
  var TICKS = (() => {
    const out = [];
    let prev = 0;
    for (let f = 1; f <= COUNT_END; f++) {
      const v = valueAt(f);
      if (Math.floor(v / 1e3) > Math.floor(prev / 1e3))
        out.push({ f, big: false });
      prev = v;
    }
    out.push({ f: COUNT_END, big: true });
    return out;
  })();
  var SPARK_LIFE = 18;
  var GRAV = 0.9;
  var CounterTickSparks = () => {
    const frame = useCurrentFrame();
    const value = valueAt(frame);
    const popScale = 1 + 0.1 * interpolate2(frame, [COUNT_END, COUNT_END + 5, COUNT_END + 16], [0, 1, 0], {
      easing: Easing2.out(Easing2.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const TOP_Y = 452;
    const CX = 960;
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", top: 110, width: "100%", textAlign: "center" } },
        __hf2.h(TitleBlock, { text: "COUNTER TICK SPARKS", size: 72 })
      ),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          left: 560,
          top: 400,
          width: 800,
          height: 330,
          background: G.card,
          border: `2px solid ${G.border}`,
          borderRadius: 16,
          boxSizing: "border-box",
          boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 20
        } },
        __hf2.h("div", { style: { height: 14, width: 220, background: G.bar, borderRadius: 7 } }),
        __hf2.h("div", { style: {
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: 168,
          color: G.ink,
          letterSpacing: -3,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          transform: `scale(${popScale})`
        } }, value.toLocaleString("en-US")),
        __hf2.h("div", { style: { height: 10, width: 150, background: G.line, borderRadius: 5 } })
      ),
      TICKS.map((tick, t) => {
        const age = frame - tick.f;
        if (age <= 0 || age >= SPARK_LIFE)
          return null;
        const n = tick.big ? 20 : 6 + Math.floor(rnd(t, 21) * 5);
        return Array.from({ length: n }).map((_, i) => {
          const salt = t * 31 + i;
          const vy = -(9 + rnd(salt, 2) * 4);
          const vx = (rnd(salt, 3) - 0.5) * (tick.big ? 13 : 9);
          const x0 = CX + (rnd(salt, 4) - 0.5) * (tick.big ? 560 : 380);
          const x = x0 + vx * age;
          const y = TOP_Y + vy * age + 0.5 * GRAV * age * age;
          const life = 1 - age / SPARK_LIFE;
          const size = (tick.big ? 7 : 5.5) * (0.4 + 0.6 * life);
          return __hf2.h("div", { key: `${t}-${i}`, style: {
            position: "absolute",
            left: x,
            top: y,
            width: size,
            height: size,
            borderRadius: size / 2,
            background: AMBER,
            opacity: life,
            boxShadow: `0 0 ${6 * life}px ${AMBER}`
          } });
        });
      })
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = CounterTickSparks;
})();
