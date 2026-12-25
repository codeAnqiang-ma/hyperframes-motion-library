(() => {
  var __hf = window.HFNative;
  var React = __hf.React;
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
    const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
    const fp = Math.max(0, Math.min(1, frameProgress));
    const cp = Math.max(0, Math.min(1, cutProgress));
    return __hf.h(
      "svg",
      { width: size, height: size, viewBox: "0 0 128 128", style: { display: "block", overflow: "visible", ...style } },
      __hf.h(
        "defs",
        null,
        __hf.h(
          "clipPath",
          { id: `f${id}` },
          __hf.h("rect", { x: 16, y: 0, width: 96 * fp, height: 128 })
        ),
        __hf.h(
          "clipPath",
          { id: `c${id}` },
          __hf.h("polygon", { points: `56,84 ${56 + 36 * cp},${84 - 36 * cp} ${84 + 36 * cp},${84 - 36 * cp} 84,84` })
        )
      ),
      fp > 0 && __hf.h("path", { d: MARK_PATHS.frame, fill: frameColor ?? (tone === "dark" ? BRAND.paper : BRAND.ink), clipPath: fp < 1 ? `url(#f${id})` : void 0 }),
      cp > 0 && __hf.h("path", { d: MARK_PATHS.cut, fill: cutColor ?? BRAND.amber, clipPath: cp < 1 ? `url(#c${id})` : void 0 })
    );
  };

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
  var r1 = (x) => Math.round(x * 10) / 10;
  var softShadow = (elevation, opts = {}) => {
    const e = Math.max(0, elevation);
    const c = rgb(opts.color ?? "#10121a");
    const s = opts.strength ?? 1;
    const contactA = 0.12 * s / (1 + e / 24);
    const ambientA = (0.08 + Math.min(e, 64) / 64 * 0.22) * s;
    return `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), 0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`;
  };
  var innerHighlight = (alpha = 0.8) => `inset 0 1px 0 rgba(255,255,255,${alpha})`;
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
  var SpeedBlur = ({ vx, vy = 0, amount = 0.45, max = 36, children, style }) => {
    const rid = React3.useId().replace(/[^a-zA-Z0-9]/g, "");
    const speed = Math.hypot(vx, vy);
    const sd = Math.min(max, speed * amount);
    const fill = { position: "absolute", inset: 0 };
    if (sd < 0.35)
      return __hf3.h("div", { style: { ...fill, ...style } }, children);
    const deg = Math.atan2(vy, vx) * 180 / Math.PI;
    const id = `speedblur-${rid}`;
    return __hf3.h(
      "div",
      { style: { ...fill, ...style } },
      __hf3.h(
        "svg",
        { width: 0, height: 0, style: { position: "absolute" }, "aria-hidden": true },
        __hf3.h(
          "filter",
          { id, x: "-50%", y: "-50%", width: "200%", height: "200%", colorInterpolationFilters: "sRGB" },
          __hf3.h("feGaussianBlur", { stdDeviation: `${sd.toFixed(2)} 0`, edgeMode: "none" })
        )
      ),
      __hf3.h(
        "div",
        { style: { ...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})` } },
        __hf3.h("div", { style: { ...fill, transform: `rotate(${-deg}deg)` } }, children)
      )
    );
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
  var Easing = window.HFFrameMath.Easing;
  var spring = window.HFFrameMath.spring;
  var TIMELINE_TRAVEL_DURATION = 160;
  var W = 1920;
  var AXIS_Y = 700;
  var TICK_GAP = 1400;
  var TICKS = [
    // video-shotcraft 的版本史（2026 年 7 月起，按月一个大版本）；year = 卡片/刻度上的日期，far = 背景视差大字（月份）
    { label: "v1.0", year: "Jul 2026", far: "Jul", x: 960, title: "Public launch", desc: "Shot recipe cards, a template and a gallery.", metric: "Video render" },
    { label: "v2.0", year: "Aug 2026", far: "Aug", x: 960 + TICK_GAP, title: "Camera & sound", desc: "2.5D camera moves with beat-synced SFX.", metric: "Beat-synced cuts" },
    { label: "v3.0", year: "Sep 2026", far: "Sep", x: 960 + TICK_GAP * 2, title: "Motion workbench", desc: "Every part, shown in one place.", metric: "Live preview" },
    { label: "Today", year: "Oct 2026", far: "Oct", x: 960 + TICK_GAP * 3, title: "One-prompt promos", desc: "Start the project. Let the team ship it.", metric: "Any coding agent" }
  ];
  var WORLD_W = 960 + TICK_GAP * 3 + 960;
  var TRAVEL_START = 12;
  var TRAVEL_END = 104;
  var ZOOM_END = 114;
  var camXAt = (f) => {
    const total = TICKS[3].x - 960;
    const t = interpolate(f, [TRAVEL_START, TRAVEL_END], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const eased = interpolate(t, [0, 0.15, 0.88, 1], [0, 0.055, 0.9, 1], {
      easing: Easing.inOut(Easing.quad)
    });
    return eased * total;
  };
  var popFrameOf = (tickX) => {
    for (let f = TRAVEL_START; f <= TRAVEL_END; f++) {
      if (camXAt(f) >= tickX - 960)
        return f;
    }
    return TRAVEL_END;
  };
  var CARD_W = 360;
  var CARD_H = 240;
  var STEM = 36;
  var MilestoneCard = ({ i }) => {
    const t = TICKS[i];
    const hero = i === TICKS.length - 1;
    return __hf4.h(
      "div",
      { style: {
        width: CARD_W,
        height: CARD_H,
        boxSizing: "border-box",
        borderRadius: 18,
        padding: "24px 26px",
        background: hero ? "linear-gradient(180deg, #ffffff 0%, #f7f7ff 100%)" : "#ffffff",
        border: hero ? "1px solid rgba(91,99,211,0.35)" : `1px solid ${G.hairline}`,
        boxShadow: `${innerHighlight(0.9)}, ${softShadow(hero ? 18 : 8, { strength: hero ? 1.3 : 1 })}`,
        display: "flex",
        flexDirection: "column",
        fontFamily: FONT.sans
      } },
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 10 } },
        __hf4.h("div", { style: {
          height: 30,
          padding: "0 12px",
          borderRadius: 8,
          background: hero ? G.accent : G.fill,
          color: hero ? "#fff" : G.ink2,
          fontFamily: FONT.mono,
          fontSize: 18,
          fontWeight: 650,
          lineHeight: "30px"
        } }, hero ? "v4.0" : t.label),
        __hf4.h("div", { style: { marginLeft: "auto", fontSize: 20, color: G.ink3, fontVariantNumeric: "tabular-nums" } }, t.year)
      ),
      __hf4.h("div", { style: { marginTop: 18, fontSize: 32, fontWeight: 700, letterSpacing: tracking(32), color: G.ink1 } }, t.title),
      __hf4.h("div", { style: { marginTop: 8, fontSize: 23, lineHeight: 1.3, color: G.ink2 } }, t.desc),
      __hf4.h(
        "div",
        { style: { marginTop: "auto", display: "flex", alignItems: "center", gap: 8, fontSize: 20, fontWeight: 600, color: hero ? G.accent : G.ink3 } },
        __hf4.h("div", { style: { width: 8, height: 8, borderRadius: 4, background: hero ? G.accent : "#c4c6cc" } }),
        t.metric
      )
    );
  };
  var TickStop = ({ i, frame }) => {
    const tick = TICKS[i];
    const hero = i === TICKS.length - 1;
    const pop = popFrameOf(tick.x) - 6;
    const s = spring({
      frame: frame - pop,
      fps: 30,
      config: { damping: 11, stiffness: 160, mass: 0.9 },
      // 明显过冲
      durationInFrames: 26
    });
    const appeared = frame >= pop;
    const lit = interpolate(frame, [pop, pop + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return __hf4.h(
      "div",
      { style: { position: "absolute", left: tick.x, top: 0 } },
      __hf4.h("div", { style: {
        position: "absolute",
        left: -16,
        top: AXIS_Y - 16,
        width: 32,
        height: 32,
        borderRadius: 16,
        background: hero ? "rgba(91,99,211,0.16)" : "rgba(20,22,28,0.06)",
        transform: `scale(${(0.6 + 0.4 * lit).toFixed(3)})`
      } }),
      __hf4.h("div", { style: {
        position: "absolute",
        left: -8,
        top: AXIS_Y - 8,
        width: 16,
        height: 16,
        borderRadius: 8,
        boxSizing: "border-box",
        border: `3px solid ${hero ? G.accent : G.ink1}`,
        background: lit > 0.5 ? hero ? G.accent : G.ink1 : "#f4f4f2"
      } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: -110, top: AXIS_Y + 34, width: 220, textAlign: "center", fontFamily: FONT.sans } },
        __hf4.h("div", { style: { fontWeight: 720, fontSize: 40, letterSpacing: tracking(40), color: hero ? G.accent : G.ink1 } }, tick.label),
        __hf4.h("div", { style: { marginTop: 2, fontSize: 28, fontWeight: 500, color: G.ink3, fontVariantNumeric: "tabular-nums" } }, tick.year)
      ),
      appeared && __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("div", { style: {
          position: "absolute",
          left: -0.5,
          top: AXIS_Y - 8 - STEM * Math.min(1, s),
          width: 1,
          height: STEM * Math.min(1, s),
          background: hero ? "rgba(91,99,211,0.5)" : "rgba(20,22,28,0.22)"
        } }),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: -CARD_W / 2,
            top: AXIS_Y - 8 - STEM - CARD_H,
            transform: `scaleY(${s}) scaleX(${0.85 + 0.15 * s})`,
            transformOrigin: "50% 100%",
            opacity: Math.min(1, s * 2)
          } },
          __hf4.h(MilestoneCard, { i })
        )
      )
    );
  };
  var TimelineTravel = () => {
    const frame = useCurrentFrame2();
    const camX = camXAt(frame);
    const vx = -(camXAt(frame + 0.5) - camXAt(frame - 0.5));
    const zoom = interpolate(frame, [TRAVEL_END, ZOOM_END], [1, 1.28], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const headIn = interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    return __hf4.h(
      "div",
      { style: { width: W, height: 1080, overflow: "hidden", position: "relative", fontFamily: FONT.sans } },
      __hf4.h(Backdrop, { tone: "light", light: { x: 0.5, y: 0.22 }, accent: G.accent, vignette: 0.16, grain: 0 }),
      __hf4.h("div", { style: {
        position: "absolute",
        inset: 0,
        transform: `scale(${(1 + (zoom - 1) * 0.35).toFixed(4)})`,
        transformOrigin: "50% 62%"
      } }, TICKS.map((t, i) => {
        const d = Math.abs(camX - i * TICK_GAP) / TICK_GAP;
        const op = Math.max(0, 1 - d / 0.62);
        if (op <= 0)
          return null;
        return __hf4.h("div", { key: i, style: {
          position: "absolute",
          left: 960 + i * TICK_GAP * 0.35 - camX * 0.35 - 500,
          width: 1e3,
          top: 210,
          textAlign: "center",
          fontSize: 280,
          lineHeight: 1,
          fontWeight: 800,
          letterSpacing: "-0.05em",
          color: `rgba(20,22,28,${(0.04 * op).toFixed(4)})`,
          fontVariantNumeric: "tabular-nums"
        } }, t.far);
      })),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 62%" } },
        __hf4.h(
          SpeedBlur,
          { vx, amount: 0.16, max: 9 },
          __hf4.h(
            "div",
            { style: { position: "absolute", left: 0, top: 0, width: WORLD_W, height: 1080, transform: `translateX(${(-camX).toFixed(2)}px)` } },
            __hf4.h("div", { style: {
              position: "absolute",
              left: 200,
              top: AXIS_Y - 1,
              width: WORLD_W - 400,
              height: 2,
              background: "linear-gradient(90deg, rgba(20,22,28,0) 0%, rgba(20,22,28,0.22) 4%, rgba(20,22,28,0.22) 96%, rgba(20,22,28,0) 100%)"
            } }),
            Array.from({ length: 22 }).map((_, i) => i % 5 === 0 ? null : __hf4.h("div", { key: i, style: {
              position: "absolute",
              left: 960 + i * (TICK_GAP / 5) - 1,
              top: AXIS_Y - 9,
              width: 2,
              height: 18,
              background: "rgba(20,22,28,0.2)",
              borderRadius: 1
            } })),
            TICKS.map((_, i) => __hf4.h(TickStop, { key: i, i, frame }))
          )
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 120, top: 96, opacity: headIn, transform: `translateY(${((1 - headIn) * 8).toFixed(2)}px)` } },
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 650, letterSpacing: tracking(30, true), textTransform: "uppercase", color: G.accent } },
          __hf4.h(ShotcraftMark, { size: 36, tone: "light" }),
          "Release history"
        ),
        __hf4.h("div", { style: { marginTop: 6, fontSize: 56, fontWeight: 720, letterSpacing: tracking(56), color: G.ink1 } }, "Shipping every month")
      ),
      __hf4.h(Grain, { opacity: 0.05 })
    );
  };

  window.HFScene = TimelineTravel;
})();
