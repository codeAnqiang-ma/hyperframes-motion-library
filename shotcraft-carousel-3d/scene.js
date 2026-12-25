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
  var FONT = {
    sans: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif',
    mono: '"SF Mono", "JetBrains Mono", Menlo, monospace'
  };
  var tracking = (size, caps = false) => {
    const base = size >= 96 ? -0.04 : size >= 56 ? -0.03 : size >= 28 ? -0.02 : size >= 16 ? -8e-3 : 0.01;
    return `${(base + (caps ? 0.03 : 0)).toFixed(3)}em`;
  };
  var rgb = (hex2) => {
    const h = hex2.replace("#", "");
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
  var rgbOf = (hex2) => {
    const h = hex2.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var alpha = (hex2, a) => `rgba(${rgbOf(hex2)},${a})`;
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

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var CAROUSEL_3D_DURATION = 168;
  var L = LOOKS.lime;
  var N = 8;
  var RADIUS = 700;
  var CW = 340;
  var CH = 460;
  var RING_Y = 470;
  var FLOOR = CH / 2 + 10;
  var BEAT = 21;
  var DWELL = 8;
  var CARDS = [
    { name: "Beat Cuts", stat: "120", unit: "bpm", meta: "EDIT · ON THE BEAT", kind: "splits" },
    { name: "Steep Tilt", stat: "38°", unit: "tilt", meta: "CAMERA · GLIDE", kind: "climb" },
    { name: "Sound Design", stat: "−14", unit: "LUFS", meta: "SFX · HIT + WHOOSH", kind: "pulse" },
    { name: "Gauge Readout", stat: "96", unit: "%", meta: "DATA · 3 RINGS", kind: "rings" },
    { name: "Flash Cuts", stat: "10×", unit: "2 f", meta: "EDIT · STROBE", kind: "intervals" },
    { name: "Chart Rise", stat: "45", unit: "f", meta: "DATA · BAR RACE", kind: "bars" },
    { name: "Ease Curves", stat: "0.8", unit: "s", meta: "MOTION · SNAPPY", kind: "mobility" },
    { name: "Camera Path", stat: "4.2", unit: "s", meta: "FLYOVER · 2.5D", kind: "race" }
  ];
  var clamp012 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var rand = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  var mixHex = (a, b, t) => {
    const A = hex(a), B = hex(b), q = clamp012(t);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * q)).join(",")})`;
  };
  var stepPart = (f) => {
    const k = Math.floor(f / BEAT);
    const local = f - k * BEAT;
    return (k + EASE.smooth(clamp012((local - DWELL) / (BEAT - DWELL)))) / N;
  };
  var turnAt = (f) => 0.5 * (f / (N * BEAT)) + 0.5 * stepPart(f);
  var Carousel3D = () => {
    const f = useCurrentFrame3();
    const spin = turnAt(f) * 360;
    const azimuth = (i) => ((i * 360 / N - spin) % 360 + 540) % 360 - 180;
    const depthOf = (i) => (1 - Math.cos(azimuth(i) * Math.PI / 180)) / 2;
    const hlOf = (i) => EASE.smooth(clamp012(1 - Math.abs(azimuth(i)) / 26));
    const k = Math.floor(f / BEAT);
    const roll = EASE.smooth(clamp012((f - k * BEAT - DWELL) / (BEAT - DWELL)));
    const renderCard = (i, reflect) => {
      const d = depthOf(i);
      const hl = reflect ? 0 : hlOf(i);
      const face = {
        position: "absolute",
        inset: 0,
        borderRadius: 26,
        overflow: "hidden",
        boxSizing: "border-box",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        background: `linear-gradient(165deg, ${L.surface2} 0%, ${L.surface} 60%, #0f110d 100%)`,
        border: `1.5px solid ${hl > 0.01 ? alpha(L.accent, 0.25 + 0.6 * hl) : alpha("#ffffff", 0.1)}`,
        boxShadow: `inset 0 1px 0 ${alpha("#ffffff", 0.1)}`,
        ...reflect ? {
          // 透明度只能挂在叶子层：挂在 preserve-3d 容器上会把整环拍平
          opacity: 0.08,
          WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.85) 100%)",
          maskImage: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.85) 100%)"
        } : {}
      };
      const body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h(Face, { i, hl }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: L.bg[2], opacity: (0.7 * d).toFixed(3) } })
      );
      return __hf4.h(
        "div",
        { key: i, style: {
          position: "absolute",
          left: -CW / 2,
          top: -CH / 2,
          width: CW,
          height: CH,
          transformStyle: "preserve-3d",
          // 卡只做环上定位（绕 Y 公转 + 沿法向推出半径），永不绕 X/Z——永远正立
          // 转到正前方的卡沿法向多推出 44px（只平移不旋转），停靠时读作"被选中"
          transform: `rotateY(${i * 360 / N}deg) translateZ(${(RADIUS + 44 * hlOf(i)).toFixed(2)}px)`
        } },
        __hf4.h("div", { style: face }, body),
        __hf4.h("div", { style: { ...face, transform: "rotateY(180deg)" } }, body)
      );
    };
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[2] } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.5, y: 0.16 }, fill: { x: 0.5, y: 1 }, intensity: 0.5 }),
      __hf4.h("div", { style: {
        position: "absolute",
        left: 960 - 520,
        top: RING_Y + 120,
        width: 1040,
        height: 420,
        borderRadius: "50%",
        background: `radial-gradient(ellipse at 50% 40%, ${alpha(L.accent, 0.16)} 0%, ${alpha(L.accent, 0)} 65%)`
      } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, perspective: "2200px", perspectiveOrigin: `50% ${RING_Y - 60}px` } },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 960,
            top: RING_Y,
            width: 0,
            height: 0,
            transformStyle: "preserve-3d",
            transform: `translateZ(${-RADIUS}px) rotateX(-9deg)`
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            left: -RADIUS * 1.35,
            top: FLOOR - RADIUS * 1.35,
            width: RADIUS * 2.7,
            height: RADIUS * 2.7,
            borderRadius: "50%",
            transform: "rotateX(90deg)",
            background: `radial-gradient(circle, ${alpha(L.accent, 0.1)} 0%, ${alpha(L.accent, 0.03)} 45%, transparent 66%)`
          } }),
          __hf4.h(
            "svg",
            { width: RADIUS * 2.4, height: RADIUS * 2.4, viewBox: `${-RADIUS * 1.2} ${-RADIUS * 1.2} ${RADIUS * 2.4} ${RADIUS * 2.4}`, style: { position: "absolute", left: -RADIUS * 1.2, top: FLOOR - RADIUS * 1.2, transform: `rotateX(90deg) rotateZ(${spin}deg)`, overflow: "visible" } },
            __hf4.h("circle", { r: RADIUS * 1.08, fill: "none", stroke: alpha("#ffffff", 0.08), strokeWidth: 2 }),
            Array.from({ length: 96 }, (_, t) => {
              const a = t / 96 * Math.PI * 2;
              const r0 = RADIUS * (t % 12 === 0 ? 1.02 : 1.05);
              return __hf4.h("line", { key: t, x1: r0 * Math.cos(a), y1: r0 * Math.sin(a), x2: RADIUS * 1.08 * Math.cos(a), y2: RADIUS * 1.08 * Math.sin(a), stroke: t % 12 === 0 ? alpha(L.accent, 0.5) : alpha("#ffffff", 0.12), strokeWidth: t % 12 === 0 ? 3 : 2 });
            })
          ),
          __hf4.h("div", { style: { position: "absolute", transformStyle: "preserve-3d", transform: `translateY(${FLOOR * 2}px) scaleY(-1) rotateY(${-spin}deg)` } }, Array.from({ length: N }, (_, i) => renderCard(i, true))),
          __hf4.h("div", { style: { position: "absolute", transformStyle: "preserve-3d", transform: `rotateY(${-spin}deg)` } }, Array.from({ length: N }, (_, i) => renderCard(i, false)))
        )
      ),
      __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: 862, height: 120, overflow: "hidden" } }, [0, 1].map((j) => {
        const c = (k + j) % N;
        const y = (j - roll) * 120;
        return __hf4.h(
          "div",
          { key: j, style: {
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 34,
            transform: `translateY(${y.toFixed(2)}px)`,
            opacity: 1 - Math.abs(j - roll) * 0.9
          } },
          __hf4.h("span", { style: { fontFamily: FONT.mono, fontSize: 26, letterSpacing: "0.14em", color: L.accent } }, `0${c + 1} / 08`),
          __hf4.h("span", { style: { ...type(72, 750), color: L.ink } }, CARDS[c].name)
        );
      })),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 120, top: 96, display: "flex", alignItems: "center", gap: 14 } },
        __hf4.h(ShotcraftMark, { size: 30, tone: "dark" }),
        __hf4.h("div", { style: { fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.1em", color: L.ink2 } }, `${BRAND.name} · shot recipes`)
      ),
      __hf4.h("div", { style: { position: "absolute", right: 120, top: 96, fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.16em", color: L.ink3 } }, "1080P · 30 FPS")
    );
  };
  var Face = ({ i, hl }) => {
    const c = CARDS[i];
    const g = mixHex("#6b7262", L.accent, hl);
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, padding: 30 } },
      __hf4.h("div", { style: { position: "absolute", inset: 0, background: `radial-gradient(120% 55% at 30% 0%, ${alpha("#ffffff", 0.07)} 0%, transparent 60%)` } }),
      __hf4.h(
        "div",
        { style: { position: "relative", display: "flex", justifyContent: "space-between", fontFamily: FONT.mono, fontSize: 17, letterSpacing: "0.14em", color: L.ink3 } },
        __hf4.h("span", null, `SHOT ${String(i + 1).padStart(2, "0")}`),
        __hf4.h("span", { style: { color: hl > 0.5 ? L.accent : L.ink3 } }, "●")
      ),
      __hf4.h(
        "div",
        { style: { position: "relative", marginTop: 22, height: 150 } },
        __hf4.h(Graphic, { kind: c.kind, color: g, seed: i })
      ),
      __hf4.h(
        "div",
        { style: { position: "relative", marginTop: 26, display: "flex", alignItems: "baseline", gap: 10 } },
        __hf4.h("span", { style: { ...type(72, 800), color: L.ink, letterSpacing: "-0.04em" } }, c.stat),
        __hf4.h("span", { style: { ...type(28, 600), color: L.ink2 } }, c.unit)
      ),
      __hf4.h("div", { style: { position: "relative", ...type(32, 650), color: L.ink, marginTop: 10 } }, c.name),
      __hf4.h("div", { style: { position: "absolute", left: 30, bottom: 28, fontFamily: FONT.mono, fontSize: 17, letterSpacing: "0.12em", color: L.ink3 } }, c.meta)
    );
  };
  var Graphic = ({ kind, color, seed }) => {
    const W = 280, H = 150;
    const dim = alpha("#ffffff", 0.1);
    switch (kind) {
      case "climb": {
        const pts = Array.from({ length: 14 }, (_, k) => [k * (W / 13), 130 - (k % 4 < 2 ? k % 4 : 4 - k % 4) * 46 - rand(seed + k) * 10]);
        const d = pts.map((p, k) => `${k ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        return __hf4.h(
          "svg",
          { width: W, height: H },
          __hf4.h("path", { d: `${d} L${W},${H} L0,${H} Z`, fill: color, fillOpacity: 0.16 }),
          __hf4.h("path", { d, fill: "none", stroke: color, strokeWidth: 4, strokeLinejoin: "round" })
        );
      }
      case "intervals":
        return __hf4.h("svg", { width: W, height: H }, Array.from({ length: 10 }, (_, k) => __hf4.h(
          "g",
          { key: k },
          __hf4.h("rect", { x: k * 28, y: 20, width: 14, height: 130, rx: 4, fill: color }),
          __hf4.h("rect", { x: k * 28 + 16, y: 100, width: 8, height: 50, rx: 3, fill: dim })
        )));
      case "pulse": {
        const d = Array.from({ length: 57 }, (_, k) => {
          const x = k * 5;
          const beat = k % 14;
          const amp = beat < 2 ? 0 : 62 * Math.exp(-(beat - 2) * 0.32);
          const y = 75 + amp * (k % 2 ? 1 : -1) + Math.sin(k * 0.7) * 2;
          return `${k ? "L" : "M"}${x},${y.toFixed(1)}`;
        }).join(" ");
        return __hf4.h(
          "svg",
          { width: W, height: H },
          __hf4.h("path", { d, fill: "none", stroke: color, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" })
        );
      }
      case "rings":
        return __hf4.h(
          "svg",
          { width: W, height: H },
          [0.86, 0.62, 0.4].map((v, k) => {
            const r = 66 - k * 19;
            const C = 2 * Math.PI * r;
            return __hf4.h(
              "g",
              { key: k, transform: "rotate(-90 75 75)" },
              __hf4.h("circle", { cx: 75, cy: 75, r, fill: "none", stroke: dim, strokeWidth: 12 }),
              __hf4.h("circle", { cx: 75, cy: 75, r, fill: "none", stroke: color, strokeOpacity: 1 - k * 0.3, strokeWidth: 12, strokeLinecap: "round", strokeDasharray: `${C * v} ${C}` })
            );
          }),
          __hf4.h("text", { x: 168, y: 70, fontFamily: FONT.mono, fontSize: 18, fill: L.ink3, letterSpacing: "0.1em" }, "FPS"),
          __hf4.h("text", { x: 168, y: 104, fontFamily: FONT.sans, fontSize: 34, fontWeight: 700, fill: L.ink }, "30")
        );
      case "splits":
        return __hf4.h(
          "svg",
          { width: W, height: H },
          Array.from({ length: 8 }, (_, k) => {
            const w = 150 + rand(seed * 7 + k) * 110;
            return __hf4.h("rect", { key: k, x: 0, y: k * 19, width: w, height: 11, rx: 5.5, fill: k === 5 ? color : dim });
          }),
          __hf4.h("line", { x1: 210, x2: 210, y1: 0, y2: 150, stroke: color, strokeWidth: 2, strokeDasharray: "4 5" })
        );
      case "bars":
        return __hf4.h("svg", { width: W, height: H }, Array.from({ length: 7 }, (_, k) => {
          const h = 40 + rand(seed * 11 + k) * 105;
          return __hf4.h("rect", { key: k, x: k * 40, y: 150 - h, width: 26, height: h, rx: 6, fill: k === 4 ? color : dim });
        }));
      case "mobility":
        return __hf4.h("svg", { width: W, height: H }, [0, 1, 2].map((k) => __hf4.h("path", { key: k, d: `M 0 ${40 + k * 36} C 70 ${10 + k * 36}, 140 ${80 + k * 36}, 280 ${30 + k * 36}`, fill: "none", stroke: k === 1 ? color : dim, strokeWidth: k === 1 ? 5 : 4, strokeLinecap: "round" })));
      case "race":
      default:
        return __hf4.h(
          "svg",
          { width: W, height: H },
          __hf4.h("path", { d: "M 10 120 C 60 20, 120 140, 170 60 S 250 30, 270 40", fill: "none", stroke: dim, strokeWidth: 10, strokeLinecap: "round" }),
          __hf4.h("path", { d: "M 10 120 C 60 20, 120 140, 170 60", fill: "none", stroke: color, strokeWidth: 10, strokeLinecap: "round" }),
          __hf4.h("circle", { cx: 170, cy: 60, r: 12, fill: L.bg[2], stroke: color, strokeWidth: 5 }),
          __hf4.h("circle", { cx: 270, cy: 40, r: 8, fill: L.ink })
        );
    }
  };

  window.HFScene = Carousel3D;
})();
