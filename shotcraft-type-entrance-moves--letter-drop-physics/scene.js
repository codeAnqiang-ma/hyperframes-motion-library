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

  // work/shotcraft-generation/translated/demos/typography/type-entrance-moves/LetterDropPhysics.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var WORD = "GRAVITY";
  var SLOT_W = 150;
  var FONT = 140;
  var WORD_W = WORD.length * SLOT_W;
  var LEFT = (1920 - WORD_W) / 2;
  var REST_TOP = 452;
  var FLOOR_Y = REST_TOP + 152;
  var DROP = 720;
  var T_FALL = 24;
  var T_B1 = 16;
  var T_B2 = 8;
  var SNAP = 110;
  var SNAP_DUR = 6;
  var easeOutCubic = Easing2.out(Easing2.cubic);
  var clamp01 = (x) => Math.min(1, Math.max(0, x));
  var dropY = (t) => {
    if (t <= 0)
      return -DROP;
    if (t < T_FALL)
      return -DROP + DROP * (t / T_FALL) ** 2;
    if (t < T_FALL + T_B1) {
      const u = (t - T_FALL) / T_B1;
      return -DROP * 0.3 * 4 * u * (1 - u);
    }
    if (t < T_FALL + T_B1 + T_B2) {
      const u = (t - T_FALL - T_B1) / T_B2;
      return -DROP * 0.09 * 4 * u * (1 - u);
    }
    return 0;
  };
  var LetterDropPhysics = () => {
    const frame = useCurrentFrame();
    const snap = easeOutCubic(clamp01((frame - SNAP) / SNAP_DUR));
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, overflow: "hidden", position: "relative" } },
      __hf2.h("div", { style: { position: "absolute", left: LEFT - 60, top: FLOOR_Y, width: WORD_W + 120, height: 6, background: G.bar, borderRadius: 3 } }),
      WORD.split("").map((ch, i) => {
        const start = 10 + i * 5;
        const t = frame - start;
        const y = dropY(t);
        const tiltTarget = (h(i + 1) - 0.5) * 12;
        const landP = clamp01((t - T_FALL) / 6);
        const restJitter = (h(i + 11) - 0.5) * 10;
        const rot = tiltTarget * landP * (1 - snap);
        const jitter = restJitter * landP * (1 - snap);
        const scale = frame < SNAP ? 1 : 1 + 0.06 * (1 - snap);
        return __hf2.h("div", { key: i, style: {
          position: "absolute",
          left: LEFT + i * SLOT_W,
          top: REST_TOP,
          width: SLOT_W,
          height: FONT,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          transform: `translateY(${y + jitter}px) rotate(${rot}deg) scale(${scale})`,
          transformOrigin: "50% 100%",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: FONT,
          lineHeight: 1,
          color: G.ink
        } }, ch);
      })
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = LetterDropPhysics;
})();
