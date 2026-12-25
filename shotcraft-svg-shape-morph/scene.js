(() => {
  // work/shotcraft-generation/translated/demos/_fixtures/Motion.js
  var __hf = window.HFNative;
  var { Fragment, AbsoluteFill, Img, staticFile, Freeze, Sequence, CameraMotionBlur } = __hf;
  var { interpolate, interpolateColors, spring, Easing } = window.HFFrameMath;
  var useCurrentFrame = __hf.getFrame;
  var useVideoConfig = __hf.getConfig;
  var E = {
    linear: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => t * (2 - t),
    inOutQuad: (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    inCubic: (t) => t * t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    outQuint: (t) => 1 - Math.pow(1 - t, 5),
    inQuart: (t) => t * t * t * t,
    outExpo: (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inExpo: (t) => t === 0 ? 0 : Math.pow(2, 10 * t - 10),
    outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    inBack: (t, s = 1.70158) => (s + 1) * t * t * t - s * t * t,
    outElastic: (t) => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
    spring: (t, bounce = 0.25) => {
      const w = 8 + 8 * (1 - bounce);
      return 1 - Math.exp(-6 * t) * Math.cos(w * t * bounce * 2.2);
    }
  };
  var lerp = (t, a, b) => a + (b - a) * t;
  var seg = (t, t0, t1, ease = E.linear) => ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  var useT = () => {
    const frame = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();
    return Math.min(1, frame / Math.max(1, durationInFrames - 1));
  };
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

  // work/shotcraft-generation/translated/demos/ui-entrance/svg-shape-morph/SvgShapeMorph.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var CX = 240;
  var CY = 138;
  var N = 140;
  var BASE = 76;
  var rA = (th) => BASE * (1 + 0.3 * Math.cos(th * 3) + 0.05 * Math.sin(th * 7 + 0.8));
  var rB = (th) => BASE * (1 + 0.26 * Math.sin(th * 5 + 1.2) + 0.06 * Math.cos(th * 2));
  var RAD_A = [];
  var RAD_B = [];
  for (let i = 0; i < N; i++) {
    const th = i / N * Math.PI * 2;
    RAD_A.push(rA(th));
    RAD_B.push(rB(th));
  }
  var build = (m) => {
    let d = "";
    for (let i = 0; i < N; i++) {
      const th = i / N * Math.PI * 2;
      const r = lerp(m, RAD_A[i], RAD_B[i]);
      const x = (CX + Math.cos(th) * r).toFixed(1);
      const y = (CY + Math.sin(th) * r).toFixed(1);
      d += (i ? "L" : "M") + x + "," + y;
    }
    return d + "Z";
  };
  var SvgShapeMorph = () => {
    const t = useT();
    const m1 = seg(t, 0.08, 0.42, E.inOutCubic);
    const m2 = seg(t, 0.58, 0.92, E.inOutCubic);
    const m = m1 - m2;
    const d = build(m);
    const hue = lerp(m, 185, 305);
    const breath = 1 + 0.045 * (Math.sin(m1 * Math.PI) + Math.sin(m2 * Math.PI));
    const rot = Math.sin(t * Math.PI * 2) * 4;
    return __hf2.h(
      DesignStage,
      { bg: "#0a0b10" },
      __hf2.h(
        "svg",
        { viewBox: "0 0 480 270", style: { position: "absolute", inset: 0, width: "100%", height: "100%", background: "#0a0b10" } },
        __hf2.h(
          "g",
          { transform: `translate(${CX},${CY}) scale(${breath}) rotate(${rot}) translate(${-CX},${-CY})` },
          __hf2.h("path", { d, fill: `hsla(${hue},80%,58%,.14)` }),
          __hf2.h("path", { d, fill: "none", strokeWidth: 2, strokeLinejoin: "round", stroke: `hsl(${hue},90%,66%)`, style: { filter: `drop-shadow(0 0 8px hsla(${hue},90%,60%,.4))` } })
        ),
        __hf2.h("text", { x: CX, y: 252, textAnchor: "middle", fill: "#929db9", opacity: 0.4 + 0.6 * Math.abs(m - 0.5) * 2, style: { font: '10px "SF Mono",Menlo,monospace', letterSpacing: "2px" } }, m > 0.5 ? "morphTo(shapeB)" : "morphTo(shapeA)")
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = SvgShapeMorph;
})();
