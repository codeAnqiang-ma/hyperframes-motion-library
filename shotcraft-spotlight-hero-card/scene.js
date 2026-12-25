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
  var FONT = {
    sans: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif',
    mono: '"SF Mono", "JetBrains Mono", Menlo, monospace'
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

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var spring = window.HFFrameMath.spring;
  var useCurrentFrame3 = __hf3.getFrame;
  var LOOKS = {
    // 深蓝夜：科技产品、AI、数据——冷静、电光蓝
    midnight: {
      name: "midnight",
      dark: true,
      bg: ["#0d1426", "#090d1a", "#05070e"],
      light: "#3d63ff",
      surface: "#111827",
      surface2: "#172036",
      line: "rgba(160,190,255,0.12)",
      ink: "#f2f5ff",
      ink2: "#a9b4d0",
      ink3: "#5d6883",
      accent: "#5b8cff",
      accent2: "#3ee6d0",
      onAccent: "#050816",
      shadow: "#000208"
    },
    // 极光：发布、品牌、魔法感——紫粉渐变光
    aurora: {
      name: "aurora",
      dark: true,
      bg: ["#140d24", "#0b0816", "#06040c"],
      light: "#8b5cf6",
      surface: "#151024",
      surface2: "#1e1733",
      line: "rgba(200,170,255,0.13)",
      ink: "#f7f2ff",
      ink2: "#b9acd6",
      ink3: "#6a5f86",
      accent: "#a78bfa",
      accent2: "#f472b6",
      onAccent: "#0b0616",
      shadow: "#030108"
    },
    // 余烬：冲击、速度、能量——暖黑 + 橙
    ember: {
      name: "ember",
      dark: true,
      bg: ["#1c100a", "#100906", "#070403"],
      light: "#ff6a2a",
      surface: "#1a120e",
      surface2: "#251913",
      line: "rgba(255,190,150,0.12)",
      ink: "#fff5ee",
      ink2: "#d4b6a4",
      ink3: "#7d6455",
      accent: "#ff6b2c",
      accent2: "#ffc24b",
      onAccent: "#140802",
      shadow: "#050100"
    },
    // 石墨：电影感、克制、高级——近单色暗场，白为强调
    graphite: {
      name: "graphite",
      dark: true,
      bg: ["#17181b", "#0e0f11", "#08080a"],
      light: "#c8ccd6",
      surface: "#16171a",
      surface2: "#1e2024",
      line: "rgba(255,255,255,0.09)",
      ink: "#f4f4f2",
      ink2: "#a3a5ab",
      ink3: "#5c5f66",
      accent: "#ffffff",
      accent2: "#e4c58a",
      onAccent: "#0a0a0b",
      shadow: "#000000"
    },
    // 酸柠：运动、数据冲击、节奏——石墨底 + 荧光黄绿
    lime: {
      name: "lime",
      dark: true,
      bg: ["#141612", "#0c0d0b", "#070806"],
      light: "#b8ff3a",
      surface: "#141611",
      surface2: "#1c1f18",
      line: "rgba(220,255,170,0.11)",
      ink: "#f6f8f0",
      ink2: "#aab09e",
      ink3: "#5f6556",
      accent: "#c6f432",
      accent2: "#ffffff",
      onAccent: "#0b0d06",
      shadow: "#000000"
    },
    // 纸：编辑排版、文字、人文——暖白纸 + 墨 + 朱红
    paper: {
      name: "paper",
      dark: false,
      bg: ["#f6f2ea", "#f0ebe1", "#e7e0d3"],
      light: "#fffaf0",
      surface: "#fffdf8",
      surface2: "#f4efe5",
      line: "rgba(40,30,20,0.12)",
      ink: "#17130f",
      ink2: "#5e554b",
      ink3: "#9b9184",
      accent: "#e5432d",
      accent2: "#1f5c4a",
      onAccent: "#fffaf3",
      shadow: "#2a1d10"
    },
    // 瓷白：SaaS 产品界面、交互演示——冷白 + 钴蓝
    porcelain: {
      name: "porcelain",
      dark: false,
      bg: ["#f7f9fc", "#eef2f8", "#e3e9f2"],
      light: "#ffffff",
      surface: "#ffffff",
      surface2: "#f3f6fb",
      line: "rgba(15,30,60,0.10)",
      ink: "#0d1324",
      ink2: "#4c566e",
      ink3: "#8d96ab",
      accent: "#2f5bff",
      accent2: "#00b39a",
      onAccent: "#ffffff",
      shadow: "#0c1a3a"
    },
    // 沙：温暖、生活方式、柔和——米色 + 赤陶
    sand: {
      name: "sand",
      dark: false,
      bg: ["#efe6da", "#e8ddce", "#ddd0bd"],
      light: "#fff6e8",
      surface: "#fbf6ef",
      surface2: "#f1e9de",
      line: "rgba(70,45,20,0.12)",
      ink: "#221a12",
      ink2: "#6d5d4c",
      ink3: "#a4927d",
      accent: "#c4552d",
      accent2: "#3d5a80",
      onAccent: "#fff8f0",
      shadow: "#3a2410"
    }
  };
  var rgbOf = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var alpha = (hex, a) => `rgba(${rgbOf(hex)},${a})`;
  var hash2 = (n) => {
    const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
    return x - Math.floor(x);
  };
  var Dust = ({ look, count = 40, seed = 1, drift = 0.25, opacity = 0.7, color }) => {
    const frame = useCurrentFrame3();
    const c = color ?? look.light;
    return __hf3.h("div", { style: { position: "absolute", inset: 0, pointerEvents: "none", opacity } }, Array.from({ length: count }, (_, i) => {
      const z = hash2(seed * 31 + i * 7.1);
      const size = 2 + z * z * 16;
      const x = ((hash2(seed * 13 + i * 3.7) * 2120 + frame * drift * (0.4 + z)) % 2120 + 2120) % 2120 - 100;
      const y = hash2(seed * 17 + i * 5.3) * 1080 - frame * drift * 0.3 * (0.5 + z);
      const tw = 0.5 + 0.5 * Math.sin(frame / (14 + z * 20) + i);
      return __hf3.h("div", { key: i, style: {
        position: "absolute",
        left: x,
        top: (y % 1180 + 1180) % 1180 - 50,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${alpha(c, 0.9)} 0%, ${alpha(c, 0)} 70%)`,
        opacity: (0.25 + 0.75 * tw) * (0.3 + z * 0.7),
        filter: z > 0.7 ? `blur(${((z - 0.7) * 10).toFixed(1)}px)` : void 0
      } });
    }));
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

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill2 = __hf4.AbsoluteFill;
  var Img2 = __hf4.Img;
  var interpolate2 = window.HFFrameMath.interpolate;
  var staticFile2 = __hf4.staticFile;
  var useCurrentFrame4 = __hf4.getFrame;
  var Easing2 = window.HFFrameMath.Easing;
  var SPOTLIGHT_HERO_CARD_DURATION = 172;
  var L = LOOKS.graphite;
  var GOLD = L.accent2;
  var BEAM_CORE = "rgba(255,250,238,0.98)";
  var LAMP = "255,238,212";
  var PATCH = "oklch(97.5% 0.008 82)";
  var PAGE_H = live_layout_default.projects.pageH;
  var MAIN = 3;
  var CARD = live_layout_default.projects.cards[MAIN];
  var MCX = CARD.x + CARD.w / 2;
  var MCY = CARD.y + CARD.h / 2;
  var RADIUS = 16;
  var LOCK = 34;
  var PUSH0 = 40;
  var PUSH1 = 58;
  var RISE0 = 56;
  var RISE1 = 66;
  var RESEAT0 = 124;
  var LAND = 142;
  var CAM_KEYS = [
    { frame: 0, cx: 960, cy: 600, zoom: 0.8, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
    { frame: PUSH0, cx: 960, cy: 600, zoom: 0.8, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
    { frame: PUSH1, cx: MCX - 105, cy: MCY - 10, zoom: 2.6, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 },
    { frame: SPOTLIGHT_HERO_CARD_DURATION, cx: MCX - 105, cy: MCY - 10, zoom: 2.6, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 }
  ];
  var PUSH_EASE = Easing2.bezier(0.35, 0, 0.2, 1);
  var POP_EASE = Easing2.bezier(0.2, 1.25, 0.3, 1);
  var RESEAT_EASE = Easing2.bezier(0.4, 0, 0.3, 1.05);
  var clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var camAt = (frame) => {
    let a = CAM_KEYS[0];
    let b = CAM_KEYS[CAM_KEYS.length - 1];
    for (let i = 0; i < CAM_KEYS.length - 1; i++) {
      if (frame >= CAM_KEYS[i].frame && frame <= CAM_KEYS[i + 1].frame) {
        a = CAM_KEYS[i];
        b = CAM_KEYS[i + 1];
        break;
      }
    }
    const t = a.frame === b.frame ? 1 : interpolate2(frame, [a.frame, b.frame], [0, 1], { ...clampOpt, easing: PUSH_EASE });
    const m = (x, y) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * t;
    return { cx: m(a.cx, b.cx), cy: m(a.cy, b.cy), zoom: m(a.zoom, b.zoom), rotX: m(a.rotX, b.rotX), rotY: m(a.rotY, b.rotY), rotZ: m(a.rotZ, b.rotZ), persp: m(a.persp, b.persp) };
  };
  var NoteCam = ({ frame, children }) => {
    const c = camAt(frame);
    return __hf4.h(
      AbsoluteFill2,
      { style: { overflow: "hidden", pointerEvents: "none" } },
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, perspective: `${c.persp * c.zoom}px`, perspectiveOrigin: "960px 540px" } },
        __hf4.h("div", { style: {
          position: "absolute",
          width: 1920,
          height: PAGE_H,
          zoom: c.zoom,
          transformOrigin: `${c.cx}px ${c.cy}px`,
          transformStyle: "preserve-3d",
          transform: `translate(${960 / c.zoom - c.cx}px, ${540 / c.zoom - c.cy}px) rotateY(${c.rotY}deg) rotateX(${c.rotX}deg) rotateZ(${c.rotZ}deg)`
        } }, children)
      )
    );
  };
  var SpotlightHeroCard = () => {
    const frame = useCurrentFrame4();
    const lamp = interpolate2(frame, [1, 3, 4, 6], [0, 1, 0.62, 1], clampOpt);
    const ST = [4, 10, 13, 19, 22, 28, LOCK, PUSH1];
    const spotX = interpolate2(frame, ST, [24, 24, 72, 72, 38, 38, 50, 60], { ...clampOpt, easing: EASE.smooth });
    const spotY = interpolate2(frame, ST, [30, 30, 40, 40, 62, 62, 64, 55], { ...clampOpt, easing: EASE.smooth });
    const poolBase = interpolate2(frame, [22, LOCK, PUSH1], [400, 300, 470], { ...clampOpt, easing: EASE.swift });
    const pulse = interpolate2(frame, [LOCK, LOCK + 4, LOCK + 10], [0, 0.06, 0], clampOpt);
    const breathe = 1 + 0.015 * Math.sin((frame - LAND) / 14) * ramp(frame, LAND, 20, EASE.out);
    const poolRx = poolBase * (1 + pulse) * breathe;
    const poolRy = poolBase * interpolate2(frame, [PUSH0, PUSH1], [0.8, 0.92], clampOpt) * (1 + pulse) * breathe;
    const dark = interpolate2(frame, [0, LOCK, PUSH1], [0.9, 0.92, 0.94], clampOpt);
    const cardLight = ramp(frame, LOCK + 4, PUSH1 - LOCK - 4, EASE.smooth);
    const holdBreath = 1 + 0.012 * Math.sin((frame - LAND) / 14) * ramp(frame, LAND, 20, EASE.out);
    const rise = interpolate2(frame, [RISE0, RISE1], [0, 1], { ...clampOpt, easing: POP_EASE });
    const reseat = interpolate2(frame, [RESEAT0, LAND], [0, 1], { ...clampOpt, easing: RESEAT_EASE });
    const lift = rise * (1 - reseat);
    const bob = Math.sin((frame - RISE1) / 40 * Math.PI * 2) * 4 * lift;
    const z = 110 * lift + bob;
    const landed = frame >= LAND;
    const press = interpolate2(frame, [LAND - 4, LAND - 1, LAND], [1, 0.997, 1], clampOpt);
    const shadow = `${-10 * lift}px ${10 * lift}px ${12 + 12 * lift}px rgba(10,8,6,${0.35 * lift}), ${-36 * lift}px ${48 * lift}px ${90 * lift}px rgba(10,8,6,${0.42 * lift})`;
    const slotVis = Math.min(1, rise * 2) * (1 - reseat);
    const landPulse = interpolate2(frame, [LAND - 4, LAND, LAND + 14], [0, 1, 0], clampOpt);
    const slotEdge = Math.min(1, 0.45 * (1 - reseat)) + landPulse * 0.5;
    const beam1Prog = interpolate2(frame, [68, 82], [0, 1], { ...clampOpt, easing: EASE.linear });
    const beam1On = frame >= 67 && frame <= 83;
    const beam2Prog = interpolate2(frame, [88, 108], [0, 1], { ...clampOpt, easing: EASE.swift });
    const beam2On = frame >= 87 && frame <= 109;
    const beamTrail = interpolate2(frame, [108, 122], [0.4, 0], clampOpt);
    const bw = CARD.w + 6;
    const bh = CARD.h + 6;
    const hiresIn = interpolate2(frame, [PUSH0, PUSH0 + 6], [0, 1], clampOpt);
    const rimOn = 0.5 * Math.min(1, lift + ramp(frame, PUSH0, 16, EASE.linear));
    const noteIn = ramp(frame, 70, 14, EASE.out);
    const noteSettle = interpolate2(frame, [RESEAT0 - 4, LAND], [0, 1], { ...clampOpt, easing: RESEAT_EASE });
    const noteZ = 4 + (88 + Math.sin((frame - 70) / 44 * Math.PI * 2) * 3) * (1 - noteSettle);
    const hl = ramp(frame, 84, 12, EASE.swift);
    const px = spotX / 100 * 1920;
    const py = spotY / 100 * 1080;
    const sx = px + 420;
    const sy = -720;
    const coneW = poolRx * 0.6;
    const cone = `${sx - 26}px ${sy}px, ${sx + 26}px ${sy}px, ${px + coneW}px ${py}px, ${px - coneW}px ${py}px`;
    return __hf4.h(
      AbsoluteFill2,
      { style: { backgroundColor: L.bg[2] } },
      __hf4.h(
        PageCam2D,
        { src: "textures/live/projects-full.png", pageH: PAGE_H, keys: CAM_KEYS, ease: PUSH_EASE, bg: L.bg[1] },
        __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: "rgba(255,240,220,0.8)", filter: "blur(6px)", opacity: rimOn, pointerEvents: "none" } }),
        cardLight > 1e-3 ? __hf4.h(
          "svg",
          { width: 1920, height: PAGE_H, style: { position: "absolute", left: 0, top: 0, transform: "translateZ(1px)", opacity: cardLight, pointerEvents: "none" } },
          __hf4.h(
            "defs",
            null,
            __hf4.h(
              "filter",
              { id: "shc-tight", x: "-50%", y: "-50%", width: "200%", height: "200%" },
              __hf4.h("feGaussianBlur", { stdDeviation: "22" })
            ),
            __hf4.h(
              "filter",
              { id: "shc-wide", x: "-100%", y: "-100%", width: "300%", height: "300%" },
              __hf4.h("feGaussianBlur", { stdDeviation: "60" })
            ),
            __hf4.h(
              "mask",
              { id: "shc-hole", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 1920, height: PAGE_H },
              __hf4.h("rect", { x: 0, y: 0, width: 1920, height: PAGE_H, fill: "white" }),
              __hf4.h("rect", { x: CARD.x - 60, y: CARD.y - 50, width: CARD.w + 120, height: CARD.h + 100, rx: 70, fill: "#262626", filter: "url(#shc-wide)" }),
              __hf4.h("rect", { x: CARD.x - 14, y: CARD.y - 14, width: CARD.w + 28, height: CARD.h + 28, rx: RADIUS + 14, fill: "black", filter: "url(#shc-tight)" })
            )
          ),
          __hf4.h("rect", { x: 0, y: 0, width: 1920, height: PAGE_H, fill: "rgb(14,12,10)", fillOpacity: Math.min(0.97, 0.94 * holdBreath), mask: "url(#shc-hole)" })
        ) : null,
        __hf4.h(
          "div",
          { style: { transformStyle: "preserve-3d" } },
          slotVis > 0.02 || landPulse > 0.02 ? __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: CARD.x - 2,
              top: CARD.y - 2,
              width: CARD.w + 4,
              height: CARD.h + 4,
              transform: "translateZ(1.5px)",
              background: slotVis > 0.02 ? PATCH : "transparent",
              borderRadius: RADIUS,
              boxShadow: `inset 0 0 26px rgba(150,110,40,${(0.14 * slotEdge).toFixed(3)})`,
              opacity: Math.max(slotVis, landPulse)
            } },
            __hf4.h("div", { style: { position: "absolute", inset: 0, borderRadius: RADIUS, border: `1.5px solid ${GOLD}`, opacity: slotEdge, boxShadow: landPulse > 0.02 ? `0 0 ${(24 * landPulse).toFixed(1)}px ${alpha(GOLD, 0.8)}` : void 0 } })
          ) : null,
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: CARD.x,
              top: CARD.y,
              width: CARD.w,
              height: CARD.h,
              transform: `translateZ(${(z + 2).toFixed(2)}px) scale(${press})`,
              transformOrigin: "center center",
              transformStyle: "preserve-3d"
            } },
            __hf4.h(
              "div",
              { style: { position: "absolute", inset: 0, borderRadius: RADIUS, overflow: "hidden", boxShadow: landed ? "none" : shadow } },
              __hf4.h(Img2, { src: staticFile2(`textures/live/${CARD.file}`), style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" } }),
              __hf4.h(Img2, { src: staticFile2("textures/live/card4-hires.png"), style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", opacity: hiresIn } }),
              __hf4.h("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(200deg, rgba(${LAMP},0.35), rgba(${LAMP},0) 45%, rgba(20,16,10,0.08) 100%)`, opacity: lift, pointerEvents: "none" } })
            ),
            __hf4.h("div", { style: {
              position: "absolute",
              inset: 0,
              borderRadius: RADIUS,
              // 轮廓光：一圈暖白发丝边 + 极淡外溢，让卡的轮廓在暗页上读得清（锁定后亮起）
              boxShadow: `inset 0 0 0 1px rgba(255,255,255,${(0.7 * lift).toFixed(3)}), 0 0 0 1.5px rgba(255,236,205,${(0.7 * cardLight).toFixed(3)}), 0 0 44px rgba(255,214,160,${(0.18 * cardLight).toFixed(3)})`,
              pointerEvents: "none"
            } }),
            (beam1On || beam2On) && lift > 0.4 ? __hf4.h(
              "svg",
              { width: bw, height: bh, viewBox: `0 0 ${bw} ${bh}`, style: {
                position: "absolute",
                left: -3,
                top: -3,
                overflow: "visible",
                pointerEvents: "none",
                opacity: beam1On ? 1 : 0.62,
                filter: `drop-shadow(0 0 6px ${alpha(GOLD, 0.9)}) drop-shadow(0 0 18px rgba(255,236,200,0.55))`
              } },
              __hf4.h("rect", { x: 2, y: 2, width: bw - 4, height: bh - 4, rx: RADIUS, fill: "none", stroke: GOLD, strokeWidth: beam1On ? 5 : 3.5, strokeLinecap: "round", pathLength: 1, strokeDasharray: "0.16 1", strokeDashoffset: -(beam1On ? beam1Prog : beam2Prog) }),
              __hf4.h("rect", { x: 2, y: 2, width: bw - 4, height: bh - 4, rx: RADIUS, fill: "none", stroke: BEAM_CORE, strokeWidth: beam1On ? 2.5 : 1.75, strokeLinecap: "round", pathLength: 1, strokeDasharray: "0.16 1", strokeDashoffset: -(beam1On ? beam1Prog : beam2Prog) })
            ) : null,
            beamTrail > 0.01 ? __hf4.h("div", { style: { position: "absolute", inset: -3, borderRadius: RADIUS + 3, border: `1.5px solid ${GOLD}`, opacity: beamTrail, pointerEvents: "none" } }) : null
          )
        )
      ),
      __hf4.h(AbsoluteFill2, { style: {
        // 近高斯的衰减：中心完全透明 → 边缘压到 ~10% 亮度；多段 stop 让光池边缘软而不是一圈硬边
        background: `radial-gradient(${(poolRx * 1.35).toFixed(1)}px ${(poolRy * 1.35).toFixed(1)}px at ${spotX}% ${spotY}%, rgba(14,12,10,0) 0%, rgba(14,12,10,0) 26%, rgba(14,12,10,${(dark * 0.25).toFixed(3)}) 44%, rgba(14,12,10,${(dark * 0.62).toFixed(3)}) 62%, rgba(14,12,10,${(dark * 0.9).toFixed(3)}) 80%, rgba(14,12,10,${dark.toFixed(3)}) 100%)`,
        mixBlendMode: "multiply",
        pointerEvents: "none",
        opacity: lamp * (1 - cardLight)
      } }),
      __hf4.h(AbsoluteFill2, { style: { background: "rgba(14,12,10,1)", mixBlendMode: "multiply", opacity: 0.84 * (1 - lamp), pointerEvents: "none" } }),
      __hf4.h(AbsoluteFill2, { style: {
        background: `radial-gradient(${(poolRx * 1.2).toFixed(1)}px ${(poolRy * 1.2).toFixed(1)}px at ${spotX}% ${spotY}%, rgba(${LAMP},0.24) 0%, rgba(${LAMP},0.12) 50%, rgba(${LAMP},0) 80%)`,
        mixBlendMode: "soft-light",
        pointerEvents: "none",
        opacity: lamp * (1 - cardLight)
        // 锁定后退掉：卡上不叠任何泛光，文字保持原生对比
      } }),
      __hf4.h(
        AbsoluteFill2,
        { style: { mixBlendMode: "screen", pointerEvents: "none", opacity: lamp * (1 - 0.45 * ramp(frame, PUSH0, 18, EASE.smooth)) } },
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, filter: "blur(28px)" } },
          __hf4.h("div", { style: {
            position: "absolute",
            inset: 0,
            clipPath: `polygon(${cone})`,
            background: `linear-gradient(${(Math.atan2(py - sy, px - sx) * 180 / Math.PI - 90).toFixed(1)}deg, rgba(${LAMP},0.34) 0%, rgba(${LAMP},0.16) 60%, rgba(${LAMP},0.06) 100%)`
          } })
        ),
        __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, clipPath: `polygon(${cone})` } },
          __hf4.h(Dust, { look: L, count: 36, seed: 4, drift: 0.3, opacity: 0.6, color: "#fff1dc" })
        )
      ),
      __hf4.h(NoteCam, { frame }, frame >= 70 ? __hf4.h(
        "div",
        { style: { transformStyle: "preserve-3d", pointerEvents: "none" } },
        __hf4.h("div", { style: {
          position: "absolute",
          left: 520,
          top: 760,
          width: 240,
          height: 70,
          transform: "translateZ(2px)",
          background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.55), transparent 70%)",
          filter: "blur(12px)",
          opacity: 0.5 * noteIn * (1 - noteSettle)
        } }),
        __hf4.h("div", { style: {
          position: "absolute",
          left: 400,
          top: 600,
          width: 380,
          height: 240,
          // 右缘止于卡左缘（x=781）之前，不压卡面
          transform: `translateZ(${(noteZ - 1).toFixed(2)}px) translateY(${((1 - noteIn) * 26).toFixed(2)}px)`,
          background: "radial-gradient(ellipse 50% 50% at 52% 50%, rgba(16,14,12,0.97) 0%, rgba(16,14,12,0.9) 60%, rgba(16,14,12,0) 100%)",
          filter: "blur(6px)",
          opacity: noteIn
        } }),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 528,
            top: 662,
            width: "max-content",
            whiteSpace: "nowrap",
            transform: `translateZ(${noteZ.toFixed(2)}px) translateY(${((1 - noteIn) * 26).toFixed(2)}px)`,
            opacity: noteIn,
            filter: noteIn < 1 ? `blur(${((1 - noteIn) * 4).toFixed(2)}px)` : void 0,
            fontFamily: FONT.sans,
            letterSpacing: "-0.035em",
            lineHeight: 1.1
          } },
          __hf4.h("div", { style: { fontSize: 34, fontWeight: 760, color: "#f6f3ec", textShadow: "0 2px 18px rgba(0,0,0,0.6)" } }, "Your product,"),
          __hf4.h(
            "div",
            { style: { position: "relative", display: "inline-block", marginTop: 2 } },
            __hf4.h("div", { style: { position: "absolute", left: -6, top: "8%", bottom: "2%", width: `calc(${hl.toFixed(4)} * (100% + 12px))`, background: GOLD, borderRadius: 4 } }),
            __hf4.h("div", { style: { position: "relative", fontSize: 34, fontWeight: 760, color: hl > 0.55 ? "#14110c" : "#f6f3ec" } }, "on screen.")
          )
        )
      ) : null),
      __hf4.h(Grain, { opacity: 0.07, blend: "soft-light" })
    );
  };

  window.HFScene = SpotlightHeroCard;
})();
