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

  // work/shotcraft-generation/translated/demos/ui-entrance/morph-from-primitive/MorphFromPrimitive.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var useCurrentFrame = __hf2.getFrame;
  var CX = 960;
  var CY = 540;
  var R = 130;
  var RECT_W = 520;
  var RECT_H = 300;
  var RECT_R = 20;
  var hw = RECT_W / 2;
  var hh = RECT_H / 2;
  var iw = hw - RECT_R;
  var ihh = hh - RECT_R;
  var KAPPA = 0.5522847498;
  var line = (from, to) => [
    from[0] + (to[0] - from[0]) / 3,
    from[1] + (to[1] - from[1]) / 3,
    from[0] + (to[0] - from[0]) * 2 / 3,
    from[1] + (to[1] - from[1]) * 2 / 3,
    to[0],
    to[1]
  ];
  var corner = (from, to, c) => [
    from[0] + KAPPA * (to[0] - c[0]),
    from[1] + KAPPA * (to[1] - c[1]),
    to[0] + KAPPA * (from[0] - c[0]),
    to[1] + KAPPA * (from[1] - c[1]),
    to[0],
    to[1]
  ];
  var rectAnchors = [
    [hw, -ihh],
    [hw, ihh],
    [iw, hh],
    [-iw, hh],
    [-hw, ihh],
    [-hw, -ihh],
    [-iw, -hh],
    [iw, -hh]
  ];
  var cornerCenters = [
    [iw, ihh],
    // A1→A2 右下
    [-iw, ihh],
    // A3→A4 左下
    [-iw, -ihh],
    // A5→A6 左上
    [iw, -ihh]
    // A7→A0 右上
  ];
  var rectShape = {
    start: rectAnchors[0],
    segs: [
      line(rectAnchors[0], rectAnchors[1]),
      corner(rectAnchors[1], rectAnchors[2], cornerCenters[0]),
      line(rectAnchors[2], rectAnchors[3]),
      corner(rectAnchors[3], rectAnchors[4], cornerCenters[1]),
      line(rectAnchors[4], rectAnchors[5]),
      corner(rectAnchors[5], rectAnchors[6], cornerCenters[2]),
      line(rectAnchors[6], rectAnchors[7]),
      corner(rectAnchors[7], rectAnchors[0], cornerCenters[3])
    ]
  };
  var angles = rectAnchors.map(([x, y]) => Math.atan2(y, x));
  var circAnchors = angles.map((a) => [
    R * Math.cos(a),
    R * Math.sin(a)
  ]);
  var arcSeg = (i) => {
    const a1 = angles[i];
    let a2 = angles[(i + 1) % 8];
    if (a2 <= a1)
      a2 += Math.PI * 2;
    const k = 4 / 3 * Math.tan((a2 - a1) / 4);
    const p1 = circAnchors[i];
    const p2 = circAnchors[(i + 1) % 8];
    return [
      p1[0] - k * R * Math.sin(a1),
      p1[1] + k * R * Math.cos(a1),
      p2[0] + k * R * Math.sin(a2 % (Math.PI * 2)),
      p2[1] - k * R * Math.cos(a2 % (Math.PI * 2)),
      p2[0],
      p2[1]
    ];
  };
  var circShape = {
    start: circAnchors[0],
    segs: [0, 1, 2, 3, 4, 5, 6, 7].map(arcSeg)
  };
  var lerp = (a, b, t) => a + (b - a) * t;
  var f2 = (n) => n.toFixed(2);
  var morphPath = (t) => {
    const sx = lerp(circShape.start[0], rectShape.start[0], t);
    const sy = lerp(circShape.start[1], rectShape.start[1], t);
    let d = `M ${f2(CX + sx)} ${f2(CY + sy)}`;
    for (let i = 0; i < 8; i++) {
      const a = circShape.segs[i];
      const b = rectShape.segs[i];
      const v = a.map((n, j) => lerp(n, b[j], t));
      d += ` C ${f2(CX + v[0])} ${f2(CY + v[1])} ${f2(CX + v[2])} ${f2(CY + v[3])} ${f2(CX + v[4])} ${f2(CY + v[5])}`;
    }
    return d + " Z";
  };
  var MorphFromPrimitive = () => {
    const frame = useCurrentFrame();
    const breath = interpolate2(frame, [10, 20, 30], [1, 1.12, 1], {
      easing: Easing2.inOut(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const t = interpolate2(frame, [30, 54], [0, 1], {
      easing: Easing2.inOut(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const contentOpacity = interpolate2(frame, [56, 68], [0, 1], {
      easing: Easing2.out(Easing2.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const d = morphPath(t);
    return __hf2.h(
      "div",
      { style: { width: 1920, height: 1080, background: G.bg, position: "relative" } },
      __hf2.h(
        "svg",
        { width: 1920, height: 1080, viewBox: "0 0 1920 1080", style: { position: "absolute", inset: 0 } },
        __hf2.h(
          "g",
          { transform: `translate(${CX} ${CY}) scale(${breath}) translate(${-CX} ${-CY})` },
          __hf2.h("path", { d, fill: "none", stroke: G.ink, strokeWidth: 3 })
        )
      ),
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          left: CX - RECT_W / 2,
          top: CY - RECT_H / 2,
          width: RECT_W,
          height: RECT_H,
          boxSizing: "border-box",
          padding: 36,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          opacity: contentOpacity
        } },
        __hf2.h("div", { style: { height: 26, width: "58%", background: G.bar, borderRadius: 13 } }),
        __hf2.h("div", { style: { height: 16, width: "86%", background: G.line, borderRadius: 8 } }),
        __hf2.h("div", { style: { height: 16, width: "72%", background: G.line, borderRadius: 8 } }),
        __hf2.h(
          "div",
          { style: { marginTop: "auto", display: "flex", gap: 14, alignItems: "center" } },
          __hf2.h("div", { style: { width: 40, height: 40, borderRadius: 20, background: G.mid } }),
          __hf2.h("div", { style: { height: 16, width: 120, background: G.line, borderRadius: 8 } })
        )
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = MorphFromPrimitive;
})();
