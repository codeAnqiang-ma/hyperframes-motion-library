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

  // work/shotcraft-generation/translated/demos/typography/typewriter-moves/TypewriterErrorRetype.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var TEXT1 = "just a dashboard";
  var KEEP = 5;
  var DEL = TEXT1.length - KEEP;
  var TEXT2 = "your command center";
  var T1 = 2;
  var PAUSE_START = T1 + (TEXT1.length - 1) * 2;
  var DS = PAUSE_START + 16;
  var RS = 68;
  var TYPE2_END = RS + (TEXT2.length - 1) * 1.5;
  var CURSOR_OFF = 115;
  var CHAR_W = 58;
  var cursorOn = (f) => {
    if (f >= CURSOR_OFF)
      return false;
    if (f >= TYPE2_END) {
      return Math.floor((f - TYPE2_END) / 5) % 2 === 0;
    }
    if (f >= DS)
      return true;
    if (f >= PAUSE_START) {
      return Math.floor((f - PAUSE_START) / 4) % 2 === 0;
    }
    return true;
  };
  var TypewriterErrorRetype = () => {
    const f = useCurrentFrame();
    const n1 = f < T1 ? 0 : Math.min(TEXT1.length, Math.floor((f - T1) / 2) + 1);
    const removed = f < DS ? 0 : Math.min(DEL, Math.floor((f - DS) / 1.5) + 1);
    const n2 = f < RS ? 0 : Math.min(TEXT2.length, Math.floor((f - RS) / 1.5) + 1);
    const shown = TEXT1.slice(0, Math.max(KEEP, n1 - removed)).slice(0, n1) + TEXT2.slice(0, n2);
    const chars = shown.split("");
    return __hf2.h(
      "div",
      { style: {
        width: 1920,
        height: 1080,
        background: G.bg,
        position: "relative"
      } },
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          left: 264,
          top: 490,
          display: "flex",
          alignItems: "center"
        } },
        chars.map((c, i) => __hf2.h("span", { key: i, style: {
          display: "inline-block",
          width: CHAR_W,
          textAlign: "center",
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: 96,
          fontWeight: 700,
          color: G.ink,
          lineHeight: 1.1
        } }, c === " " ? "\xA0" : c)),
        cursorOn(f) && __hf2.h("span", { style: {
          display: "inline-block",
          width: 7,
          height: 100,
          marginLeft: 4,
          background: G.ink
        } })
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = TypewriterErrorRetype;
})();
