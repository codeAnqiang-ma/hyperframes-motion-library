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

  // work/shotcraft-generation/translated/demos/typography/type-entrance-moves/ScrambleDecode.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var TEXT = "DECODE SPEED";
  var CHARSET = "ABCDEF0123456789#$%&";
  var LOCK_START = 20;
  var LOCK_STEP = 6;
  var FLASH_LEN = 2;
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var ScrambleDecode = () => {
    const frame = useCurrentFrame();
    const chars = TEXT.split("");
    const lockedCount = chars.filter((c, i) => c === " " || frame >= LOCK_START + i * LOCK_STEP).length;
    const allLocked = lockedCount === chars.length;
    return __hf2.h(
      "div",
      { style: {
        width: 1920,
        height: 1080,
        background: G.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 48
      } },
      __hf2.h("div", { style: {
        fontFamily: "ui-monospace, Menlo, Monaco, monospace",
        fontWeight: 800,
        fontSize: 120,
        letterSpacing: 2,
        display: "flex"
      } }, chars.map((ch, i) => {
        if (ch === " ") {
          return __hf2.h("span", { key: i, style: { display: "inline-block", width: "0.7em" } });
        }
        const lockFrame = LOCK_START + i * LOCK_STEP;
        const locked = frame >= lockFrame;
        const flashing = locked && frame < lockFrame + FLASH_LEN;
        const tick = Math.floor(frame / 2);
        const scrambleChar = CHARSET[Math.floor(h(i * 101 + tick * 7 + 13) * CHARSET.length)];
        const shown = locked ? ch : scrambleChar;
        return __hf2.h("span", { key: i, style: {
          display: "inline-block",
          width: "1ch",
          textAlign: "center",
          color: flashing ? G.card : locked ? G.ink : G.mid,
          background: flashing ? G.ink : "transparent"
        } }, shown);
      })),
      __hf2.h(
        "div",
        { style: { width: 900, height: 10, background: G.line, borderRadius: 5, overflow: "hidden" } },
        __hf2.h("div", { style: {
          width: `${lockedCount / chars.length * 100}%`,
          height: "100%",
          background: allLocked ? G.ink : G.mid,
          borderRadius: 5
        } })
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = ScrambleDecode;
})();
