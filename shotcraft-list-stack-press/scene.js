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
  var FONT = {
    sans: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif',
    mono: '"SF Mono", "JetBrains Mono", Menlo, monospace'
  };
  var rgb = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var r1 = (x) => Math.round(x * 10) / 10;
  var softShadow = (elevation, opts = {}) => {
    const e = Math.max(0, elevation);
    const c = rgb(opts.color ?? "#10121a");
    const s = opts.strength ?? 1;
    const contactA = 0.12 * s / (1 + e / 24);
    const ambientA = (0.08 + Math.min(e, 64) / 64 * 0.22) * s;
    return `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), 0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`;
  };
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
  var React3 = __hf3.React;
  var AbsoluteFill2 = __hf3.AbsoluteFill;
  var Img2 = __hf3.Img;
  var interpolate2 = window.HFFrameMath.interpolate;
  var staticFile2 = __hf3.staticFile;
  var useCurrentFrame3 = __hf3.getFrame;
  var Easing2 = window.HFFrameMath.Easing;
  var LIST_STACK_PRESS_DURATION = 88;
  var cards = live_layout_default.papers.cards;
  var PAGE_H = live_layout_default.papers.pageH;
  var MONO = FONT.mono;
  var AMBER = "oklch(52% 0.115 65)";
  var FILES = ["paper1.png", "paper2.png", "paper3.png", "paper4.png", "paper5.png"];
  var HL_TOP = 156;
  var HL_H = 20;
  var HL_LEFT = 16;
  var HL_W = [187, 244, 247, 240, 191];
  var CUES = [6, 18, 30, 42, 54];
  var DUR = 22;
  var FLY_EASE = Easing2.bezier(0.45, 0.05, 0.25, 1.12);
  var TILTS = [2, -2, 2, -2, 2];
  var ANTICIPATE_START = 0;
  var ANTICIPATE_END = 6;
  var CAM_END = 82;
  var CY_EASE = bezier(0.42, 0, 0.2, 1);
  var Z_EASE = bezier(0.3, 0, 0.18, 1);
  var camAt = (f) => {
    const u = Math.min(1, Math.max(0, f / CAM_END));
    return { cx: 960, cy: 270 + (815 - 270) * CY_EASE(u), zoom: 1.35 + (0.86 - 1.35) * Z_EASE(u) };
  };
  var CAM_KEYS = Array.from({ length: LIST_STACK_PRESS_DURATION }, (_, f) => ({ frame: f, ...camAt(f) }));
  var LINEAR = (t) => t;
  var DIGITS = "0123456789";
  var ROLL_DUR = 8;
  var ROLL_EASE = Easing2.bezier(0.25, 0.8, 0.25, 1);
  var rollAt = (frame) => {
    let pos = 0;
    for (const c of CUES) {
      pos += interpolate2(frame, [c + DUR, c + DUR + ROLL_DUR], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: ROLL_EASE
      });
    }
    return pos;
  };
  var DigitRoll = ({ pos, lineH, color, blur }) => __hf3.h(
    "span",
    { style: { display: "inline-flex", overflow: "hidden", height: lineH, verticalAlign: "bottom" } },
    __hf3.h(
      "span",
      { style: { display: "inline-block", height: lineH } },
      __hf3.h("span", { style: { display: "block", transform: `translateY(${-pos * lineH}px)`, filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : void 0 } }, (DIGITS + DIGITS).split("").map((d, j) => __hf3.h("span", { key: j, style: {
        display: "block",
        fontFamily: FONT.sans,
        fontWeight: 500,
        fontSize: 104,
        letterSpacing: "-0.04em",
        lineHeight: `${lineH}px`,
        color,
        fontVariantNumeric: "tabular-nums"
      } }, d)))
    )
  );
  var flyT = (i, f) => interpolate2(f, [CUES[i], CUES[i] + DUR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: FLY_EASE });
  var flyY = (i, f) => 600 * (1 - flyT(i, f));
  var ListStackPress = () => {
    const frame = useCurrentFrame3();
    const rollPos = rollAt(frame);
    const rollV = Math.abs(velocity(rollAt, frame));
    const antT = interpolate2(frame, [ANTICIPATE_START, ANTICIPATE_END], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.out(Easing2.quad)
    });
    const counterScale = 0.96 + 0.04 * antT;
    const counterOpacity = 0.3 + 0.7 * antT;
    const stackPress = (settledIndex) => {
      let press = 0;
      for (let j = settledIndex + 1; j < CUES.length; j++) {
        const cue = CUES[j];
        const p = interpolate2(frame, [cue, cue + 4, cue + 8], [0, 6, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing2.inOut(Easing2.sin)
        });
        press = Math.max(press, p);
      }
      return press;
    };
    const glazeX = interpolate2(frame, [74, 87], [-500, 2300], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.bezier(0.45, 0, 0.35, 1)
    });
    const glazeVis = interpolate2(frame, [74, 77, 84, 87], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf3.h(
      AbsoluteFill2,
      { style: { backgroundColor: "#faf7f2" } },
      __hf3.h(
        PageCam2D,
        { src: "textures/live/papers-full.png", pageH: PAGE_H, keys: CAM_KEYS, ease: LINEAR },
        cards.map((c, i) => __hf3.h("div", { key: `slot-${i}`, style: {
          position: "absolute",
          left: c.x - 12,
          top: c.y - 10,
          width: c.w + 24,
          height: c.h + 20,
          background: "#faf7f2",
          opacity: frame >= CUES[i] + DUR - 2 ? 0 : 1
        } })),
        cards.map((c, i) => {
          const cue = CUES[i];
          const t = flyT(i, frame);
          if (t <= 0)
            return null;
          const settled = t >= 0.999;
          const dy = flyY(i, frame) + (settled ? stackPress(i) : 0);
          const rot = TILTS[i] * (1 - t);
          const scale = 1.06 - 0.06 * t;
          const elev = settled ? 3 - stackPress(i) * 0.3 : 3 + 53 * Math.min(1, Math.max(0, 1 - t));
          const vy = settled ? 0 : velocity((f) => flyY(i, f), frame);
          const lastCard = i === CUES.length - 1;
          const hlStart = cue + DUR + (lastCard ? 2 : 3);
          const hlLen = lastCard ? 5 : 7;
          const hlGrow = interpolate2(frame, [hlStart, hlStart + hlLen], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing2.bezier(0.3, 0, 0.2, 1)
          });
          const hlFade = interpolate2(frame, [hlStart + hlLen, hlStart + hlLen + (lastCard ? 4 : 5)], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp"
          });
          const card = __hf3.h(
            "div",
            { style: {
              position: "absolute",
              left: c.x,
              top: c.y,
              width: c.w,
              height: c.h,
              transform: `translateY(${dy.toFixed(3)}px) rotate(${rot.toFixed(4)}deg) scale(${scale.toFixed(5)})`,
              transformOrigin: "center center",
              borderRadius: 12,
              boxShadow: softShadow(elev, { color: "#3c2d1e", strength: 1.15 })
            } },
            __hf3.h(
              "div",
              { style: { position: "absolute", inset: 0, borderRadius: 12, overflow: "hidden" } },
              __hf3.h(Img2, { src: staticFile2(`textures/live/${FILES[i]}`), style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" } }),
              hlGrow > 0 && hlFade > 0 ? (
                // 荧光笔：multiply 叠在字下，字保持原深度
                __hf3.h("div", { style: {
                  position: "absolute",
                  left: HL_LEFT,
                  top: HL_TOP,
                  height: HL_H,
                  width: HL_W[i] * hlGrow,
                  borderRadius: 3,
                  background: "oklch(90% 0.075 82)",
                  mixBlendMode: "multiply",
                  opacity: 0.85 * hlFade,
                  pointerEvents: "none"
                } })
              ) : null,
              glazeVis > 0 && __hf3.h("div", { style: {
                position: "absolute",
                top: -200,
                height: c.h + 400,
                left: glazeX - c.x - (c.y - 200) * 0.25,
                width: 360,
                transform: "rotate(14deg)",
                opacity: glazeVis * 0.55,
                mixBlendMode: "soft-light",
                background: "linear-gradient(90deg, rgba(255,236,200,0), rgba(255,226,170,0.95) 45%, rgba(255,226,170,0.95) 55%, rgba(255,236,200,0))",
                pointerEvents: "none"
              } })
            ),
            __hf3.h("div", { style: { position: "absolute", inset: 0, borderRadius: 12, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9)", pointerEvents: "none" } })
          );
          return Math.abs(vy) > 1 ? __hf3.h(SpeedBlur, { key: FILES[i], vx: 0, vy, amount: 0.22, max: 14 }, card) : __hf3.h(React3.Fragment, { key: FILES[i] }, card);
        })
      ),
      __hf3.h(
        "div",
        { style: {
          position: "absolute",
          top: 70,
          right: 96,
          textAlign: "right",
          pointerEvents: "none",
          opacity: counterOpacity,
          transform: `scale(${counterScale})`,
          transformOrigin: "top right"
        } },
        __hf3.h("div", { style: { fontFamily: MONO, fontSize: 22, fontWeight: 500, letterSpacing: "0.18em", color: "oklch(48% 0.008 82)", textTransform: "uppercase" } }, "Paper Radar"),
        __hf3.h(
          "div",
          { style: { display: "flex", justifyContent: "flex-end", marginTop: 4 } },
          __hf3.h(DigitRoll, { pos: rollPos, lineH: 104 * 1.12, color: AMBER, blur: Math.min(6, rollV * 30) })
        ),
        __hf3.h("div", { style: { height: 1, background: "oklch(80% 0.01 82)", margin: "8px 0 10px auto", width: 220 } }),
        __hf3.h("div", { style: { fontFamily: MONO, fontSize: 19, letterSpacing: "0.14em", color: "oklch(52% 0.008 82)", textTransform: "uppercase" } }, "Of 31 Fetched Today")
      )
    );
  };

  window.HFScene = ListStackPress;
})();
