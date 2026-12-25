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
  var ramp = (frame, start, dur, ease = EASE.snappy) => ease(clamp01((frame - start) / Math.max(1e-6, dur)));
  var velocity = (f, frame) => f(frame + 0.5) - f(frame - 0.5);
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
  var BRAND = {
    name: "Brand",
    // 占位字标
    short: "Brand",
    repo: "brand.example.com",
    amber: "#D3923C",
    ink: "#171714",
    paper: "#F5F3EE",
    slate: "#B5B0A5",
    font: '"Avenir Next", Avenir, Inter, "Helvetica Neue", "PingFang SC", Arial, sans-serif'
  };
  var MARK_PATHS = {
    // 中性几何标志：圆环（外半径 48、内半径 26，反向绕行形成镂空）+ 右下一条斜条。
    // 斜条落在原斜切的显露区域内，cutProgress 的划入裁切仍然成立。
    frame: "M16 64a48 48 0 1 0 96 0a48 48 0 1 0 -96 0Z M38 64a26 26 0 1 1 52 0a26 26 0 1 1 -52 0Z",
    cut: "M96 48h20L84 84H64L96 48Z"
  };
  var ShotcraftMark = ({ size = 96, tone = "dark", frameColor, cutColor, frameProgress = 1, cutProgress = 1, style }) => {
    const id = React3.useId().replace(/[^a-zA-Z0-9]/g, "");
    const fp = Math.max(0, Math.min(1, frameProgress));
    const cp = Math.max(0, Math.min(1, cutProgress));
    return __hf3.h(
      "svg",
      { width: size, height: size, viewBox: "0 0 128 128", style: { display: "block", overflow: "visible", ...style } },
      __hf3.h(
        "defs",
        null,
        __hf3.h(
          "clipPath",
          { id: `f${id}` },
          __hf3.h("rect", { x: 16, y: 0, width: 96 * fp, height: 128 })
        ),
        __hf3.h(
          "clipPath",
          { id: `c${id}` },
          __hf3.h("polygon", { points: `56,84 ${56 + 36 * cp},${84 - 36 * cp} ${84 + 36 * cp},${84 - 36 * cp} 84,84` })
        )
      ),
      fp > 0 && __hf3.h("path", { d: MARK_PATHS.frame, fill: frameColor ?? (tone === "dark" ? BRAND.paper : BRAND.ink), clipPath: fp < 1 ? `url(#f${id})` : void 0 }),
      cp > 0 && __hf3.h("path", { d: MARK_PATHS.cut, fill: cutColor ?? BRAND.amber, clipPath: cp < 1 ? `url(#c${id})` : void 0 })
    );
  };
  var PITCH = {
    en: {
      motto: "Brand line. Your line here.",
      taglines: [
        "One line for your product here.",
        "Placeholder product copy, written for a brand.",
        "Every part, shown in one place.",
        "Sample copy for a product film.",
        "Plan. Build. Review. Deliver.",
        "Your product, on screen.",
        "From idea to launch.",
        "Start the project. Let the team ship it."
      ],
      features: [
        "Template cards",
        "Page captures",
        "Camera moves",
        "Beat-synced cuts",
        "Sound effects",
        "Motion editor",
        "Video render",
        "Project export"
      ],
      praise: [
        "Placeholder quote from a happy customer.",
        "Sample review text that fills this line.",
        "Our launch shipped the same afternoon.",
        "A second placeholder quote goes right here.",
        "Short sample testimonial for the layout."
      ],
      works: "Placeholder description · Example product line"
    },
    zh: {
      motto: "这里放品牌短句。",
      taglines: [
        "这里放一句产品介绍。",
        "占位文案，替换成你的卖点。",
        "这里放第三句宣传语。",
        "每一项功能，都在这里。",
        "规划、制作、审阅、交付。",
        "把产品放进画面里。"
      ],
      features: ["模板卡片", "页面截图", "镜头运动", "踩点剪辑", "音效", "动效编辑", "视频渲染", "工程导出"],
      praise: [
        "这里放一句用户评价。",
        "占位评价文字。",
        "下午提需求，晚上就上线了。",
        "这里放第四句评价。"
      ],
      works: "占位说明 · 示例产品线"
    }
  };

  var __hf4 = window.HFNative;
  var AbsoluteFill2 = __hf4.AbsoluteFill;
  var Img2 = __hf4.Img;
  var interpolate2 = window.HFFrameMath.interpolate;
  var staticFile2 = __hf4.staticFile;
  var useCurrentFrame3 = __hf4.getFrame;
  var Easing2 = window.HFFrameMath.Easing;
  var OUTRO_GROUP_PHOTO_LAUNCH_DURATION = 145;
  var MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
  var LETTERS = BRAND.name.split("");
  var PAGE_H = live_layout_default.projects.pageH;
  var WBR_PAGE_H = live_layout_default.wbr.pageH;
  var FLY_EASE = Easing2.bezier(0.34, 1.4, 0.44, 1);
  var CRANE_EASE = Easing2.bezier(0.3, 0, 0.2, 1);
  var ELS = [
    { key: "nav", file: "nav.png", w: 1920, h: 61, cx: 960, cy: 84, scale: 0.62, rot: 0, dx: 0, dy: -120, radius: 10, cue: 4 },
    { key: "card4", file: "card4-hires.png", w: 358, h: 312, cx: 280, cy: 300, scale: 0.72, rot: -5, dx: -500, dy: 0, radius: 16, cue: 7 },
    { key: "card1", file: "card1.png", w: 358, h: 288, cx: 1640, cy: 318, scale: 0.68, rot: 4, dx: 500, dy: 0, radius: 16, cue: 10 },
    { key: "paper1", file: "paper1.png", w: 1104, h: 225, cx: 1460, cy: 730, scale: 0.5, rot: -3, dx: 450, dy: 260, radius: 12, cue: 13 },
    { key: "card7", file: "card7.png", w: 358, h: 312, cx: 260, cy: 800, scale: 0.6, rot: 3, dx: -400, dy: 300, radius: 16, cue: 16 },
    { key: "paper3", file: "paper3.png", w: 1104, h: 225, cx: 620, cy: 930, scale: 0.48, rot: 2, dx: 0, dy: 320, radius: 12, cue: 19 },
    { key: "search", file: "float-search.png", w: 1016, h: 44, cx: 760, cy: 180, scale: 0.55, rot: -1.5, dx: 0, dy: -240, radius: 10, cue: 22 },
    { key: "stats", file: "float-stats.png", w: 315, h: 56, cx: 1560, cy: 950, scale: 0.9, rot: -2, dx: 380, dy: 0, radius: 10, cue: 25 },
    { key: "wbr", file: "wbr-full.png", w: 688, h: 54, cx: 1620, cy: 170, scale: 0.8, rot: 2.5, dx: 360, dy: -200, radius: 8, cue: 28, wbrCrop: true }
  ];
  var DUST = Array.from({ length: 20 }, (_, i) => ({
    x: (i * 439 + 137) % 1920,
    y0: (i * 613 + 271) % 1080,
    rise: 0.3 + i % 5 * 0.11,
    swayAmp: 9 + i % 4 * 5,
    swayFreq: 0.022 + i % 3 * 8e-3,
    phase: i * 0.83 % (Math.PI * 2),
    size: 2.4 + i % 3 * 0.9,
    opacity: 0.35 + i * 7 % 5 * 0.09
  }));
  var BOKEH = Array.from({ length: 6 }, (_, i) => ({
    x: (i * 701 + 260) % 1920,
    y0: (i * 389 + 640) % 1080,
    rise: 0.55 + i % 3 * 0.2,
    size: 14 + i % 3 * 7,
    opacity: 0.1 + i % 2 * 0.06
  }));
  var OutroGroupPhotoLaunch = () => {
    const frame = useCurrentFrame3();
    const duration = OUTRO_GROUP_PHOTO_LAUNCH_DURATION;
    const blur = interpolate2(frame, [0, 24], [0, 14], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.bezier(0.4, 0, 0.4, 1)
    });
    const rule = interpolate2(frame, [58, 70], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.bezier(0.3, 0, 0.2, 1)
    });
    const tag = ramp(frame, 68, 12, EASE.out);
    const fadeOut = 1 - ramp(frame, duration - 12, 11, EASE.exit);
    const recede = interpolate2(frame, [42, 50], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const craneT = interpolate2(frame, [0, 40], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: CRANE_EASE
    });
    const pushT = ramp(frame, 36, duration - 36, EASE.smooth);
    const camScale = 1.06 - 0.06 * craneT + 0.035 * pushT;
    const camTilt = 4 * (1 - craneT);
    const sweepX = interpolate2(frame, [2, 14], [-700, 2020], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.bezier(0.4, 0, 0.6, 1)
    });
    const sweepOpacity = interpolate2(frame, [2, 5, 11, 14], [0, 0.12, 0.12, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const stageLight = interpolate2(frame, [42, 50, 58], [0, 0.55, 0.32], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const vignette = interpolate2(frame, [42, 54], [0, 0.1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const ruleExt = interpolate2(frame, [58, 66], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.bezier(0.3, 0, 0.2, 1)
    });
    const ruleExtFade = interpolate2(frame, [66, 72], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const wordSpacing = interpolate2(frame, [62, 66], [-0.01, 5e-3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing2.bezier(0.3, 0, 0.2, 1)
    });
    return __hf4.h(
      AbsoluteFill2,
      { style: { background: "#0f0d0a" } },
      __hf4.h(
        AbsoluteFill2,
        { style: { opacity: fadeOut } },
        __hf4.h(
          AbsoluteFill2,
          { style: {
            transform: `perspective(1400px) rotateX(${camTilt}deg) scale(${camScale})`,
            transformOrigin: "50% 45%"
          } },
          __hf4.h(PageCam2D, { src: "textures/live/projects-full.png", pageH: PAGE_H, keys: [{ frame: 0, cx: 960, cy: 700, zoom: 0.75 }], blur }),
          __hf4.h(AbsoluteFill2, { style: { background: "radial-gradient(1200px 800px at 50% 48%, rgba(250,247,242,0.82), rgba(250,247,242,0.55) 60%, rgba(250,247,242,0.35))", pointerEvents: "none" } }),
          __hf4.h(AbsoluteFill2, { style: { pointerEvents: "none" } }, ELS.map((el) => {
            if (frame < el.cue)
              return null;
            const t = interpolate2(frame, [el.cue, el.cue + 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: FLY_EASE
            });
            const opacity = interpolate2(frame, [el.cue, el.cue + 3], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp"
            });
            const x = el.dx * (1 - t);
            const y = el.dy * (1 - t);
            const rot = el.rot * (2 - t);
            const scale = el.scale * (1.12 - 0.12 * t);
            const air = Math.max(0, 1 - t);
            const shadow = air > 0.01 ? `0 ${10 + 26 * air}px ${24 + 46 * air}px rgba(30,25,18,${0.16 + 0.1 * air}), 0 2px 6px rgba(30,25,18,.08)` : "0 10px 24px rgba(30,25,18,.16), 0 2px 6px rgba(30,25,18,.08)";
            const settledOpacity = opacity * (1 - 0.12 * recede);
            const saturate = 1 - 0.08 * recede;
            const texture = el.wbrCrop ? {
              background: `#fff url(${staticFile2(`textures/live/${el.file}`)}) -576px -173px / 1920px ${WBR_PAGE_H}px no-repeat`,
              border: "1px solid oklch(90% .008 82)"
            } : null;
            const posAt = (fr) => {
              const tt = interpolate2(fr, [el.cue, el.cue + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: FLY_EASE
              });
              return [el.dx * (1 - tt), el.dy * (1 - tt)];
            };
            const vx = velocity((fr) => posAt(fr)[0], frame);
            const vy = velocity((fr) => posAt(fr)[1], frame);
            const land = interpolate2(frame, [el.cue + 9, el.cue + 12, el.cue + 16], [0, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp"
            });
            return __hf4.h(
              SpeedBlur,
              { key: el.key, vx, vy, amount: 0.3, max: 22 },
              __hf4.h("div", { style: {
                position: "absolute",
                left: el.cx - el.w / 2,
                top: el.cy - el.h / 2,
                width: el.w,
                height: el.h,
                transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale * (1 - 0.015 * land)})`,
                transformOrigin: "center center",
                borderRadius: el.radius,
                overflow: "hidden",
                boxShadow: land > 0.01 ? `0 ${10 - 5 * land}px ${24 - 12 * land}px rgba(30,25,18,${0.16 + 0.06 * land}), 0 2px 6px rgba(30,25,18,${0.08 + 0.06 * land})` : shadow,
                opacity: settledOpacity,
                filter: `saturate(${saturate})`,
                ...texture
              } }, el.wbrCrop ? null : __hf4.h(Img2, { src: staticFile2(`textures/live/${el.file}`), style: { position: "absolute", inset: 0, width: el.w, height: el.h, display: "block" } }))
            );
          }))
        ),
        __hf4.h(
          AbsoluteFill2,
          { style: { pointerEvents: "none" } },
          DUST.map((d, i) => {
            const y = ((d.y0 - frame * d.rise) % 1080 + 1080) % 1080;
            const x = d.x + Math.sin(frame * d.swayFreq + d.phase) * d.swayAmp;
            const twinkle = 0.7 + 0.3 * Math.sin(frame * 0.21 + d.phase * 3);
            return __hf4.h("div", { key: i, style: {
              position: "absolute",
              left: x,
              top: y,
              width: d.size,
              height: d.size,
              borderRadius: "50%",
              background: "oklch(78% 0.085 80)",
              opacity: d.opacity * twinkle,
              boxShadow: `0 0 ${d.size * 2.5}px ${d.size * 0.6}px oklch(84% 0.08 82 / 0.6)`
            } });
          }),
          BOKEH.map((b, i) => {
            const y = ((b.y0 - frame * b.rise) % 1180 + 1180) % 1180 - 50;
            return __hf4.h("div", { key: `b${i}`, style: {
              position: "absolute",
              left: b.x,
              top: y,
              width: b.size,
              height: b.size,
              borderRadius: "50%",
              background: "radial-gradient(circle, oklch(86% 0.1 82 / 0.9) 0%, oklch(86% 0.1 82 / 0.35) 55%, oklch(86% 0.1 82 / 0) 72%)",
              opacity: b.opacity,
              filter: "blur(2px)"
            } });
          })
        ),
        sweepOpacity > 0 ? __hf4.h(
          AbsoluteFill2,
          { style: { pointerEvents: "none", mixBlendMode: "overlay" } },
          __hf4.h("div", { style: {
            position: "absolute",
            top: 0,
            bottom: 0,
            left: sweepX - 300,
            width: 600,
            background: "linear-gradient(90deg, rgba(255,244,224,0), rgba(255,244,224,1) 50%, rgba(255,244,224,0))",
            opacity: sweepOpacity
          } })
        ) : null,
        stageLight > 0 ? __hf4.h(AbsoluteFill2, { style: {
          pointerEvents: "none",
          background: "radial-gradient(700px 360px at 960px 470px, rgba(255,246,228,0.95), rgba(255,246,228,0.35) 55%, rgba(255,246,228,0) 75%)",
          opacity: stageLight
        } }) : null,
        vignette > 0 ? __hf4.h(AbsoluteFill2, { style: {
          pointerEvents: "none",
          background: "radial-gradient(1400px 900px at 50% 50%, rgba(62,48,32,0) 55%, rgba(62,48,32,0.7) 100%)",
          opacity: vignette
        } }) : null,
        __hf4.h(
          AbsoluteFill2,
          { style: { justifyContent: "center", alignItems: "center", pointerEvents: "none" } },
          __hf4.h(
            "div",
            { style: { textAlign: "center" } },
            __hf4.h(
              "div",
              { style: {
                fontFamily: BRAND.font,
                fontSize: 118,
                fontWeight: 700,
                lineHeight: 1.18,
                color: BRAND.ink,
                letterSpacing: `${0.03 + wordSpacing}em`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                // letterpress：下沿 1px 纸面高光 + 一层极软的环境影，让字标"压"在合影之上而不是浮在纸上
                textShadow: "0 1px 0 rgba(255,253,248,0.75), 0 14px 36px rgba(60,44,24,0.14)"
              } },
              (() => {
                const t = interpolate2(frame, [38, 46], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing2.bezier(0.2, 0.75, 0.3, 1)
                });
                return __hf4.h(
                  "div",
                  { style: {
                    marginRight: 36,
                    opacity: t,
                    transform: `translateY(${(1 - t) * 28}px) scale(${1.35 - 0.35 * t})`,
                    filter: t < 0.995 ? `blur(${(1 - t) * 8}px)` : void 0
                  } },
                  __hf4.h(ShotcraftMark, { size: 154, tone: "light" })
                );
              })(),
              LETTERS.map((ch, i) => {
                const delay = Math.round(42 + i * 1.8);
                const t = interpolate2(frame, [delay, delay + 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing2.bezier(0.2, 0.75, 0.3, 1)
                });
                return __hf4.h("span", { key: i, style: {
                  opacity: t,
                  transform: `translateY(${(1 - t) * 28}px) scale(${1.35 - 0.35 * t})`,
                  filter: `blur(${(1 - t) * 8}px)`,
                  display: "inline-block",
                  whiteSpace: "pre"
                } }, ch);
              })
            ),
            __hf4.h(
              "div",
              { style: { position: "relative", height: 6, width: 260, margin: "34px auto 0" } },
              __hf4.h("div", { style: { position: "absolute", inset: 0, borderRadius: 3, background: "oklch(52% 0.115 65)", transform: `scaleX(${rule})` } }),
              ruleExt > 0 && ruleExtFade > 0 ? __hf4.h(
                __hf4.Fragment,
                null,
                __hf4.h("div", { style: { position: "absolute", top: 2.5, height: 1, right: "100%", width: 190 * ruleExt, background: "oklch(52% 0.115 65)", opacity: ruleExtFade } }),
                __hf4.h("div", { style: { position: "absolute", top: 2.5, height: 1, left: "100%", width: 190 * ruleExt, background: "oklch(52% 0.115 65)", opacity: ruleExtFade } })
              ) : null
            ),
            __hf4.h("div", { style: {
              fontFamily: MONO,
              fontSize: 32,
              letterSpacing: "0.16em",
              color: "oklch(42% 0.008 82)",
              marginTop: 30,
              textTransform: "uppercase",
              opacity: tag,
              transform: `translateY(${(1 - tag) * 6}px)`
            } }, PITCH.en.motto)
          )
        ),
        __hf4.h(Grain, { opacity: 0.045 })
      )
    );
  };

  window.HFScene = OutroGroupPhotoLaunch;
})();
