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

  // work/shotcraft-generation/translated/demos/data/particle-celebrate-hits/ConfettiCrossfire.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var AMBER = "#b45309";
  var FIRE = 16;
  var DECAY = 0.9;
  var GRAV = 1.5;
  var frac = (x) => x - Math.floor(x);
  var rnd = (i, salt) => frac(Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453);
  var decaySum = (age) => (1 - Math.pow(DECAY, age)) / (1 - DECAY);
  var makeGun = (originDeg, saltBase) => Array.from({ length: 50 }).map((_, i) => {
    const ang = (originDeg + (rnd(i, saltBase) - 0.5) * 55) * Math.PI / 180;
    const speed = 70 + rnd(i, saltBase + 1) * 25;
    const grays = ["#6d6d6b", "#8f8f8d", "#4a4a48", "#b0b0ae"];
    return {
      vx: Math.cos(ang) * speed,
      vy: -Math.sin(ang) * speed,
      // 屏幕坐标向下为正，射向斜上
      w: 14 + rnd(i, saltBase + 2) * 12,
      h: 8 + rnd(i, saltBase + 3) * 8,
      spin: 8 + rnd(i, saltBase + 4) * 7,
      // 8–15°/f
      phase: rnd(i, saltBase + 5) * 360,
      amber: rnd(i, saltBase + 6) < 1 / 3,
      shade: grays[Math.floor(rnd(i, saltBase + 7) * 4)]
    };
  });
  var LEFT_GUN = makeGun(60, 3);
  var RIGHT_GUN = makeGun(120, 9);
  var LEFT_POS = { x: 140, y: 1040 };
  var RIGHT_POS = { x: 1780, y: 1040 };
  var ConfettiCrossfire = () => {
    const frame = useCurrentFrame();
    const age = frame - FIRE;
    const cardScale = interpolate2(frame, [0, 14], [0.6, 1], {
      easing: Easing2.out(Easing2.back(1.8)),
      extrapolateRight: "clamp"
    });
    const cardOp = interpolate2(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
    const renderGun = (gun, origin, keyBase) => gun.map((c, i) => {
      if (age <= 0)
        return null;
      const s = decaySum(age);
      const x = origin.x + c.vx * s;
      const gDisp = GRAV * (age - (DECAY - Math.pow(DECAY, age + 1)) / (1 - DECAY)) / (1 - DECAY);
      const y = origin.y + c.vy * s + gDisp;
      if (y > 1140 || x < -80 || x > 2e3)
        return null;
      const rot = c.phase + c.spin * age;
      return __hf2.h("div", { key: `${keyBase}${i}`, style: {
        position: "absolute",
        left: x,
        top: y,
        width: c.w,
        height: c.h,
        background: c.amber ? AMBER : c.shade,
        borderRadius: 2,
        // rotateX 造翻牌式 3D 翻转（宽度不变、高度压扁），再加平面 rotate
        transform: `rotate(${rot}deg) rotateX(${rot * 2.3}deg)`
      } });
    });
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative", overflow: "hidden" } },
      __hf2.h(
        "div",
        { style: { position: "absolute", top: 110, width: "100%", textAlign: "center" } },
        __hf2.h(TitleBlock, { text: "CONFETTI CROSSFIRE", size: 72 })
      ),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          left: 660,
          top: 400,
          width: 600,
          height: 320,
          background: G.card,
          border: `2px solid ${G.border}`,
          borderRadius: 16,
          boxSizing: "border-box",
          padding: 36,
          boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${cardScale})`,
          opacity: cardOp
        } },
        __hf2.h("div", { style: { height: 14, width: 220, background: G.bar, borderRadius: 7 } }),
        __hf2.h("div", { style: {
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 800,
          fontSize: 150,
          color: AMBER,
          letterSpacing: -3,
          lineHeight: 1.1,
          fontVariantNumeric: "tabular-nums"
        } }, "98.5%"),
        __hf2.h("div", { style: { height: 10, width: 150, background: G.line, borderRadius: 5 } })
      ),
      renderGun(LEFT_GUN, LEFT_POS, "L"),
      renderGun(RIGHT_GUN, RIGHT_POS, "R")
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = ConfettiCrossfire;
})();
