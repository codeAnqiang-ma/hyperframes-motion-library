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
  var rgbOf = (hex) => {
    const h2 = hex.replace("#", "");
    const f = h2.length === 3 ? h2.split("").map((c) => c + c).join("") : h2.slice(0, 6);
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
  var GLOW_ORB_AMBIENT_DURATION = 170;
  var C = {
    bg: ["#071a1e", "#041114", "#02090b"],
    ink: "#eefaf7",
    ink2: "#a3c2bd",
    ink3: "#5f807b",
    teal: "#1fd1b2",
    blue: "#2f6bff",
    coral: "#ff7059"
  };
  var W = 1920;
  var H = 1080;
  var CX = W / 2;
  var CY = H / 2 + 10;
  var CARD_W = 1100;
  var CARD_H = 600;
  var h = (n) => {
    const s = Math.sin(n * 127.3) * 43758.5453;
    return s - Math.floor(s);
  };
  var TAU = Math.PI * 2;
  var ORBS = [
    { size: 1200, peak: 0.55, c: C.teal, bx: 560, by: 360, p1: 118, p2: 150, ax: 300, ay: 200, seed: 1 },
    { size: 1e3, peak: 0.5, c: C.blue, bx: 1420, by: 660, p1: 132, p2: 96, ax: 280, ay: 190, seed: 2 },
    { size: 760, peak: 0.42, c: C.coral, bx: 1240, by: 220, p1: 104, p2: 142, ax: 300, ay: 160, seed: 3 }
  ];
  var orbPos = (o, t) => {
    const f1 = h(o.seed * 7 + 1) * TAU, f2 = h(o.seed * 7 + 2) * TAU, f3 = h(o.seed * 7 + 3) * TAU, f4 = h(o.seed * 7 + 4) * TAU;
    return {
      x: o.bx + o.ax * (0.62 * Math.sin(TAU * t / o.p1 + f1) + 0.38 * Math.sin(TAU * t / o.p2 + f2)),
      y: o.by + o.ay * (0.6 * Math.sin(TAU * t / o.p2 + f3) + 0.4 * Math.sin(TAU * t / o.p1 + f4))
    };
  };
  var T0 = 115;
  var TS = 30;
  var tide = (f) => f <= T0 ? f : T0 + 2 * TS / Math.PI * Math.sin(Math.PI / 2 * Math.min(1, (f - T0) / TS));
  var BARS = 64;
  var barH = (i, t) => {
    const x = i / (BARS - 1);
    const env = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, x * 1.05)) ** 0.8;
    const w = 0.5 + 0.28 * Math.sin(i * 0.42 + t / 9) + 0.16 * Math.sin(i * 1.13 - t / 14) + 0.06 * Math.sin(i * 2.7 + t / 5);
    return Math.max(0.08, env * w);
  };
  var GlowOrbAmbient = () => {
    const f = useCurrentFrame3();
    const t = tide(f);
    const orbIn = 0.35 + 0.65 * ramp(f, 0, 24, EASE.out);
    const cardIn = ramp(f, 8, 26, EASE.snappy);
    const cam = 1 + 0.03 * ramp(f, 0, 145, EASE.smooth);
    const pos = ORBS.map((o) => orbPos(o, t));
    let glowK = 0, lead = 0;
    ORBS.forEach((o, i) => {
      const d = Math.hypot(pos[i].x - CX, pos[i].y - CY);
      const p = Math.min(1, Math.max(0, (760 - d) / 520));
      const g = p * (o.peak / 0.55);
      if (g > glowK) {
        glowK = g;
        lead = i;
      }
    });
    const leadC = ORBS[lead].c;
    const lp = pos[lead];
    const ang = Math.atan2(lp.x - CX, -(lp.y - CY)) * 180 / Math.PI;
    const gAng = (ang + 180).toFixed(1);
    const secs = 42 - Math.floor(Math.min(f, 145) / 30);
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    const barsIn = (i) => ramp(f, 36 + i * 0.36, 14, EASE.snappy);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: `linear-gradient(180deg, ${C.bg[0]} 0%, ${C.bg[1]} 55%, ${C.bg[2]} 100%)`, overflow: "hidden" } },
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${cam})`, transformOrigin: `${CX}px ${CY}px` } },
        ORBS.map((o, i) => __hf4.h("div", { key: i, style: {
          position: "absolute",
          left: pos[i].x - o.size / 2,
          top: pos[i].y - o.size / 2,
          width: o.size,
          height: o.size,
          borderRadius: "50%",
          background: `radial-gradient(circle closest-side, ${alpha(o.c, o.peak)} 0%, ${alpha(o.c, o.peak * 0.62)} 22%, ${alpha(o.c, o.peak * 0.3)} 48%, ${alpha(o.c, o.peak * 0.1)} 72%, ${alpha(o.c, 0)} 100%)`,
          opacity: orbIn,
          mixBlendMode: "screen"
        } })),
        __hf4.h("div", { style: {
          position: "absolute",
          inset: -40,
          opacity: 0.5,
          backgroundImage: `radial-gradient(circle, ${alpha("#cffff4", 0.12)} 1.2px, transparent 1.6px)`,
          backgroundSize: "40px 40px",
          WebkitMaskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 85%)",
          maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 85%)"
        } }),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: CX - CARD_W / 2,
            top: CY - CARD_H / 2,
            width: CARD_W,
            height: CARD_H,
            borderRadius: 44,
            // 注意：玻璃卡的祖先不能带 filter / opacity<1（会成为 backdrop root，玻璃里看不到光斑）——
            // 入场的透明度放在玻璃层自身，外层只做 transform
            transform: `translateY(${(1 - cardIn) * 48}px) scale(${0.96 + 0.04 * cardIn})`,
            boxShadow: `0 0 ${(90 * glowK).toFixed(1)}px ${(8 * glowK).toFixed(1)}px ${alpha(leadC, 0.32 * glowK)}, 0 50px 120px -30px rgba(0,0,0,0.85)`
          } },
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              inset: 0,
              borderRadius: 44,
              overflow: "hidden",
              opacity: Math.min(1, cardIn * 1.3),
              background: "linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.035) 45%, rgba(255,255,255,0.05) 100%)",
              backdropFilter: "blur(44px) saturate(1.5)",
              WebkitBackdropFilter: "blur(44px) saturate(1.5)",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1.5px 0 rgba(255,255,255,0.18)"
            } },
            __hf4.h("div", { style: { position: "absolute", inset: 0, opacity: 0.7 * glowK, background: `linear-gradient(${gAng}deg, ${alpha(leadC, 0.16)} 0%, ${alpha(leadC, 0)} 55%)` } }),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 64, right: 64, top: 56, display: "flex", alignItems: "center", gap: 18, opacity: ramp(f, 14, 14, EASE.out) } },
              __hf4.h(ShotcraftMark, { size: 56, tone: "dark" }),
              __hf4.h("div", { style: { ...type(36, 650), fontFamily: BRAND.font, letterSpacing: "0.03em", color: C.ink } }, BRAND.name),
              __hf4.h(
                "div",
                { style: {
                  marginLeft: "auto",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 22px",
                  borderRadius: 40,
                  background: "rgba(255,255,255,0.07)",
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)",
                  ...type(32, 550),
                  color: C.ink2
                } },
                __hf4.h("div", { style: { width: 12, height: 12, borderRadius: 6, background: C.teal, boxShadow: `0 0 12px ${C.teal}` } }),
                "Now playing"
              )
            ),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 60, top: 150 } },
              __hf4.h(TextReveal, { text: "Launch film", by: "char", variant: "blur", start: 18, each: 20, gap: 2.2, style: { ...type(160, 650), letterSpacing: "-0.045em", color: C.ink } })
            ),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 66, top: 334 } },
              __hf4.h(TextReveal, { text: "Beat-synced cuts · film-grade SFX", by: "word", variant: "blur", start: 32, each: 16, gap: 2.5, style: { ...type(36, 450), color: C.ink2 } })
            ),
            __hf4.h("div", { style: { position: "absolute", left: 66, bottom: 64, width: 700, height: 96, display: "flex", alignItems: "center", gap: 5 } }, Array.from({ length: BARS }, (_, i) => {
              const k = barsIn(i);
              const played = i < 22;
              return __hf4.h("div", { key: i, style: {
                width: 6,
                height: Math.max(6, 96 * barH(i, t) * k),
                borderRadius: 3,
                background: played ? C.ink : alpha(C.ink, 0.28),
                opacity: k
              } });
            })),
            __hf4.h(
              "div",
              { style: { position: "absolute", right: 64, bottom: 58, textAlign: "right", opacity: ramp(f, 40, 16, EASE.out) } },
              __hf4.h(
                "div",
                { style: { fontFamily: FONT.mono, fontSize: 64, fontWeight: 500, color: C.ink, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", lineHeight: 1 } },
                mm,
                ":",
                ss
              ),
              __hf4.h("div", { style: { ...type(28, 500, { caps: true }), letterSpacing: "0.14em", color: C.ink3, marginTop: 12 } }, "Remaining")
            )
          ),
          __hf4.h("div", { style: {
            position: "absolute",
            inset: 0,
            borderRadius: 44,
            padding: 1.5,
            boxSizing: "border-box",
            pointerEvents: "none",
            opacity: cardIn,
            background: `linear-gradient(${gAng}deg, ${alpha(leadC, 0.2 + 0.75 * glowK)} 0%, rgba(255,255,255,${(0.14 * glowK).toFixed(3)}) 35%, rgba(255,255,255,0) 62%)`,
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude"
          } })
        )
      ),
      __hf4.h(Vignette, { strength: 0.5, inner: 0.4, color: "#010506" }),
      __hf4.h(Grain, { opacity: 0.1, blend: "soft-light" })
    );
  };

  window.HFScene = GlowOrbAmbient;
})();
