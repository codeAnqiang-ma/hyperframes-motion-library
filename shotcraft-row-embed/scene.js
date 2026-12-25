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
  var rgb = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var grainCache = /* @__PURE__ */ new Map();
  var grainTile = (variant, tile, freq) => {
    const key = `${variant}|${tile}|${freq}`;
    const hit = grainCache.get(key);
    if (hit)
      return hit;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${variant * 17 + 3}' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1'/><feComponentTransfer><feFuncR type='linear' slope='2.4' intercept='-0.7'/><feFuncG type='linear' slope='2.4' intercept='-0.7'/><feFuncB type='linear' slope='2.4' intercept='-0.7'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`;
    const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
    grainCache.set(key, url);
    return url;
  };
  var Grain = ({ opacity = 0.06, step = 2, scale = 1, freq = 0.85, blend = "overlay", style }) => {
    const frame = useCurrentFrame2();
    const k = Math.floor(frame / Math.max(1, step));
    const tile = 256;
    const ox = Math.floor(hash(k * 3 + 1) * tile);
    const oy = Math.floor(hash(k * 7 + 2) * tile);
    return __hf2.h("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      opacity,
      mixBlendMode: blend,
      backgroundImage: grainTile(k % 6, tile, freq),
      backgroundSize: `${tile * scale}px ${tile * scale}px`,
      backgroundPosition: `${ox}px ${oy}px`,
      ...style
    } });
  };
  var Vignette = ({ strength = 0.35, inner = 0.5, color = "#0b0c12", cx = 0.5, cy = 0.46, style }) => {
    const c = rgb(color);
    const mid = inner + (1 - inner) * 0.55;
    return __hf2.h("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: `radial-gradient(ellipse 72% 72% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) ${inner * 100}%, rgba(${c},${(strength * 0.32).toFixed(3)}) ${(mid * 100).toFixed(1)}%, rgba(${c},${strength.toFixed(3)}) 100%), radial-gradient(ellipse 100% 100% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) 60%, rgba(${c},${(strength * 0.6).toFixed(3)}) 100%)`,
      ...style
    } });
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
  var interpolate2 = window.HFFrameMath.interpolate;
  var staticFile2 = __hf3.staticFile;
  var useCurrentFrame3 = __hf3.getFrame;
  var Easing2 = window.HFFrameMath.Easing;
  var ROW_EMBED_DURATION = 68;
  var DETAIL_H = live_layout_default.detail.pageH;
  var rows = live_layout_default.detail.rows;
  var PAGE_BG = "#f9f6f1";
  var DETAIL_CAM = [
    { frame: 0, cx: 960, cy: 500, zoom: 1.12 },
    { frame: 68, cx: 960, cy: 740, zoom: 1.25 }
  ];
  var CUES = [12, 22, 31, 39, 46];
  var FLY = 12;
  var FLY_EASE = Easing2.bezier(0.5, 0, 0.8, 0.75);
  var detailSrc = staticFile2("textures/live/detail-full.png");
  var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var airOf = (frame, cue) => 1 - interpolate2(frame, [cue, cue + FLY], [0, 1], { ...clamp, easing: FLY_EASE });
  var RowEmbed = () => {
    const frame = useCurrentFrame3();
    return __hf3.h(
      AbsoluteFill2,
      null,
      __hf3.h(PageCam2D, { src: "textures/live/detail-full.png", pageH: DETAIL_H, keys: DETAIL_CAM, bg: PAGE_BG }, rows.map((r, i) => {
        const cue = CUES[i];
        const land = cue + FLY;
        const patchOpacity = interpolate2(frame, [land, land + 2], [1, 0], clamp);
        const slotHint = interpolate2(frame, [cue - 6, cue + 4], [0.55, 1], clamp);
        let flyer = null;
        let contact = null;
        if (frame >= cue && frame < land + 4) {
          const air = airOf(frame, cue);
          const p = 1 - air;
          const appear = interpolate2(frame, [cue, cue + 3], [0, 1], clamp);
          const scale = frame < land ? 1.06 - 0.065 * p : interpolate2(frame, [land, land + 4], [0.995, 1], { ...clamp, easing: Easing2.out(Easing2.quad) });
          const vy = 120 * (airOf(frame - 0.5, cue) - airOf(frame + 0.5, cue));
          const mb = frame < land ? Math.min(3.2, vy * 0.22) : 0;
          flyer = __hf3.h(
            "div",
            { key: `row-${i}`, style: {
              position: "absolute",
              left: r.x,
              top: r.y,
              width: r.w,
              height: r.h,
              opacity: appear,
              zIndex: 3,
              pointerEvents: "none",
              transform: `perspective(900px) translateY(${(-120 * air).toFixed(2)}px) rotateX(${(16 * air).toFixed(3)}deg) scale(${scale.toFixed(4)})`,
              filter: mb > 0.25 ? `url(#row-mb-${i})` : void 0
            } },
            mb > 0.25 && __hf3.h(
              "svg",
              { width: 0, height: 0, style: { position: "absolute" }, "aria-hidden": true },
              __hf3.h(
                "filter",
                { id: `row-mb-${i}`, x: "-5%", y: "-30%", width: "110%", height: "160%" },
                __hf3.h("feGaussianBlur", { stdDeviation: `0 ${mb.toFixed(2)}` })
              )
            ),
            __hf3.h("div", { style: {
              position: "absolute",
              inset: 0,
              borderRadius: 8,
              overflow: "hidden",
              backgroundColor: "#fff",
              backgroundImage: `url(${detailSrc})`,
              backgroundSize: `1920px ${DETAIL_H}px`,
              backgroundPosition: `-${r.x}px -${r.y}px`,
              // 两层影：离地时大而虚的环境影 + 随高度变淡的近地影；顶部 1px 受光
              boxShadow: `inset 0 1px 0 rgba(255,255,255,${(0.9 * air).toFixed(3)}), 0 0 0 1px rgba(60,45,25,${(0.07 * air).toFixed(3)}), 0 ${(34 * air).toFixed(1)}px ${(64 * air).toFixed(1)}px -${(10 * air).toFixed(1)}px rgba(40,30,18,${(0.24 * air).toFixed(3)}), 0 ${(6 * air).toFixed(1)}px ${(14 * air).toFixed(1)}px rgba(40,30,18,${(0.1 * air).toFixed(3)})`
            } })
          );
          const near = interpolate2(air, [0, 0.5], [1, 0], clamp);
          const contactOp = frame < land ? near * 0.5 : interpolate2(frame, [land, land + 3], [0.5, 0], clamp);
          contact = __hf3.h("div", { key: `contact-${i}`, style: {
            position: "absolute",
            left: r.x + 10,
            top: r.y + 6,
            width: r.w - 20,
            height: r.h - 6,
            borderRadius: 10,
            boxShadow: `0 ${(2 + 6 * air).toFixed(1)}px ${(6 + 18 * air).toFixed(1)}px rgba(60,42,20,${(0.22 * contactOp).toFixed(3)})`,
            zIndex: 2,
            pointerEvents: "none"
          } });
        }
        let seam = null;
        if (frame >= land && frame < land + 8) {
          const spread = interpolate2(frame, [land, land + 5], [0, 1], { ...clamp, easing: Easing2.out(Easing2.cubic) });
          const seamOpacity = interpolate2(frame, [land, land + 2, land + 8], [1, 1, 0], clamp);
          const seamW = r.w * spread;
          seam = __hf3.h("div", { key: `seam-${i}`, style: {
            position: "absolute",
            left: r.x + (r.w - seamW) / 2,
            top: r.y + r.h - 2,
            width: seamW,
            height: 2,
            borderRadius: 1,
            background: "linear-gradient(90deg, rgba(196,120,40,0) 0%, oklch(60% 0.14 62) 18%, oklch(66% 0.15 66) 50%, oklch(60% 0.14 62) 82%, rgba(196,120,40,0) 100%)",
            boxShadow: "0 0 7px rgba(200,128,52,0.38)",
            opacity: seamOpacity,
            zIndex: 4,
            pointerEvents: "none"
          } });
        }
        return __hf3.h(
          React3.Fragment,
          { key: i },
          patchOpacity > 0 ? __hf3.h(
            "div",
            { key: `patch-${i}`, style: {
              position: "absolute",
              left: r.x - 8,
              top: r.y - 4,
              width: r.w + 24,
              height: r.h + 8,
              background: PAGE_BG,
              opacity: patchOpacity,
              zIndex: 1,
              pointerEvents: "none"
            } },
            __hf3.h("div", { style: {
              position: "absolute",
              left: 8,
              top: 10,
              width: r.w,
              height: r.h - 12,
              borderRadius: 8,
              border: "1px dashed rgba(120,96,64,0.20)",
              boxSizing: "border-box",
              opacity: slotHint,
              background: "rgba(120,96,64,0.018)"
            } })
          ) : null,
          contact,
          flyer,
          seam
        );
      })),
      __hf3.h(Vignette, { strength: 0.1, color: "#3a2c1c", inner: 0.55 }),
      __hf3.h(Grain, { opacity: 0.035 })
    );
  };

  window.HFScene = RowEmbed;
})();
