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
  var Backdrop = ({ tone = "light", light = { x: 0.32, y: 0.18 }, accent, grain, vignette, drift = 0, style }) => {
    const frame = useCurrentFrame();
    const dark = tone === "dark";
    const dx = drift * Math.sin(frame / 90);
    const dy = drift * 0.6 * Math.cos(frame / 110);
    const base = dark ? "linear-gradient(180deg, #13151b 0%, #0c0d11 55%, #08090c 100%)" : "linear-gradient(180deg, #f6f6f4 0%, #efefec 55%, #e8e8e4 100%)";
    const glow = dark ? "rgba(150,160,200,0.16)" : "rgba(255,255,255,0.95)";
    const lx = `calc(${light.x * 100}% + ${dx.toFixed(2)}px)`;
    const ly = `calc(${light.y * 100}% + ${dy.toFixed(2)}px)`;
    const tint = accent ? `radial-gradient(ellipse 55% 60% at ${(1 - light.x) * 100}% ${(1 - light.y * 0.4) * 100}%, rgba(${rgb(accent)},${dark ? 0.14 : 0.07}) 0%, rgba(${rgb(accent)},0) 70%), ` : "";
    return __hf.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden", background: base, ...style } },
      __hf.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: `${tint}radial-gradient(ellipse 62% 70% at ${lx} ${ly}, ${glow} 0%, rgba(255,255,255,0) 72%)`
      } }),
      __hf.h(Vignette, { strength: vignette ?? (dark ? 0.5 : 0.14), color: dark ? "#000000" : "#2a2c36", inner: 0.45 }),
      (grain ?? (dark ? 0.08 : 0.05)) > 0 && __hf.h(Grain, { opacity: grain ?? (dark ? 0.08 : 0.05), blend: dark ? "soft-light" : "overlay" })
    );
  };

  var __hf2 = window.HFNative;
  var React2 = __hf2.React;
  var AbsoluteFill = __hf2.AbsoluteFill;
  var useCurrentFrame2 = __hf2.getFrame;
  var useVideoConfig = __hf2.getConfig;
  var VerticalTicker = ({ columns, backgroundColor = "#000", maskHeight = 200, tiltDeg = 20, perspective = 1e3, scale = 1.2, columnWidth = 400, gap = 30 }) => {
    return __hf2.h(
      AbsoluteFill,
      { style: { backgroundColor, overflow: "hidden" } },
      __hf2.h("div", { style: {
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        gap,
        transform: `perspective(${perspective}px) rotateX(${tiltDeg}deg) scale(${scale})`,
        transformOrigin: "center center"
      } }, columns.map((col, idx) => __hf2.h(Column, { key: idx, ...col, width: columnWidth, gap }))),
      __hf2.h("div", { style: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: maskHeight,
        background: `linear-gradient(to bottom, ${backgroundColor} 0%, transparent 100%)`,
        zIndex: 10
      } }),
      __hf2.h("div", { style: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: maskHeight,
        background: `linear-gradient(to top, ${backgroundColor} 0%, transparent 100%)`,
        zIndex: 10
      } })
    );
  };
  var Column = ({ items, durationInSeconds, direction, width, gap }) => {
    const frame = useCurrentFrame2();
    const { fps } = useVideoConfig();
    const loopFrames = durationInSeconds * fps;
    const progress = frame % loopFrames / loopFrames;
    const translateY = direction === -1 ? progress * -50 : -50 + progress * 50;
    return __hf2.h(
      "div",
      { style: { width, height: "100%", display: "flex", flexDirection: "column" } },
      __hf2.h("div", { style: {
        display: "flex",
        flexDirection: "column",
        transform: `translateY(${translateY}%)`,
        willChange: "transform"
      } }, [...items, ...items].map((node, i) => __hf2.h("div", { key: i, style: { marginBottom: gap } }, node)))
    );
  };

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var AbsoluteFill2 = __hf3.AbsoluteFill;
  var Img = __hf3.Img;
  var interpolate = window.HFFrameMath.interpolate;
  var staticFile = __hf3.staticFile;
  var useCurrentFrame3 = __hf3.getFrame;
  var useVideoConfig2 = __hf3.getConfig;
  var PAGE_WATERFALL_WALL_DURATION = 150;
  var BG = "#0d0e13";
  var ZOOM = 1.2;
  var PUSH = 0.06;
  var shot = (file) => __hf3.h(
    "div",
    { style: {
      position: "relative",
      borderRadius: 20,
      overflow: "hidden",
      background: "#fefcf9",
      boxShadow: "0 2px 4px rgba(0,0,0,0.35), 0 22px 48px -12px rgba(0,0,0,0.6)"
    } },
    __hf3.h(Img, { src: staticFile(`textures/live/${file}`), style: { width: "100%", display: "block" } }),
    __hf3.h("div", { style: {
      position: "absolute",
      inset: 0,
      borderRadius: 20,
      pointerEvents: "none",
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1px 0 rgba(255,255,255,0.9)"
    } })
  );
  var buildColumns = (loops) => [
    {
      items: ["card1.png", "card2.png", "card3.png", "card10.png"].map(shot),
      durationInSeconds: loops[0],
      direction: -1
    },
    {
      items: ["card4.png", "card5.png", "card6.png"].map(shot),
      durationInSeconds: loops[1],
      direction: 1
    },
    {
      items: ["card7.png", "card8.png", "card9.png"].map(shot),
      durationInSeconds: loops[2],
      direction: -1
    }
  ];
  var FADE_TOP = "linear-gradient(to bottom, #111319 0%, rgba(17,19,25,0.85) 10%, rgba(17,19,25,0) 30%)";
  var FADE_BOTTOM = "linear-gradient(to top, #08090c 0%, rgba(8,9,12,0.8) 8%, rgba(8,9,12,0) 22%)";
  var Wall = ({ loops, zoom }) => __hf3.h(
    AbsoluteFill2,
    null,
    __hf3.h(
      "div",
      { style: { position: "absolute", left: 0, top: 0, width: 1920 / zoom, height: 1080 / zoom, zoom } },
      __hf3.h(VerticalTicker, { columns: buildColumns(loops), backgroundColor: "transparent", maskHeight: 0, scale: 1, columnWidth: 420, gap: 26 })
    ),
    __hf3.h(AbsoluteFill2, { style: { background: "linear-gradient(to bottom, rgba(13,14,19,0.5) 0%, rgba(13,14,19,0) 50%)", pointerEvents: "none" } }),
    __hf3.h(AbsoluteFill2, { style: { background: FADE_TOP, pointerEvents: "none" } }),
    __hf3.h(AbsoluteFill2, { style: { background: FADE_BOTTOM, pointerEvents: "none" } })
  );
  var PageWaterfallWall = () => {
    const frame = useCurrentFrame3();
    const { durationInFrames } = useVideoConfig2();
    const push = interpolate(frame, [0, durationInFrames], [1, 1 + PUSH], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return __hf3.h(
      AbsoluteFill2,
      { style: { backgroundColor: BG } },
      __hf3.h(Backdrop, { tone: "dark", light: { x: 0.5, y: 0.42 }, accent: "#5b63d3", grain: 0, vignette: 0 }),
      __hf3.h(Wall, { loops: [12, 9, 14], zoom: ZOOM * push }),
      __hf3.h(AbsoluteFill2, { style: { background: "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(5,6,10,0) 55%, rgba(5,6,10,0.55) 100%)", pointerEvents: "none" } }),
      __hf3.h(Grain, { opacity: 0.08, blend: "soft-light" })
    );
  };

  window.HFScene = PageWaterfallWall;
})();
