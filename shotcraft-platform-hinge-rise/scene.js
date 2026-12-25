(() => {
  // work/shotcraft-generation/translated/demos/_fixtures/Motion.js
  var __hf = window.HFNative;
  var { Fragment, AbsoluteFill, Img, staticFile, Freeze, Sequence, CameraMotionBlur } = __hf;
  var { interpolate, interpolateColors, spring, Easing } = window.HFFrameMath;
  var useCurrentFrame = __hf.getFrame;
  var useVideoConfig = __hf.getConfig;
  var DesignStage = ({ w = 480, h = 270, bg, raster = "scale", children }) => {
    const { width } = useVideoConfig();
    const scale = width / w;
    return __hf.h(
      AbsoluteFill,
      { style: { background: bg ?? "#000", overflow: "hidden" } },
      __hf.h("div", { style: {
        position: "absolute",
        left: 0,
        top: 0,
        width: w,
        height: h,
        overflow: "hidden",
        ...raster === "zoom" ? { zoom: scale } : { transform: `scale(${scale})`, transformOrigin: "top left" }
      } }, children)
    );
  };

  // work/shotcraft-generation/translated/demos/ui-entrance/platform-hinge-rise/PlatformHingeRise.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame2 = __hf2.getFrame;
  var CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var ease = (frame, start, end, from = 0, to = 1) => interpolate2(frame, [start, Math.max(start + 1, end)], [from, to], {
    ...CLAMP,
    easing: Easing2.bezier(0.16, 1, 0.3, 1)
  });
  var hingeEase = (frame, start, end) => interpolate2(frame, [start, Math.max(start + 1, end)], [0, 1], {
    ...CLAMP,
    easing: Easing2.bezier(0.4, 0, 0.2, 1)
  });
  var dampedWobble = (frame, start, duration, amplitude) => {
    if (frame <= start || frame >= start + duration)
      return 0;
    const p = (frame - start) / duration;
    return amplitude * Math.sin(p * Math.PI * 3) * Math.pow(1 - p, 2);
  };
  var SubjectPanel = ({ side, progress, wobble }) => {
    const isLeft = side === "left";
    const x = isLeft ? 165 : 249;
    const w = isLeft ? 92 : 78;
    const h = isLeft ? 72 : 59;
    const rise = isLeft ? 112 : 90;
    const startRotation = isLeft ? -18 : 18;
    return __hf2.h("div", { style: {
      position: "absolute",
      left: x,
      top: 108,
      width: w,
      height: h,
      clipPath: "polygon(8% 10%,92% 0,100% 100%,0 100%)",
      background: isLeft ? "#5f6064" : "#66676b",
      boxShadow: "0 10px 22px rgba(0,0,0,.12)",
      transformOrigin: isLeft ? "100% 100%" : "0% 100%",
      transform: `translateY(${interpolate2(progress, [0, 1], [rise, 0])}px) rotate(${interpolate2(progress, [0, 1], [startRotation, 0]) + wobble}deg)`,
      display: "grid",
      placeItems: "center",
      color: "#f7f7f5",
      fontFamily: "Arial, sans-serif",
      fontSize: 10,
      fontWeight: 800,
      letterSpacing: 1
    } }, "SUBJECT");
  };
  var PlatformHingeRise = () => {
    const frame = useCurrentFrame2();
    const platform = ease(frame, 0, 15, 0.012, 1);
    const context = ease(frame, 12, 32);
    const left = hingeEase(frame, 14, 30);
    const right = hingeEase(frame, 14, 30);
    const conclusion = ease(frame, 52, 74);
    const leftWobble = dampedWobble(frame, 30, 16, 1.5);
    const rightWobble = dampedWobble(frame, 31, 16, -1.2);
    return __hf2.h(
      DesignStage,
      { bg: "#f4f4f1", raster: "zoom" },
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          fontFamily: "Arial, sans-serif"
        } },
        __hf2.h("div", { style: {
          position: "absolute",
          left: 190,
          top: 65,
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: "#d2d2cf",
          opacity: context,
          transform: `translateY(${interpolate2(context, [0, 1], [18, 0])}px) scale(${interpolate2(context, [0, 1], [0.88, 1])})`,
          display: "grid",
          placeItems: "start center",
          paddingTop: 17,
          boxSizing: "border-box",
          color: "#77787a",
          fontSize: 9,
          fontWeight: 800,
          letterSpacing: 0.8
        } }, "CONTEXT"),
        __hf2.h("div", { style: {
          position: "absolute",
          left: 149,
          top: 174,
          width: 182,
          height: 16,
          clipPath: "polygon(5% 0,95% 0,100% 100%,0 100%)",
          background: "#92928f",
          transformOrigin: "50% 50%",
          transform: `scaleX(${platform})`
        } }),
        __hf2.h(
          "div",
          { style: { position: "absolute", inset: 0, clipPath: "inset(0 0 79px 0)" } },
          __hf2.h(SubjectPanel, { side: "left", progress: left, wobble: leftWobble }),
          __hf2.h(SubjectPanel, { side: "right", progress: right, wobble: rightWobble })
        ),
        __hf2.h("div", { style: {
          position: "absolute",
          left: 108,
          top: 205,
          width: 264,
          height: 74,
          clipPath: "polygon(18% 0,82% 0,100% 100%,0 100%)",
          background: "#d9d9d6",
          opacity: interpolate2(conclusion, [0, 0.18, 1], [0, 0.45, 1], CLAMP),
          transform: `translateY(${interpolate2(conclusion, [0, 1], [96, 0])}px)`,
          display: "grid",
          placeItems: "start center",
          paddingTop: 19,
          boxSizing: "border-box",
          color: "#4f5053",
          fontSize: 20,
          fontWeight: 850,
          letterSpacing: 1.8
        } }, "OUTCOME")
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = PlatformHingeRise;
})();
