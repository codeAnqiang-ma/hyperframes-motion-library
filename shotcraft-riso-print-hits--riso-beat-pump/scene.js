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
  var TitleBlock = ({ text, size = 88 }) => __hf.h("div", { style: { fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 800, fontSize: size, color: G.ink, letterSpacing: -1 } }, text);

  // work/shotcraft-generation/translated/demos/effects/riso-print-hits/RisoBeatPump.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var HITS = [30, 54, 78, 102];
  var AMP = [4, 7, 11, 16];
  var PUMP_WIN = 14;
  var SPLIT_WIN = 12;
  var Plate = ({ color, dx, dy }) => __hf2.h(
    "div",
    { style: {
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transform: `translate(${dx}px, ${dy}px)`,
      mixBlendMode: "multiply"
    } },
    __hf2.h("div", { style: {
      fontFamily: "Helvetica, Arial, sans-serif",
      fontWeight: 800,
      fontSize: 160,
      color,
      letterSpacing: -1,
      whiteSpace: "nowrap"
    } }, "ON THE BEAT")
  );
  var RisoBeatPump = () => {
    const frame = useCurrentFrame();
    let beatIdx = -1;
    for (let i = 0; i < HITS.length; i++) {
      if (frame >= HITS[i])
        beatIdx = i;
    }
    const t = beatIdx >= 0 ? frame - HITS[beatIdx] : Infinity;
    const pump = t < PUMP_WIN ? 1 + 0.08 * Math.exp(-t / 3) : 1;
    const split = t < SPLIT_WIN;
    const m = split ? Math.cos(2 * Math.PI * t / 6) * Math.exp(-t / 3) : 0;
    const dx = beatIdx >= 0 ? AMP[beatIdx] * m : 0;
    const dy = dx * 0.45;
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
          position: "absolute",
          inset: 0,
          transform: `scale(${pump})`,
          transformOrigin: "center center"
        } },
        __hf2.h(
          "div",
          { style: { position: "absolute", left: 0, right: 0, top: 0, height: 660 } },
          !split && __hf2.h(
            "div",
            { style: {
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            } },
            __hf2.h(TitleBlock, { text: "ON THE BEAT", size: 160 })
          ),
          split && __hf2.h(
            __hf2.Fragment,
            null,
            __hf2.h(Plate, { color: G.mid, dx: -dx, dy }),
            __hf2.h(Plate, { color: G.ink, dx, dy: -dy })
          )
        ),
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            left: 0,
            right: 0,
            top: 660,
            display: "flex",
            justifyContent: "center",
            gap: 44
          } },
          __hf2.h(Card, { w: 330, h: 200, seed: 2 }),
          __hf2.h(Card, { w: 330, h: 200, seed: 5 }),
          __hf2.h(Card, { w: 330, h: 200, seed: 8 })
        ),
        __hf2.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: 950,
          display: "flex",
          justifyContent: "center",
          gap: 60
        } }, HITS.map((hit, i) => {
          const dt = frame - hit;
          const on = dt >= 0;
          const s = on && dt < 8 ? 1 + 0.8 * (1 - dt / 8) : 1;
          return __hf2.h("div", { key: i, style: {
            width: 22,
            height: 22,
            borderRadius: 11,
            background: on ? G.ink : G.bar,
            transform: `scale(${s})`
          } });
        }))
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = RisoBeatPump;
})();
