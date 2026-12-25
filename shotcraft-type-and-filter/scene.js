(() => {
  var __hf = window.HFNative;
  var React = __hf.React;
  var AbsoluteFill = __hf.AbsoluteFill;
  var Img = __hf.Img;
  var interpolate = window.HFFrameMath.interpolate;
  var staticFile = __hf.staticFile;
  var useCurrentFrame = __hf.getFrame;
  var Easing = window.HFFrameMath.Easing;
  var lerp = (a, b, t) => a + (b - a) * t;
  var PageCam2D = ({ src, pageH, keys, children, bg = "#faf7f2", blur = 0, ease = Easing.bezier(0.33, 0, 0.15, 1) }) => {
    const frame = useCurrentFrame();
    let a = keys[0];
    let b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (frame >= keys[i].frame && frame <= keys[i + 1].frame) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
    }
    const t = a.frame === b.frame ? 1 : interpolate(frame, [a.frame, b.frame], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease
    });
    const cx = lerp(a.cx, b.cx, t);
    const cy = lerp(a.cy, b.cy, t);
    const zoom = lerp(a.zoom, b.zoom, t);
    const rotX = lerp(a.rotX ?? 0, b.rotX ?? 0, t);
    const rotY = lerp(a.rotY ?? 0, b.rotY ?? 0, t);
    const rotZ = lerp(a.rotZ ?? 0, b.rotZ ?? 0, t);
    const persp = lerp(a.persp ?? 1400, b.persp ?? 1400, t);
    const has3D = keys.some((k) => k.rotX !== void 0 || k.rotY !== void 0 || k.rotZ !== void 0 || k.persp !== void 0);
    if (!has3D) {
      return __hf.h(
        AbsoluteFill,
        { style: { overflow: "hidden", backgroundColor: bg } },
        __hf.h(
          "div",
          { style: {
            position: "absolute",
            width: 1920,
            height: pageH,
            transform: `translate(${960 - cx * zoom}px, ${540 - cy * zoom}px) scale(${zoom})`,
            transformOrigin: "0 0",
            filter: blur > 0 ? `blur(${blur}px)` : void 0
          } },
          __hf.h(Img, { src: staticFile(src), style: { position: "absolute", width: 1920, height: pageH } }),
          children
        )
      );
    }
    return __hf.h(
      AbsoluteFill,
      { style: { overflow: "hidden", backgroundColor: bg } },
      __hf.h(
        "div",
        { style: {
          position: "absolute",
          inset: 0,
          perspective: `${persp * zoom}px`,
          perspectiveOrigin: "960px 540px"
        } },
        __hf.h(
          "div",
          { style: {
            position: "absolute",
            width: 1920,
            height: pageH,
            zoom,
            transform: `translate(${960 / zoom - cx}px, ${540 / zoom - cy}px) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
            transformOrigin: `${cx}px ${cy}px`,
            transformStyle: "preserve-3d",
            filter: blur > 0 ? `blur(${blur}px)` : void 0
          } },
          __hf.h(Img, { src: staticFile(src), style: { position: "absolute", width: 1920, height: pageH } }),
          children
        )
      )
    );
  };

  var __hf2 = window.HFNative;
  var React2 = __hf2.React;
  var useCurrentFrame2 = __hf2.getFrame;
  var clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var bezier = (x1, y1, x2, y2) => {
    if (x1 === y1 && x2 === y2)
      return (t) => clamp01(t);
    const ax = 1 - 3 * x2 + 3 * x1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
    const ay = 1 - 3 * y2 + 3 * y1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
    const sx = (u) => ((ax * u + bx) * u + cx) * u;
    const sy = (u) => ((ay * u + by) * u + cy) * u;
    const dx = (u) => (3 * ax * u + 2 * bx) * u + cx;
    const solve = (x) => {
      let u = x;
      for (let i = 0; i < 8; i++) {
        const err = sx(u) - x;
        if (Math.abs(err) < 1e-7)
          return u;
        const d = dx(u);
        if (Math.abs(d) < 1e-6)
          break;
        u -= err / d;
      }
      let lo = 0, hi = 1;
      u = x;
      for (let i = 0; i < 40; i++) {
        const v = sx(u);
        if (Math.abs(v - x) < 1e-7)
          break;
        if (v < x)
          lo = u;
        else
          hi = u;
        u = (lo + hi) / 2;
      }
      return u;
    };
    return (t) => t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t));
  };
  var EASE = {
    snappy: bezier(0.16, 1, 0.3, 1),
    // 强 ease-out（≈ expo-out）：入场、急推落定
    out: bezier(0.22, 1, 0.36, 1),
    // 柔一点的 ease-out（≈ quint-out）：次要元素入场、跟随
    smooth: bezier(0.65, 0, 0.35, 1),
    // 对称 in-out：换位、相机平移
    swift: bezier(0.4, 0, 0.2, 1),
    // 不对称 in-out（起步稍快、落点很软）：通用位移
    exit: bezier(0.7, 0, 0.84, 0),
    // 强 ease-in（≈ quart-in）：出场、甩出画外
    anticip: bezier(0.5, -0.32, 0.25, 1),
    // 先反向回拉 ~5% 再冲出：大动作前的预备
    overshoot: bezier(0.34, 1.45, 0.64, 1),
    // 冲过头 ~8% 再回落：弹出、落座
    linear: (t) => clamp01(t)
  };
  var velocity = (f, frame) => f(frame + 0.5) - f(frame - 0.5);
  var SpeedBlur = ({ vx, vy = 0, amount = 0.45, max = 36, children, style }) => {
    const rid = React2.useId().replace(/[^a-zA-Z0-9]/g, "");
    const speed = Math.hypot(vx, vy);
    const sd = Math.min(max, speed * amount);
    const fill = { position: "absolute", inset: 0 };
    if (sd < 0.35)
      return __hf2.h("div", { style: { ...fill, ...style } }, children);
    const deg = Math.atan2(vy, vx) * 180 / Math.PI;
    const id = `speedblur-${rid}`;
    return __hf2.h(
      "div",
      { style: { ...fill, ...style } },
      __hf2.h(
        "svg",
        { width: 0, height: 0, style: { position: "absolute" }, "aria-hidden": true },
        __hf2.h(
          "filter",
          { id, x: "-50%", y: "-50%", width: "200%", height: "200%", colorInterpolationFilters: "sRGB" },
          __hf2.h("feGaussianBlur", { stdDeviation: `${sd.toFixed(2)} 0`, edgeMode: "none" })
        )
      ),
      __hf2.h(
        "div",
        { style: { ...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})` } },
        __hf2.h("div", { style: { ...fill, transform: `rotate(${-deg}deg)` } }, children)
      )
    );
  };

  var live_layout_default = {
    pageW: 1920,
    projects: {
      pageH: 1746,
      header: {
        x: 0,
        y: 0,
        w: 1920,
        h: 61
      },
      cards: [
        {
          file: "card1.png",
          x: 408,
          y: 247,
          w: 357.328125,
          h: 288,
          title: "Self-healing CI triage router"
        },
        {
          file: "card2.png",
          x: 781.328125,
          y: 247,
          w: 357.328125,
          h: 288,
          title: "Screenshot-grounded retrieval agents"
        },
        {
          file: "card3.png",
          x: 408,
          y: 616,
          w: 357.328125,
          h: 312,
          title: "On-device continual tuning PoC"
        },
        {
          file: "card4.png",
          x: 781.328125,
          y: 616,
          w: 357.328125,
          h: 312,
          title: "Confidence-routed model cascade"
        },
        {
          file: "card5.png",
          x: 1154.65625,
          y: 616,
          w: 357.34375,
          h: 312,
          title: "Tabular foundation probes"
        },
        {
          file: "card6.png",
          x: 408,
          y: 1009,
          w: 357.328125,
          h: 312,
          title: "Sensor drift early-warning"
        },
        {
          file: "card7.png",
          x: 781.328125,
          y: 1009,
          w: 357.328125,
          h: 312,
          title: "Dialect-robust speech recognition"
        },
        {
          file: "card8.png",
          x: 1154.65625,
          y: 1009,
          w: 357.34375,
          h: 312,
          title: "Warehouse re-ID robustness"
        },
        {
          file: "card9.png",
          x: 408,
          y: 1402,
          w: 357.328125,
          h: 312,
          title: "nano-lab: automated research loop"
        },
        {
          file: "card10.png",
          x: 781.328125,
          y: 1402,
          w: 357.328125,
          h: 312,
          title: "Long-horizon coding arena"
        }
      ],
      sections: [
        {
          text: "全部项目",
          x: 408,
          y: 93,
          w: 51.84375,
          h: 16
        },
        {
          text: "Agents & Dev Tools",
          x: 408,
          y: 206,
          w: 149.5625,
          h: 16
        },
        {
          text: "Efficient Models",
          x: 408,
          y: 575,
          w: 130.046875,
          h: 16
        },
        {
          text: "Perception & Sensing",
          x: 408,
          y: 968,
          w: 163.953125,
          h: 16
        },
        {
          text: "Research Infra",
          x: 408,
          y: 1361,
          w: 116.84375,
          h: 16
        }
      ]
    },
    detail: {
      pageH: 1172,
      rows: [
        {
          x: 408,
          y: 666,
          w: 1104,
          h: 94.5
        },
        {
          x: 408,
          y: 760.5,
          w: 1104,
          h: 95
        },
        {
          x: 408,
          y: 855.5,
          w: 1104,
          h: 95
        },
        {
          x: 408,
          y: 950.5,
          w: 1104,
          h: 95
        },
        {
          x: 408,
          y: 1045.5,
          w: 1104,
          h: 94.5
        }
      ],
      expPageH: 6857
    },
    float: [
      {
        file: "float-filter.png",
        x: 1436,
        y: 130,
        w: 76,
        h: 44
      },
      {
        file: "float-search.png",
        x: 408,
        y: 130,
        w: 1016,
        h: 44
      },
      {
        file: "float-section.png",
        x: 408,
        y: 206,
        w: 149.5625,
        h: 16
      },
      {
        file: "float-stats.png",
        x: 429,
        y: 388,
        w: 315.328125,
        h: 56
      }
    ],
    wbr: {
      pageH: 1080,
      blocks: [
        {
          x: 576,
          y: 189,
          w: 328.578125,
          h: 28,
          tag: "h1"
        },
        {
          x: 576,
          y: 242.1875,
          w: 167,
          h: 23,
          tag: "h2"
        },
        {
          x: 598.390625,
          y: 277.21875,
          w: 665.609375,
          h: 54.375,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 337.984375,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 576,
          y: 383.5625,
          w: 26.609375,
          h: 23,
          tag: "h2"
        },
        {
          x: 598.390625,
          y: 418.59375,
          w: 665.609375,
          h: 54.375,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 479.359375,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 512.9375,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 576,
          y: 558.515625,
          w: 55.96875,
          h: 23,
          tag: "h2"
        },
        {
          x: 598.390625,
          y: 593.546875,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 627.125,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 660.703125,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 576,
          y: 706.28125,
          w: 38.125,
          h: 23,
          tag: "h2"
        },
        {
          x: 598.390625,
          y: 741.3125,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 774.890625,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 808.46875,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 576,
          y: 854.046875,
          w: 44.953125,
          h: 23,
          tag: "h2"
        },
        {
          x: 598.390625,
          y: 889.078125,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 922.65625,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        },
        {
          x: 598.390625,
          y: 956.234375,
          w: 665.609375,
          h: 27.1875,
          tag: "li"
        }
      ],
      leftRail: {
        x: 0,
        y: 61,
        w: 208,
        h: 1019
      },
      rightRail: {
        x: 1632,
        y: 61,
        w: 288,
        h: 1019
      }
    },
    papers: {
      pageH: 1489,
      cards: [
        {
          x: 408,
          y: 214,
          w: 1104,
          h: 224.5
        },
        {
          x: 408,
          y: 454.5,
          w: 1104,
          h: 224.5
        },
        {
          x: 408,
          y: 695,
          w: 1104,
          h: 224.5
        },
        {
          x: 408,
          y: 935.5,
          w: 1104,
          h: 224.5
        },
        {
          x: 408,
          y: 1176,
          w: 1104,
          h: 224.5
        }
      ]
    }
  };

  var __hf3 = window.HFNative;
  var AbsoluteFill2 = __hf3.AbsoluteFill;
  var Img2 = __hf3.Img;
  var interpolate2 = window.HFFrameMath.interpolate;
  var staticFile2 = __hf3.staticFile;
  var useCurrentFrame3 = __hf3.getFrame;
  var Easing2 = window.HFFrameMath.Easing;
  var TYPE_AND_FILTER_DURATION = 73;
  var PAGE_H = live_layout_default.projects.pageH;
  var cards = live_layout_default.projects.cards;
  var PAPER = "#f9f6f1";
  var FIELD = "#fefcf9";
  var AMBER = "oklch(58% 0.13 65)";
  var AMBER_RGB = "176,116,40";
  var QUERY = "nano-lab";
  var TYPE_START = 10;
  var FILTER_START = 42;
  var CLICK = 58;
  var SEARCH = { x: 408, y: 130, w: 1016, h: 44 };
  var NANO_TITLE = "nano-lab";
  var nanoIdx = cards.findIndex((c) => c.title.includes(NANO_TITLE));
  var nano = cards[nanoIdx];
  var NANO_TO = { x: 408, y: 247 };
  var CLICK_C = { x: 586, y: 391 };
  var leaveRank = /* @__PURE__ */ new Map();
  cards.forEach((_, i) => {
    if (i !== nanoIdx)
      leaveRank.set(i, leaveRank.size);
  });
  var CAM_KEYS = [
    { frame: 0, cx: 820, cy: 270, zoom: 2 },
    { frame: 34, cx: 820, cy: 270, zoom: 2 },
    { frame: 46, cx: 960, cy: 540, zoom: 1 },
    { frame: 56, cx: 960, cy: 540, zoom: 1 },
    { frame: 72, cx: CLICK_C.x, cy: CLICK_C.y, zoom: 2.2 }
  ];
  var CAM_EASE = Easing2.bezier(0.33, 0, 0.15, 1);
  var camZoom = (f) => {
    for (let i = 0; i < CAM_KEYS.length - 1; i++) {
      const a = CAM_KEYS[i];
      const b = CAM_KEYS[i + 1];
      if (f >= a.frame && f <= b.frame) {
        const t = interpolate2(f, [a.frame, b.frame], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: CAM_EASE });
        return a.zoom + (b.zoom - a.zoom) * t;
      }
    }
    return f < CAM_KEYS[0].frame ? CAM_KEYS[0].zoom : CAM_KEYS[CAM_KEYS.length - 1].zoom;
  };
  var PTR_FROM = { x: 1210, y: 214 };
  var ptrAt = (f) => {
    const t = interpolate2(f, [46, 57], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing2.bezier(0.45, 0, 0.2, 1) });
    const arc = Math.sin(t * Math.PI) * 60;
    return {
      x: PTR_FROM.x + (CLICK_C.x - PTR_FROM.x) * t,
      y: PTR_FROM.y + (CLICK_C.y - PTR_FROM.y) * t + arc
    };
  };
  var TypeAndFilter = () => {
    const frame = useCurrentFrame3();
    const typedCount = frame < TYPE_START ? 0 : Math.min(QUERY.length, Math.floor((frame - TYPE_START) / 3) + 1);
    const caretOn = frame >= TYPE_START - 2 && frame <= 67 && (frame <= TYPE_START + 24 || Math.floor((frame - (TYPE_START + 24)) / 8) % 2 === 0);
    const focus = interpolate2(frame, [TYPE_START - 6, TYPE_START - 2, CLICK, CLICK + 6], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const ptr = ptrAt(frame);
    const ptrO = interpolate2(frame, [42, 47, 62, 67], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const ptrPress = interpolate2(frame, [CLICK - 1, CLICK + 1, CLICK + 5], [1, 0.86, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const ptrScale = 1 / camZoom(frame) * ptrPress;
    const slideAt = (f) => interpolate2(f, [FILTER_START, FILTER_START + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.bezier(0.35, 0, 0.2, 1)
    });
    const slideT = slideAt(frame);
    const slideVy = velocity((f) => (NANO_TO.y - nano.y) * slideAt(f), frame);
    return __hf3.h(
      AbsoluteFill2,
      { style: { backgroundColor: PAPER } },
      __hf3.h(
        PageCam2D,
        { src: "textures/live/projects-empty.png", pageH: PAGE_H, keys: CAM_KEYS, bg: PAPER },
        cards.map((c, i) => {
          if (i === nanoIdx)
            return null;
          const outCue = FILTER_START + leaveRank.get(i) * 0.4;
          if (frame >= outCue + 5)
            return null;
          const outT = interpolate2(frame, [outCue, outCue + 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing2.inOut(Easing2.quad)
          });
          return __hf3.h(
            "div",
            { key: `${c.file}-${i}`, style: {
              position: "absolute",
              left: c.x,
              top: c.y,
              width: c.w,
              height: c.h,
              transform: `translate3d(0px, ${8 * outT}px, 0px) scale(${1 - 0.015 * outT})`,
              opacity: 1 - outT,
              borderRadius: 16,
              overflow: "hidden",
              filter: outT > 0.02 ? `blur(${(1.5 * outT).toFixed(2)}px)` : void 0,
              boxShadow: "0 1px 2px rgba(60,45,30,.06), 0 4px 12px -4px rgba(60,45,30,.08)"
            } },
            __hf3.h(Img2, { src: staticFile2(`textures/live/${c.file}`), style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" } })
          );
        }),
        (() => {
          const slideDy = (NANO_TO.y - nano.y) * slideT;
          const slideDx = (NANO_TO.x - nano.x) * slideT;
          const float = Math.sin(slideT * Math.PI);
          const slideScale = 1 + 0.02 * float;
          const slideZ = 18 * float;
          return __hf3.h(
            SpeedBlur,
            { vx: 0, vy: slideVy, amount: 0.04, max: 7, style: { zIndex: 2 } },
            __hf3.h(
              "div",
              { style: {
                position: "absolute",
                left: nano.x,
                top: nano.y,
                width: nano.w,
                height: nano.h,
                transform: `translate3d(${slideDx}px, ${slideDy}px, ${slideZ}px) scale(${slideScale})`,
                transformOrigin: "center center",
                // 两层影：近地实影 + 随浮起变宽变淡的环境影
                boxShadow: `0 ${1 + 2 * float}px ${2 + 4 * float}px rgba(60,45,30,${0.07 + 0.03 * float}), 0 ${4 + 18 * float}px ${12 + 30 * float}px -${4 + 6 * float}px rgba(60,45,30,${0.09 + 0.12 * float})`,
                borderRadius: 16,
                overflow: "hidden"
              } },
              __hf3.h(Img2, { src: staticFile2(`textures/live/${nano.file}`), style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" } })
            )
          );
        })(),
        __hf3.h("div", { style: {
          position: "absolute",
          left: 440,
          top: SEARCH.y + 4,
          width: SEARCH.x + SEARCH.w - 448,
          height: SEARCH.h - 8,
          background: FIELD,
          opacity: 1,
          pointerEvents: "none"
        } }),
        __hf3.h("div", { style: {
          position: "absolute",
          left: SEARCH.x - 1,
          top: SEARCH.y - 1,
          width: SEARCH.w + 2,
          height: SEARCH.h + 2,
          borderRadius: 9,
          boxSizing: "border-box",
          pointerEvents: "none",
          opacity: focus,
          border: `1px solid rgba(${AMBER_RGB},0.55)`,
          boxShadow: `0 0 0 3px rgba(${AMBER_RGB},0.14)`
        } }),
        __hf3.h(
          "div",
          { style: {
            position: "absolute",
            left: 448,
            top: SEARCH.y,
            height: SEARCH.h,
            display: "flex",
            alignItems: "center",
            fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
            fontSize: 15,
            letterSpacing: 0.2,
            color: "oklch(25% 0.006 82)",
            pointerEvents: "none"
          } },
          __hf3.h("span", null, QUERY.slice(0, typedCount)),
          caretOn ? __hf3.h("span", { style: { display: "inline-block", width: 1.5, height: 19, marginLeft: 1.5, borderRadius: 1, background: AMBER } }) : null
        ),
        [0, 1].map((r) => {
          const start = CLICK + r * 3;
          if (frame < start || frame > start + 10)
            return null;
          const t = interpolate2(frame, [start, start + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing2.out(Easing2.cubic)
          });
          const rad = interpolate2(t, [0, 1], [14, r === 0 ? 54 : 78]);
          return __hf3.h("div", { key: `ripple-${r}`, style: {
            position: "absolute",
            left: CLICK_C.x - rad,
            top: CLICK_C.y - rad,
            width: rad * 2,
            height: rad * 2,
            borderRadius: "50%",
            boxSizing: "border-box",
            border: `${r === 0 ? 2 : 1.5}px solid ${AMBER}`,
            background: r === 0 ? `radial-gradient(circle, rgba(${AMBER_RGB},0) 55%, rgba(${AMBER_RGB},0.10) 100%)` : void 0,
            opacity: 1 - t,
            pointerEvents: "none",
            zIndex: 5
          } });
        }),
        frame >= CLICK + 2 ? __hf3.h("div", { style: {
          position: "absolute",
          left: NANO_TO.x - 6,
          top: NANO_TO.y - 6,
          width: nano.w + 12,
          height: nano.h + 12,
          borderRadius: 22,
          boxSizing: "border-box",
          border: `3px solid ${AMBER}`,
          boxShadow: `0 0 0 4px rgba(${AMBER_RGB},0.10), 0 8px 34px -6px rgba(${AMBER_RGB},0.45)`,
          opacity: interpolate2(frame, [CLICK + 2, CLICK + 5], [0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          transform: `scale(${interpolate2(frame, [CLICK + 2, CLICK + 7], [1.015, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing2.out(Easing2.cubic) })})`,
          pointerEvents: "none",
          zIndex: 4
        } }) : null,
        ptrO > 1e-3 ? __hf3.h(
          "svg",
          { width: 28, height: 28, viewBox: "0 0 28 28", style: {
            position: "absolute",
            left: ptr.x - 2,
            top: ptr.y - 1,
            zIndex: 6,
            opacity: ptrO,
            overflow: "visible",
            transformOrigin: "2px 1px",
            transform: `scale(${(ptrScale * 1.6).toFixed(4)})`,
            filter: "drop-shadow(0 0.6px 0.6px rgba(20,14,8,0.35)) drop-shadow(0 3px 5px rgba(20,14,8,0.25))"
          } },
          __hf3.h("path", { d: "M2 1 L2 23 L8 17.5 L11.5 25 L15.5 23.2 L12 15.8 L20 15 Z", fill: "#17181c", stroke: "#ffffff", strokeWidth: 1.6, strokeLinejoin: "round" })
        ) : null
      )
    );
  };

  window.HFScene = TypeAndFilter;
})();
