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

  // work/shotcraft-generation/translated/demos/data/ring-diagram-annotation-reveal/RingDiagramAnnotationReveal.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame2 = __hf2.getFrame;
  var CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var p = (frame, start, end) => interpolate2(frame, [start, Math.max(start + 1, end)], [0, 1], {
    ...CLAMP,
    easing: Easing2.bezier(0.16, 1, 0.3, 1)
  });
  var TitleBlock = ({ frame, start, shade, index }) => {
    const k = p(frame, start, start + 8);
    const echo = interpolate2(frame, [start - 1, start, start + 2, start + 8], [0, 0.32, 0.32, 0], CLAMP);
    return __hf2.h(
      "div",
      { style: { position: "relative", width: 26, height: 34 } },
      __hf2.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: "#a7a7a4",
        opacity: echo,
        transform: `translateY(${interpolate2(k, [0, 1], [8, -4])}px)`
      } }),
      __hf2.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: shade,
        opacity: k,
        clipPath: `inset(${interpolate2(k, [0, 1], [100, 0])}% 0 0 0)`,
        transform: `translateY(${interpolate2(k, [0, 1], [9, 0])}px)`,
        display: "grid",
        placeItems: "center",
        color: index < 2 ? "#ffffff" : "#111111",
        fontFamily: "Arial, sans-serif",
        fontSize: 8,
        fontWeight: 800
      } }, index + 1)
    );
  };
  var RingDiagramAnnotationReveal = () => {
    const frame = useCurrentFrame2();
    const aperture = p(frame, 11, 50);
    const ringIn = p(frame, 18, 60);
    const coilsIn = p(frame, 30, 50);
    const arrowsIn = p(frame, 35, 50);
    const layout = p(frame, 90, 134);
    const label = p(frame, 114, 160);
    const definition = p(frame, 137, 143);
    const centerX = interpolate2(layout, [0, 1], [240, 154]);
    const scale = interpolate2(layout, [0, 1], [1, 0.84]);
    const rotate = interpolate2(frame, [29, 187], [0, 44.2], CLAMP);
    const apertureRadius = interpolate2(aperture, [0, 1], [540, 61]);
    const arrows = Array.from({ length: 12 }, (_, i) => {
      const a = (-90 + i * 30) * Math.PI / 180;
      const outer = 97;
      const inner = 72;
      return {
        x1: 240 + Math.cos(a) * outer,
        y1: 123 + Math.sin(a) * outer,
        x2: 240 + Math.cos(a) * inner,
        y2: 123 + Math.sin(a) * inner
      };
    });
    return __hf2.h(
      DesignStage,
      { bg: "#f7f7f5", raster: "zoom" },
      __hf2.h(
        "div",
        { style: { position: "absolute", inset: 0, overflow: "hidden", fontFamily: "Arial, sans-serif" } },
        __hf2.h("div", { style: {
          position: "absolute",
          inset: 0,
          background: "#c7c7c4",
          clipPath: `circle(${apertureRadius * scale}px at ${centerX}px 123px)`
        } }),
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            left: centerX,
            top: 123,
            width: 220,
            height: 220,
            transform: `translate(-50%,-50%) scale(${scale})`,
            transformOrigin: "50% 50%"
          } },
          __hf2.h("div", { style: {
            position: "absolute",
            left: 36,
            top: 36,
            width: 148,
            height: 148,
            borderRadius: "50%",
            border: "1px solid #8a8a87",
            opacity: ringIn,
            transform: `scale(${interpolate2(ringIn, [0, 1], [3.8, 1])})`
          } }),
          __hf2.h("div", { style: {
            position: "absolute",
            left: 8,
            top: 8,
            width: 204,
            height: 204,
            borderRadius: "50%",
            border: "7px dashed #999995",
            boxSizing: "border-box",
            opacity: coilsIn,
            transform: `rotate(${rotate}deg) scale(${interpolate2(coilsIn, [0, 1], [1.08, 1])})`
          } }),
          __hf2.h(
            "svg",
            { viewBox: "0 0 480 270", style: { position: "absolute", left: -130, top: -12, width: 480, height: 270 } },
            __hf2.h(
              "defs",
              null,
              __hf2.h(
                "marker",
                { id: "ring-arrow-head", markerWidth: "5", markerHeight: "5", refX: "4.5", refY: "2.5", orient: "auto" },
                __hf2.h("path", { d: "M0,0 L5,2.5 L0,5 Z", fill: "#303032" })
              )
            ),
            __hf2.h("g", { stroke: "#454548", strokeWidth: "0.75", markerEnd: "url(#ring-arrow-head)", opacity: arrowsIn }, arrows.map(({ x1, y1, x2, y2 }) => __hf2.h("line", { key: `${x1}-${y1}`, x1, y1, x2: interpolate2(arrowsIn, [0, 1], [x1, x2]), y2: interpolate2(arrowsIn, [0, 1], [y1, y2]) })))
          ),
          __hf2.h("div", { style: {
            position: "absolute",
            left: 57,
            top: 57,
            width: 106,
            height: 106,
            borderRadius: "50%",
            background: "#c7c7c4",
            display: "grid",
            placeItems: "start center",
            paddingTop: 28,
            boxSizing: "border-box",
            color: "#4b4b4e",
            fontSize: 8,
            fontWeight: 800,
            letterSpacing: 0.5
          } }, "CONTENT"),
          __hf2.h("div", { style: {
            position: "absolute",
            left: 79,
            top: 79,
            width: 62,
            height: 62,
            borderRadius: "50%",
            background: "#5b5b5e",
            display: "grid",
            placeItems: "center",
            color: "#fff",
            fontSize: 8,
            fontWeight: 800
          } }, "SUBJECT")
        ),
        __hf2.h("div", { style: { position: "absolute", left: 321, top: 93, display: "flex", gap: 1.5 } }, ["#59595c", "#69696c", "#858588", "#a7a7aa"].map((shade, i) => __hf2.h(TitleBlock, { key: shade, frame, start: 112 + i * 3, shade, index: i }))),
        __hf2.h("div", { style: {
          position: "absolute",
          left: 310,
          top: 132,
          width: 122,
          height: 16,
          background: "#929295",
          transformOrigin: "left center",
          transform: `scaleX(${label})`,
          opacity: label,
          display: "grid",
          placeItems: "center",
          color: "#202022",
          fontSize: 8,
          fontWeight: 800,
          letterSpacing: 0.8
        } }, "EXPLANATION"),
        __hf2.h("div", { style: {
          position: "absolute",
          left: 325,
          top: 154,
          width: 92,
          height: 15,
          background: "#d0d0cd",
          opacity: definition,
          transform: `translateY(${interpolate2(definition, [0, 1], [5, 0])}px)`,
          display: "grid",
          placeItems: "center",
          color: "#626265",
          fontSize: 8,
          fontWeight: 700
        } }, "SUPPORTING DETAIL")
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = RingDiagramAnnotationReveal;
})();
