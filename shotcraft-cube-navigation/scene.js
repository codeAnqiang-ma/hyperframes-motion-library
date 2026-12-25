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
  var seg = (t, t0, t1, ease = E.linear) => ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  var rand = (seed) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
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

  // work/shotcraft-generation/translated/demos/transition/cube-navigation/CubeNavigation.js
  var __hf2 = window.HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = window.HFFrameMath;
  var CUBE_NAVIGATION_DURATION = 180;
  var S = 190;
  var H = S / 2;
  var FACES = [
    { n: "OVERVIEW", tr: `translateZ(${H}px)`, nm: [0, 0, 1], hue: 224, glyph: "\u25E7" },
    { n: "METRICS", tr: `rotateY(90deg) translateZ(${H}px)`, nm: [1, 0, 0], hue: 268, glyph: "\u25C6" },
    { n: "TIMELINE", tr: `rotateY(180deg) translateZ(${H}px)`, nm: [0, 0, -1], hue: 330, glyph: "\u25D4" },
    { n: "ASSETS", tr: `rotateY(-90deg) translateZ(${H}px)`, nm: [-1, 0, 0], hue: 190, glyph: "\u25A4" },
    { n: "SETTINGS", tr: `rotateX(90deg) translateZ(${H}px)`, nm: [0, -1, 0], hue: 154, glyph: "\u2699" },
    { n: "EXPORT", tr: `rotateX(-90deg) translateZ(${H}px)`, nm: [0, 1, 0], hue: 34, glyph: "\u21A5" }
  ];
  var CAM = [
    { rx: 0, ry: 0, d: 235 },
    { rx: -22, ry: -38, d: -130 },
    { rx: 0, ry: -90, d: 235 },
    { rx: -27, ry: -142, d: -130 },
    { rx: 0, ry: -180, d: 235 },
    { rx: -24, ry: -226, d: -95 }
  ];
  var WIN = [[0.1, 0.24], [0.3, 0.44], [0.5, 0.62], [0.66, 0.78], [0.84, 0.97]];
  var CAM_KEYS = ["rx", "ry", "d"];
  var acc = (t, base, kfs, ease) => {
    const out = { ...base };
    let prev = base;
    for (const kf of kfs) {
      const u = seg(t, kf.at[0], kf.at[1], ease);
      for (const k of CAM_KEYS)
        out[k] += u * (kf.to[k] - prev[k]);
      prev = kf.to;
    }
    return out;
  };
  var RAD = Math.PI / 180;
  var R_CRUSH = [
    [1, 0.23],
    [2, 0.12],
    [3, 0.033],
    [5, 0.025],
    [6, 5e-3],
    [8, 0]
  ];
  var rCrushAt = (f) => {
    if (f <= R_CRUSH[0][0])
      return R_CRUSH[0][1];
    for (let i = 0; i < R_CRUSH.length - 1; i++) {
      const [f0, v0] = R_CRUSH[i];
      const [f1, v1] = R_CRUSH[i + 1];
      if (f <= f1)
        return v0 + (f - f0) / (f1 - f0) * (v1 - v0);
    }
    return 0;
  };
  var CubeNavigation = () => {
    const t = useT();
    const rCrush = rCrushAt(t * (CUBE_NAVIGATION_DURATION - 1));
    const v = acc(t, CAM[0], WIN.map((w, i) => ({ at: w, to: CAM[i + 1] })), E.inOutCubic);
    const cy = Math.cos(v.ry * RAD), sy = Math.sin(v.ry * RAD);
    const cx = Math.cos(v.rx * RAD), sx = Math.sin(v.rx * RAD);
    return __hf2.h(
      DesignStage,
      { bg: "#000" },
      __hf2.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          background: "radial-gradient(110% 100% at 50% 10%,#171b2a,#07080e 72%)",
          perspective: 760,
          overflow: "hidden",
          // 开场整体淡入。按对照帧实测校准：原样片采集起点晚约 0.1 帧 +
          // x264 暗部量化把淡入首帧压得更暗，整个 ramp 后移 0.1/179 对齐
          opacity: seg(t - 0.1 / 179, 0, 0.08, E.outCubic)
        } },
        __hf2.h("div", { style: {
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 0,
          height: 0,
          transformStyle: "preserve-3d",
          transform: `translateZ(${v.d}px) rotateX(${v.rx}deg) rotateY(${v.ry}deg)`
        } }, FACES.map((f, i) => {
          const [nx, ny, nz] = f.nm;
          const z1 = -nx * sy + nz * cy, y1 = ny;
          const z2 = y1 * sx + z1 * cx;
          const lit = Math.max(0, z2);
          return __hf2.h(
            "div",
            { key: i, style: {
              position: "absolute",
              left: -H,
              top: -H,
              width: S,
              height: S,
              transform: f.tr,
              backfaceVisibility: "hidden",
              borderRadius: 6,
              overflow: "hidden",
              background: `linear-gradient(155deg,hsl(${f.hue},44%,26%),hsl(${f.hue},52%,12%))`,
              boxShadow: `inset 0 0 0 1px hsla(${f.hue},70%,70%,.4)`,
              filter: `brightness(${(0.5 + lit * 0.62).toFixed(3)}) saturate(${(0.8 + lit * 0.4).toFixed(2)})`
            } },
            __hf2.h("div", { style: {
              position: "absolute",
              left: 14,
              top: 13,
              font: "700 9px/1 -apple-system,sans-serif",
              letterSpacing: 2.4,
              color: `hsla(${f.hue},80%,82%,.95)`
            } }, f.n),
            Array.from({ length: 4 }, (_, k) => __hf2.h("div", { key: k, style: {
              position: "absolute",
              left: 14,
              top: 42 + k * 20,
              height: 9,
              borderRadius: 5,
              width: `${34 + rand(i * 9 + k) * 46}%`,
              background: `hsla(${f.hue},70%,72%,${0.5 - k * 0.09})`
            } })),
            __hf2.h("div", { style: {
              position: "absolute",
              right: 14,
              bottom: 12,
              fontSize: 30,
              lineHeight: 1,
              color: `hsla(${f.hue},85%,80%,.55)`
            } }, f.glyph)
          );
        })),
        rCrush > 0 && __hf2.h("div", { style: {
          position: "absolute",
          inset: 0,
          background: `rgb(${Math.round(255 * (1 - rCrush))},255,255)`,
          mixBlendMode: "multiply"
        } })
      )
    );
  };

  // work/shotcraft-generation/entry.js
  window.HFScene = CubeNavigation;
})();
