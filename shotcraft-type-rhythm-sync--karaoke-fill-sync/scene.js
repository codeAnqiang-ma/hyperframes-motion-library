(() => {
  var __hf = window.HFNative;
  var React = __hf.React;

  var __hf2 = window.HFNative;
  var React2 = __hf2.React;
  var SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial, sans-serif';
  var MONO = '"SF Mono", "JetBrains Mono", Menlo, monospace';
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
    sideBar: "#5a5a58",
    // —— 新增令牌 ——
    font: SANS,
    // 系统无衬线字体栈
    mono: MONO,
    // 等宽字体栈
    canvas: "#f1f1ef",
    // dashboard 内容区底色（比 bg 略亮）
    ink1: "#17181c",
    // 主文字（带一点冷调的近黑，替代纯黑）
    ink2: "#5d5f66",
    // 次级文字
    ink3: "#9b9da3",
    // 三级文字 / 占位提示
    fill: "#f3f3f1",
    // 浅填充（chip / 图标底 / 输入框）
    fill2: "#e7e7e4",
    // 中填充（图表底色 / 未激活柱）
    hairline: "rgba(20,22,28,0.08)",
    // 1px 发丝线颜色（用法：border: `1px solid ${G.hairline}`）
    hairlineStrong: "rgba(20,22,28,0.13)",
    // 稍强的发丝线（输入框 / 分隔）
    accent: "#5b63d3",
    // 唯一强调色：安静的靛蓝
    accentSoft: "rgba(91,99,211,0.11)",
    // 强调色浅底（chip / 选中态）
    dark: "#111216",
    // 带色相的深色场景底（替代 #000）
    darkSurface: "#18191e",
    // 深色场景里的卡片面
    shadowSm: "inset 0 1px 0 rgba(255,255,255,0.85), 0 1px 2px rgba(16,18,24,0.06), 0 6px 18px -6px rgba(16,18,24,0.10)",
    shadowMd: "inset 0 1px 0 rgba(255,255,255,0.85), 0 2px 4px rgba(16,18,24,0.06), 0 16px 40px -12px rgba(16,18,24,0.18)",
    shadowLg: "inset 0 1px 0 rgba(255,255,255,0.85), 0 4px 10px rgba(16,18,24,0.08), 0 36px 80px -20px rgba(16,18,24,0.30)"
  };
  var P = {
    light: {
      canvas: "linear-gradient(180deg, #f4f4f2 0%, #eeeeeb 100%)",
      surface: G.card,
      raised: "#fafaf9",
      line: G.hairline,
      line2: G.hairlineStrong,
      ink: G.ink1,
      ink2: G.ink2,
      ink3: G.ink3,
      fill: G.fill,
      fill2: G.fill2,
      chart: "#dcdde1",
      chart2: "#c4c6cc",
      accent: G.accent,
      accentSoft: G.accentSoft,
      side: "linear-gradient(180deg, #1c1d22 0%, #16171b 100%)",
      sideLine: "rgba(255,255,255,0.06)",
      sideInk: "rgba(255,255,255,0.94)",
      sideInk2: "rgba(255,255,255,0.56)",
      sideInk3: "rgba(255,255,255,0.32)",
      sideFill: "rgba(255,255,255,0.075)",
      ring: "#ffffff",
      shadow: G.shadowSm,
      avatar: ["#e4e4e1", "#d9dade", "#e9e6df", "#dfe1e8"],
      avatarInk: "#4a4c53"
    },
    dark: {
      canvas: "linear-gradient(180deg, #121318 0%, #0e0f13 100%)",
      surface: G.darkSurface,
      raised: "#141519",
      line: "rgba(255,255,255,0.07)",
      line2: "rgba(255,255,255,0.12)",
      ink: "#ededf0",
      ink2: "#a3a5ad",
      ink3: "#6c6e76",
      fill: "rgba(255,255,255,0.05)",
      fill2: "rgba(255,255,255,0.08)",
      chart: "rgba(255,255,255,0.10)",
      chart2: "rgba(255,255,255,0.18)",
      accent: "#8088f0",
      accentSoft: "rgba(128,136,240,0.16)",
      side: "linear-gradient(180deg, #0c0d10 0%, #0a0b0e 100%)",
      sideLine: "rgba(255,255,255,0.06)",
      sideInk: "rgba(255,255,255,0.94)",
      sideInk2: "rgba(255,255,255,0.52)",
      sideInk3: "rgba(255,255,255,0.28)",
      sideFill: "rgba(255,255,255,0.07)",
      ring: G.darkSurface,
      shadow: "inset 0 1px 0 rgba(255,255,255,0.05), 0 1px 2px rgba(0,0,0,0.35), 0 8px 24px -8px rgba(0,0,0,0.55)",
      avatar: ["#2b2c33", "#33343b", "#2a2d38", "#30302f"],
      avatarInk: "#c9cad0"
    }
  };

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var useCurrentFrame = __hf3.getFrame;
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
    const h2 = hex.replace("#", "");
    const f = h2.length === 3 ? h2.split("").map((c) => c + c).join("") : h2.slice(0, 6);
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
    return __hf3.h("div", { style: {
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
    return __hf3.h("div", { style: {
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
    return __hf3.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden", background: base, ...style } },
      __hf3.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: `${tint}radial-gradient(ellipse 62% 70% at ${lx} ${ly}, ${glow} 0%, rgba(255,255,255,0) 72%)`
      } }),
      __hf3.h(Vignette, { strength: vignette ?? (dark ? 0.5 : 0.14), color: dark ? "#000000" : "#2a2c36", inner: 0.45 }),
      (grain ?? (dark ? 0.08 : 0.05)) > 0 && __hf3.h(Grain, { opacity: grain ?? (dark ? 0.08 : 0.05), blend: dark ? "soft-light" : "overlay" })
    );
  };

  var __hf4 = window.HFNative;
  var React4 = __hf4.React;
  var useCurrentFrame2 = __hf4.getFrame;
  var interpolate = window.HFFrameMath.interpolate;
  var KARAOKE_FILL_SYNC_DURATION = 150;
  var LINES = [
    [
      { text: "FRAME", start: 20, end: 38 },
      { text: "MOTION", start: 42, end: 75 }
    ],
    [
      { text: "CRAFT", start: 85, end: 103 },
      { text: "SHOTS", start: 107, end: 130 }
    ]
  ];
  var ALL = LINES.flat();
  var SIZE = 150;
  var FEATHER = 4;
  var ACC = [91, 99, 211];
  var INK = [23, 24, 28];
  var rgbMix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
  var KaraokeWord = ({ word, frame }) => {
    const p = interpolate(frame, [word.start, word.end], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const edge = p * (100 + FEATHER * 2) - FEATHER;
    const mask = `linear-gradient(90deg, #000 ${(edge - FEATHER).toFixed(2)}%, transparent ${(edge + FEATHER).toFixed(2)}%)`;
    const settle = ramp(frame, word.end, 10, EASE.out);
    const fillColor = rgbMix(ACC, INK, settle);
    const retract = ramp(frame, word.end, 6, EASE.swift);
    const showLine = frame >= word.start && retract < 1;
    return __hf4.h(
      "span",
      { style: { position: "relative", display: "inline-block" } },
      __hf4.h("span", { style: { color: "rgba(23,24,28,0.13)" } }, word.text),
      p > 0 && __hf4.h("span", { style: {
        position: "absolute",
        inset: 0,
        color: fillColor,
        WebkitMaskImage: mask,
        maskImage: mask
      } }, word.text),
      showLine && __hf4.h("span", { style: {
        position: "absolute",
        bottom: -6,
        height: 8,
        borderRadius: 4,
        left: `${(retract * p * 100).toFixed(2)}%`,
        width: `${(Math.max(0, p - retract * p) * 100).toFixed(2)}%`,
        background: G.accent,
        boxShadow: "0 2px 10px rgba(91,99,211,0.35)"
      } })
    );
  };
  var BARS = 48;
  var WAVE_W = 560;
  var WAVE_T0 = 14;
  var WAVE_T1 = 136;
  var h = (n) => {
    const s = Math.sin(n * 91.7 + 13.1) * 43758.5453;
    return s - Math.floor(s);
  };
  var speechAt = (f) => {
    let e = 0.06;
    for (const w of ALL) {
      const fadeIn = ramp(f, w.start - 2, 3, EASE.out);
      const fadeOut = 1 - ramp(f, w.end - 2, 4, EASE.out);
      e = Math.max(e, fadeIn * fadeOut);
    }
    return e;
  };
  var KaraokeFillSync = () => {
    const frame = useCurrentFrame2();
    const playhead = (frame - WAVE_T0) / (WAVE_T1 - WAVE_T0);
    return __hf4.h(
      "div",
      { style: { width: 1920, height: 1080, position: "relative", overflow: "hidden", fontFamily: FONT.sans } },
      __hf4.h(Backdrop, { tone: "light", light: { x: 0.5, y: 0.22 }, accent: "#5b63d3" }),
      __hf4.h("div", { style: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 60,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontSize: SIZE,
        fontWeight: 800,
        letterSpacing: tracking(SIZE, true),
        lineHeight: 1.18
      } }, LINES.map((words, li) => __hf4.h("div", { key: li, style: { display: "flex", gap: 56 } }, words.map((w) => __hf4.h(KaraokeWord, { key: w.text, word: w, frame }))))),
      __hf4.h("div", { style: {
        position: "absolute",
        left: 960 - WAVE_W / 2,
        top: 860,
        width: WAVE_W,
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      } }, Array.from({ length: BARS }, (_, i) => {
        const u = i / (BARS - 1);
        const at = WAVE_T0 + u * (WAVE_T1 - WAVE_T0);
        const env = speechAt(at);
        const amp = 0.12 + env * (0.35 + 0.65 * h(i * 3 + 1));
        const played = u <= playhead;
        return __hf4.h("div", { key: i, style: {
          width: 4,
          height: `${(amp * 100).toFixed(1)}%`,
          borderRadius: 2,
          background: played ? G.accent : "rgba(23,24,28,0.16)",
          opacity: played ? 0.9 : 1
        } });
      }))
    );
  };

  window.HFScene = KaraokeFillSync;
})();
