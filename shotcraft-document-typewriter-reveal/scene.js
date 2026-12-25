(() => {
  var __hf = window.HFNative;
  var React = __hf.React;
  var useCurrentFrame = __hf.getFrame;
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
  var tracking = (size, caps = false) => {
    const base = size >= 96 ? -0.04 : size >= 56 ? -0.03 : size >= 28 ? -0.02 : size >= 16 ? -8e-3 : 0.01;
    return `${(base + (caps ? 0.03 : 0)).toFixed(3)}em`;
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
    const frame = useCurrentFrame();
    const k = Math.floor(frame / Math.max(1, step));
    const tile = 256;
    const ox = Math.floor(hash(k * 3 + 1) * tile);
    const oy = Math.floor(hash(k * 7 + 2) * tile);
    return __hf.h("div", { style: {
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
    return __hf.h("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: `radial-gradient(ellipse 72% 72% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) ${inner * 100}%, rgba(${c},${(strength * 0.32).toFixed(3)}) ${(mid * 100).toFixed(1)}%, rgba(${c},${strength.toFixed(3)}) 100%), radial-gradient(ellipse 100% 100% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) 60%, rgba(${c},${(strength * 0.6).toFixed(3)}) 100%)`,
      ...style
    } });
  };

  var __hf2 = window.HFNative;
  var React2 = __hf2.React;
  var spring = window.HFFrameMath.spring;
  var useCurrentFrame2 = __hf2.getFrame;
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
  var SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Songti SC", Georgia, serif';
  var type = (size, weight = 650, opts = {}) => ({
    fontFamily: opts.mono ? FONT.mono : opts.serif ? SERIF : FONT.sans,
    fontSize: size,
    fontWeight: weight,
    letterSpacing: opts.mono ? "0em" : tracking(size, opts.caps),
    lineHeight: size >= 90 ? 0.94 : size >= 50 ? 1.05 : 1.3,
    textTransform: opts.caps ? "uppercase" : void 0,
    fontVariantNumeric: "tabular-nums"
  });
  var clamp012 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var Stage = ({ look, keyLight = { x: 0.5, y: 0.08 }, fill = { x: 0.85, y: 0.9 }, horizon, intensity = 1, breathe = 0, grain, vignette, children, style }) => {
    const frame = useCurrentFrame2();
    const b = 1 + breathe * 0.12 * Math.sin(frame / 38);
    const [t, m, btm] = look.bg;
    const k = look.dark ? 0.55 * intensity * b : 0.9 * intensity;
    const f = look.dark ? 0.22 * intensity : 0.1 * intensity;
    return __hf2.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden", background: `linear-gradient(180deg, ${t} 0%, ${m} 52%, ${btm} 100%)`, ...style } },
      __hf2.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse 58% 62% at ${keyLight.x * 100}% ${keyLight.y * 100}%, ${alpha(look.light, Math.min(1, k))} 0%, ${alpha(look.light, 0)} 70%)` + (fill ? `, radial-gradient(ellipse 50% 46% at ${fill.x * 100}% ${fill.y * 100}%, ${alpha(look.accent2, f)} 0%, ${alpha(look.accent2, 0)} 72%)` : ""),
        mixBlendMode: look.dark ? "screen" : "normal"
      } }),
      horizon !== void 0 && __hf2.h("div", { style: {
        position: "absolute",
        left: "-10%",
        right: "-10%",
        top: `${horizon * 100 - 9}%`,
        height: "18%",
        background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(look.light, look.dark ? 0.28 * intensity : 0.5)} 0%, ${alpha(look.light, 0)} 70%)`,
        filter: "blur(10px)"
      } }),
      children,
      __hf2.h(Vignette, { strength: vignette ?? (look.dark ? 0.55 : 0.16), color: look.shadow, inner: 0.42 }),
      (grain ?? (look.dark ? 0.09 : 0.05)) > 0 && __hf2.h(Grain, { opacity: grain ?? (look.dark ? 0.09 : 0.05), blend: look.dark ? "soft-light" : "overlay" })
    );
  };
  var hash2 = (n) => {
    const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
    return x - Math.floor(x);
  };
  var Dust = ({ look, count = 40, seed = 1, drift = 0.25, opacity = 0.7, color }) => {
    const frame = useCurrentFrame2();
    const c = color ?? look.light;
    return __hf2.h("div", { style: { position: "absolute", inset: 0, pointerEvents: "none", opacity } }, Array.from({ length: count }, (_, i) => {
      const z = hash2(seed * 31 + i * 7.1);
      const size = 2 + z * z * 16;
      const x = ((hash2(seed * 13 + i * 3.7) * 2120 + frame * drift * (0.4 + z)) % 2120 + 2120) % 2120 - 100;
      const y = hash2(seed * 17 + i * 5.3) * 1080 - frame * drift * 0.3 * (0.5 + z);
      const tw = 0.5 + 0.5 * Math.sin(frame / (14 + z * 20) + i);
      return __hf2.h("div", { key: i, style: {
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
  var TextReveal = ({ text, start = 0, by = "char", variant = "rise", each = 18, gap, ease = EASE.snappy, style, unitStyle, out }) => {
    const frame = useCurrentFrame2();
    const units = by === "line" ? text.split("\n") : by === "word" ? text.split(/(\s+)/) : Array.from(text);
    const g = gap ?? (by === "char" ? 1.6 : by === "word" ? 4 : 7);
    let k = 0;
    const outT = out ? clamp012((frame - out.start) / (out.dur ?? 12)) : 0;
    const outE = EASE.exit(outT);
    return __hf2.h("span", { style: { display: by === "line" ? "block" : "inline", whiteSpace: "pre", ...style } }, units.map((u, i) => {
      if (by !== "line" && /^\s+$/.test(u))
        return __hf2.h("span", { key: i }, u);
      const idx = k++;
      const p = ease(clamp012((frame - start - idx * g) / each));
      const inner = { display: "inline-block", willChange: "transform" };
      if (variant === "rise") {
        inner.transform = `translateY(calc(${((1 - p) * 105 - outE * 105).toFixed(2)}% + ${((1 - p) * 0.3 - outE * 0.3).toFixed(3)}em))`;
      } else if (variant === "blur") {
        inner.opacity = p * (1 - outE);
        inner.filter = `blur(${((1 - p) * 14 + outE * 10).toFixed(2)}px)`;
        inner.transform = `translateY(${((1 - p) * 0.25 - outE * 0.15).toFixed(3)}em)`;
      } else if (variant === "drop") {
        const s = clamp012((frame - start - idx * g) / each);
        inner.opacity = clamp012(s * 3) * (1 - outE);
        inner.transform = `translateY(${((1 - EASE.overshoot(s)) * -0.6).toFixed(3)}em)`;
      } else if (variant === "scale") {
        inner.opacity = clamp012(p * 2) * (1 - outE);
        inner.transform = `scale(${(1 + (1 - p) * 0.6 + outE * 0.2).toFixed(3)})`;
        inner.filter = p < 1 ? `blur(${((1 - p) * 8).toFixed(2)}px)` : void 0;
      } else {
        inner.opacity = p * (1 - outE);
        inner.marginRight = `${((1 - p) * 0.5).toFixed(3)}em`;
      }
      const clip = variant === "rise";
      const body = __hf2.h("span", { style: { ...inner, ...unitStyle ? unitStyle(idx) : null } }, u);
      return clip ? __hf2.h("span", { key: i, style: { display: by === "line" ? "block" : "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0.06em 0.02em 0.22em", margin: "-0.06em -0.02em -0.22em" } }, body) : __hf2.h(React2.Fragment, { key: i }, body);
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

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var AbsoluteFill = __hf3.AbsoluteFill;
  var Img = __hf3.Img;
  var interpolate = window.HFFrameMath.interpolate;
  var staticFile = __hf3.staticFile;
  var useCurrentFrame3 = __hf3.getFrame;
  var Easing = window.HFFrameMath.Easing;
  var DOCUMENT_TYPEWRITER_REVEAL_DURATION = 150;
  var L = LOOKS.aurora;
  var blocks = live_layout_default.wbr.blocks;
  var leftRail = live_layout_default.wbr.leftRail;
  var rightRail = live_layout_default.wbr.rightRail;
  var PAGE_W = 1920;
  var PAGE_H = live_layout_default.wbr.pageH;
  var PAPER = "#fefcf9";
  var CARET = "#7a4dff";
  var WASH = "rgba(196,170,255,0.4)";
  var SANS = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  var ANCHORS = [
    { frame: 0, cx: 690, cy: 320, zoom: 1.42, rotX: 8, rotY: -18, sx: 0, sy: 0 },
    { frame: 26, cx: 770, cy: 390, zoom: 1.24, rotX: 6, rotY: -13, sx: 0, sy: 0 },
    { frame: 64, cx: 960, cy: 540, zoom: 0.86, rotX: 4, rotY: -6, sx: 0, sy: -10 },
    { frame: 104, cx: 960, cy: 540, zoom: 0.74, rotX: 9, rotY: -3, sx: 0, sy: -78 },
    { frame: 150, cx: 960, cy: 540, zoom: 0.746, rotX: 9, rotY: -3, sx: 0, sy: -80 }
  ];
  var PARAMS = ["cx", "cy", "zoom", "rotX", "rotY", "sx", "sy"];
  var hermite = (xs, ys) => {
    const n = xs.length;
    const d = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x));
    const m = xs.map((_, i) => i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) {
        m[i] = 0;
        m[i + 1] = 0;
        continue;
      }
      const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
      if (h > 9) {
        const k = 3 / Math.sqrt(h);
        m[i] = k * a * d[i];
        m[i + 1] = k * b * d[i];
      }
    }
    return (x) => {
      if (x <= xs[0])
        return ys[0];
      if (x >= xs[n - 1])
        return ys[n - 1];
      let i = 0;
      while (i < n - 2 && x > xs[i + 1])
        i++;
      const h = xs[i + 1] - xs[i];
      const t = (x - xs[i]) / h;
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
    };
  };
  var CURVES = Object.fromEntries(PARAMS.map((p) => [p, hermite(ANCHORS.map((k) => k.frame), ANCHORS.map((k) => k[p]))]));
  var camAt = (f) => Object.fromEntries(PARAMS.map((p) => [p, CURVES[p](f)]));
  var PERSP = 2200;
  var REVEAL_EASE = Easing.bezier(0.4, 0, 0.6, 1);
  var cueFor = (i) => 8 + Math.floor(i / 2) * 4.4;
  var WIPE = 9;
  var PAST_WEEKS = [
    { week: "2026 第 27 周", date: "7月3日", title: "2026-W27 · Brand Weekly" },
    { week: "2026 第 26 周", date: "6月26日", title: "2026-W26 · Brand Weekly" },
    { week: "2026 第 25 周", date: "6月19日", title: "2026-W25 · Brand Weekly" },
    { week: "2026 第 24 周", date: "6月12日", title: "2026-W24 · Brand Weekly" },
    { week: "2026 第 23 周", date: "6月5日", title: "2026-W23 · Brand Weekly" },
    { week: "2026 第 22 周", date: "5月29日", title: "2026-W22 · Brand Weekly" }
  ];
  var WEEK_Y0 = 228;
  var WEEK_H = 56;
  var WEEK_CUE = (i) => 66 + i * 5;
  var WEEK_DROP = Easing.bezier(0.2, 1.15, 0.3, 1);
  var memberH2 = /* @__PURE__ */ new Set();
  {
    let seenH2 = 0;
    blocks.forEach((b, i) => {
      if (b.tag === "h2" && seenH2++ > 0)
        memberH2.add(i);
    });
  }
  var DocumentTypewriterReveal = () => {
    const frame = useCurrentFrame3();
    const cam = camAt(frame);
    let caretIdx = -1;
    blocks.forEach((_, i) => {
      if (frame >= cueFor(i) && frame <= cueFor(i) + WIPE + 2)
        caretIdx = i;
    });
    const idleBlink = frame < cueFor(0) ? Math.floor(frame / 4) % 2 === 0 ? 1 : 0.25 : 0;
    const tagIn = ramp(frame, 100, 20, EASE.out);
    return __hf3.h(
      AbsoluteFill,
      { style: { fontFamily: FONT.sans, overflow: "hidden" } },
      __hf3.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: 0.02 }, fill: { x: 0.88, y: 0.95 }, horizon: 0.9, breathe: 0.7, intensity: 0.9 },
        __hf3.h(Dust, { look: L, count: 24, seed: 9, drift: 0.16, opacity: 0.4 })
      ),
      __hf3.h(
        AbsoluteFill,
        { style: { transform: `translate(${cam.sx.toFixed(2)}px, ${cam.sy.toFixed(2)}px)` } },
        __hf3.h(
          "div",
          { style: { position: "absolute", inset: 0, perspective: `${(PERSP * cam.zoom).toFixed(2)}px`, perspectiveOrigin: "960px 540px" } },
          __hf3.h(
            "div",
            { style: {
              position: "absolute",
              width: PAGE_W,
              height: PAGE_H,
              zoom: cam.zoom,
              transform: `translate(${(960 / cam.zoom - cam.cx).toFixed(3)}px, ${(540 / cam.zoom - cam.cy).toFixed(3)}px) rotateY(${cam.rotY.toFixed(3)}deg) rotateX(${cam.rotX.toFixed(3)}deg)`,
              transformOrigin: `${cam.cx.toFixed(2)}px ${cam.cy.toFixed(2)}px`,
              transformStyle: "preserve-3d"
            } },
            __hf3.h("div", { style: {
              position: "absolute",
              left: -220,
              top: -180,
              width: PAGE_W + 440,
              height: PAGE_H + 400,
              pointerEvents: "none",
              background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.accent, 0.34)} 0%, ${alpha(L.accent2, 0.1)} 55%, transparent 72%)`,
              transform: "translateZ(-40px)"
            } }),
            __hf3.h(
              "div",
              { style: {
                position: "absolute",
                left: 0,
                top: 0,
                width: PAGE_W,
                height: PAGE_H,
                borderRadius: 26,
                overflow: "hidden",
                background: PAPER,
                boxShadow: `0 0 0 1.5px ${alpha("#ffffff", 0.35)}, 0 70px 160px -20px ${alpha(L.shadow, 0.95)}, 0 20px 60px ${alpha("#000000", 0.55)}`
              } },
              __hf3.h(Img, { src: staticFile("textures/live/wbr-full.png"), style: { position: "absolute", width: PAGE_W, height: PAGE_H } }),
              blocks.map((p, i) => {
                const cue = cueFor(i);
                const coverT = interpolate(frame, [cue, cue + WIPE], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: REVEAL_EASE });
                const bx = p.tag === "li" ? p.x - 28 : p.x - 4;
                const by = p.y - 3;
                const bw = p.w + (p.tag === "li" ? 34 : 10) + (p.tag === "li" ? 24 : 120);
                const bh = p.h + 6;
                const caretX = bx + bw * (1 - coverT);
                const caretH = Math.min(22, p.h - 2);
                const nameCue = cue + WIPE + 4;
                const nameGrow = memberH2.has(i) ? interpolate(frame, [nameCue, nameCue + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.2, 1) }) : 0;
                const textRight = p.x + p.w + 6;
                return __hf3.h(
                  React3.Fragment,
                  { key: i },
                  nameGrow > 0 ? __hf3.h("div", { style: { position: "absolute", left: p.x - 4, top: p.y - 1, width: (p.w + 10) * nameGrow, height: p.h + 2, background: WASH, borderRadius: 4, mixBlendMode: "multiply" } }) : null,
                  coverT > 0 ? __hf3.h(
                    "div",
                    { style: { position: "absolute", left: bx, top: by, width: bw, height: bh, overflow: "hidden" } },
                    __hf3.h("div", { style: { position: "absolute", right: 0, top: 0, bottom: 0, width: `${coverT * 100}%`, background: PAPER } })
                  ) : null,
                  i === caretIdx ? __hf3.h("div", { style: {
                    position: "absolute",
                    left: Math.min(caretX, textRight),
                    top: p.y + (p.h - caretH) / 2,
                    width: 3,
                    height: caretH,
                    background: CARET,
                    borderRadius: 2,
                    boxShadow: `0 0 8px ${alpha(CARET, 0.6)}, 0 0 20px ${alpha(L.accent, 0.45)}`,
                    opacity: coverT > 0 ? 1 : interpolate(frame, [cue + WIPE, cue + WIPE + 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
                  } }) : null
                );
              }),
              idleBlink > 0 ? __hf3.h("div", { style: { position: "absolute", left: blocks[0].x - 4, top: blocks[0].y + 3, width: 3, height: 22, background: CARET, borderRadius: 2, opacity: idleBlink, boxShadow: `0 0 8px ${alpha(CARET, 0.6)}` } }) : null,
              [
                { rail: leftRail, cue: 54, inner: "right" },
                { rail: rightRail, cue: 62, inner: "left" }
              ].map(({ rail, cue, inner }, i) => {
                const t = interpolate(frame, [cue, cue + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.2, 1) });
                const lineFade = interpolate(frame, [cue + 10, cue + 24], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                return __hf3.h(
                  React3.Fragment,
                  { key: `rail${i}` },
                  t < 1 ? __hf3.h("div", { style: { position: "absolute", left: rail.x, top: rail.y + rail.h * t, width: rail.w, height: rail.h * (1 - t), background: PAPER } }) : null,
                  frame >= cue && lineFade > 0 ? __hf3.h("div", { style: { position: "absolute", left: inner === "right" ? rail.x + rail.w - 2 : rail.x, top: rail.y, width: 2, height: rail.h * t, background: CARET, opacity: lineFade, boxShadow: `0 0 10px ${alpha(L.accent, 0.6)}` } }) : null
                );
              }),
              PAST_WEEKS.map((w, i) => {
                const cue = WEEK_CUE(i);
                if (frame < cue)
                  return null;
                const t = interpolate(frame, [cue, cue + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: WEEK_DROP });
                const appear = interpolate(frame, [cue, cue + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                const air = Math.max(0, 1 - t);
                return __hf3.h(
                  "div",
                  { key: w.week, style: {
                    position: "absolute",
                    left: 4,
                    top: WEEK_Y0 + i * WEEK_H,
                    width: leftRail.w - 8,
                    height: WEEK_H,
                    transform: `translateY(${-48 * air}px)`,
                    opacity: appear,
                    boxShadow: air > 0.02 ? `0 ${12 * air}px ${24 * air}px rgba(40,20,60,${0.2 * air})` : "none",
                    background: PAPER,
                    borderBottom: "1px solid rgba(31,41,55,0.07)",
                    padding: "8px 10px 0",
                    boxSizing: "border-box",
                    fontFamily: SANS
                  } },
                  __hf3.h(
                    "div",
                    { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline" } },
                    __hf3.h("span", { style: { fontSize: 13, fontWeight: 500, color: "#1f2937" } }, w.week),
                    __hf3.h("span", { style: { fontSize: 10, color: "#9ca3af" } }, w.date)
                  ),
                  __hf3.h("div", { style: { marginTop: 2, fontSize: 11, color: "#6b7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, w.title)
                );
              }),
              __hf3.h("div", { style: { position: "absolute", left: 0, right: 0, top: 0, height: 3, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)" } })
            )
          )
        )
      ),
      __hf3.h(
        "div",
        { style: { position: "absolute", left: 250, top: 930, display: "flex", alignItems: "baseline", gap: 0, ...type(84, 760), color: L.ink, opacity: tagIn > 0 ? 1 : 0 } },
        __hf3.h(TextReveal, { text: "From idea", by: "word", variant: "rise", start: 100, each: 16, gap: 3 }),
        __hf3.h(TextReveal, { text: "to launch.", by: "word", variant: "rise", start: 108, each: 16, gap: 3, style: { color: L.accent, marginLeft: "0.26em" } })
      )
    );
  };

  window.HFScene = DocumentTypewriterReveal;
})();
