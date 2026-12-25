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
  var GLITCH_CYCLE_DURATION = 168;
  var L = LOOKS.aurora;
  var PHRASES = ["STORYBOARDING", "LOCKING BEAT GRID", "RENDERING FRAMES", "READY TO SHIP"];
  var POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&<>/\\";
  var KF = [1, 0, 0, 0.1, 0, 0, 1];
  var KF_LAST = [1, 0, 0, 0.1, 0, 0, 0];
  var MAXCH = Math.max(...PHRASES.map((p) => p.length));
  var SLOT = 38;
  var DONE = 140;
  var SIZE = 104;
  var CELL = 0.64;
  var SPLIT_A = "#ff4fa3";
  var SPLIT_B = "#6fd8ff";
  var BAR_W = 1100;
  var rand = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var glitchAt = (kf, p) => {
    const segs = kf.length - 1;
    const x = Math.min(segs - 1e-6, Math.max(0, p * segs));
    const i = Math.floor(x);
    return kf[i] + (kf[i + 1] - kf[i]) * (x - i);
  };
  var padCenter = (s) => {
    const left = Math.floor((MAXCH - s.length) / 2);
    return " ".repeat(left) + s + " ".repeat(MAXCH - s.length - left);
  };
  var GlitchCycle = () => {
    const frame = useCurrentFrame3();
    const N = PHRASES.length;
    const slot = Math.min(N - 1, Math.floor(frame / SLOT));
    const p = Math.min(1, (frame - slot * SLOT) / SLOT);
    const text = padCenter(PHRASES[slot]);
    const g = glitchAt(slot === N - 1 ? KF_LAST : KF, p);
    const bucket = Math.floor(frame / 2);
    const jx = (rand(bucket * 5 + slot) - 0.5) * g * 36;
    const jy = (rand(bucket * 9 + slot + 40) - 0.5) * g * 10;
    const tear = g > 0.25;
    const bandTop = 12 + rand(bucket * 3 + 7) * 50;
    const bandH = 16 + rand(bucket * 11 + 3) * 24;
    const tearX = (rand(bucket * 13 + 5) - 0.5) * g * 160;
    const split = g * 10;
    const prog = Math.min(1, frame / DONE);
    const done = frame >= DONE;
    const landed = slot === N - 1 && p > 0.66;
    const bloom = landed ? Math.max(0, 1 - (frame - (slot * SLOT + SLOT * 0.66)) / 26) : 0;
    const link = ramp(frame, DONE + 2, 16, EASE.snappy);
    const pulse = 0.55 + 0.45 * Math.sin(frame / 4);
    const intro = ramp(frame, 0, 14, EASE.out);
    const row = (dx, clip, key) => __hf4.h("div", { key, style: {
      position: clip ? "absolute" : "relative",
      left: 0,
      top: 0,
      display: "flex",
      transform: `translateX(${dx.toFixed(1)}px)`,
      clipPath: clip,
      textShadow: g > 0.04 ? `${split.toFixed(1)}px 0 ${alpha(SPLIT_A, 0.8 * Math.min(1, g * 1.4))}, ${(-split).toFixed(1)}px 0 ${alpha(SPLIT_B, 0.8 * Math.min(1, g * 1.4))}` : `0 0 ${(20 + 40 * bloom).toFixed(0)}px ${alpha(L.accent, 0.25 + 0.45 * bloom)}`
    } }, Array.from({ length: MAXCH }, (_, i) => {
      const ch = text[i];
      let content = ch;
      let color = L.ink;
      if (ch !== " ") {
        const hit = rand(i * 31 + bucket * 17 + slot * 97) < g;
        if (hit) {
          content = POOL[Math.floor(rand(i * 131 + bucket * 7 + slot * 13) * POOL.length)];
          color = rand(i + bucket) > 0.5 ? L.accent2 : L.ink3;
        }
      }
      return __hf4.h("span", { key: i, style: { width: `${CELL}em`, textAlign: "center", color, display: "inline-block" } }, content);
    }));
    const blocks = g > 0.45 ? Array.from({ length: 3 }, (_, k) => ({
      x: rand(bucket * 19 + k * 7) * 100,
      y: rand(bucket * 23 + k * 5) * 90,
      w: 4 + rand(bucket * 29 + k) * 14,
      h: 6 + rand(bucket * 31 + k) * 14,
      c: k % 2 ? SPLIT_B : SPLIT_A
    })) : [];
    const slotW = MAXCH * CELL * SIZE;
    return __hf4.h(
      AbsoluteFill,
      null,
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: 0.45 }, fill: { x: 0.82, y: 0.12 }, breathe: 0.4, vignette: 0.65 },
        __hf4.h("div", { style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: 380,
          height: 300,
          background: `radial-gradient(ellipse 45% 50% at 50% 50%, ${alpha(L.accent, 0.16 + 0.1 * g)} 0%, ${alpha(L.accent, 0)} 70%)`
        } }),
        __hf4.h("div", { style: {
          position: "absolute",
          inset: 0,
          opacity: 0.5,
          background: `repeating-linear-gradient(180deg, ${alpha("#000000", 0)} 0px, ${alpha("#000000", 0)} 3px, ${alpha("#000000", 0.22)} 4px)`
        } })
      ),
      __hf4.h(
        AbsoluteFill,
        { style: { justifyContent: "center", alignItems: "center" } },
        __hf4.h(
          "div",
          { style: { position: "relative", width: slotW, opacity: intro } },
          __hf4.h(
            "div",
            { style: {
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginBottom: 54,
              fontFamily: FONT.mono,
              fontSize: 30,
              letterSpacing: "0.14em",
              color: L.ink2
            } },
            __hf4.h("span", { style: {
              width: 14,
              height: 14,
              borderRadius: 7,
              boxSizing: "border-box",
              border: `2px solid ${L.accent2}`,
              background: done ? L.accent2 : alpha(L.accent2, pulse * 0.8),
              boxShadow: `0 0 ${done ? 16 : 10 * pulse}px ${alpha(L.accent2, 0.7)}`
            } }),
            __hf4.h("span", { style: { color: done ? L.ink : L.ink2, fontWeight: 600 } }, done ? "RENDERED" : "RENDERING"),
            __hf4.h("span", { style: { color: L.ink3 } }, "·"),
            __hf4.h("span", null, "brand/launch-film"),
            __hf4.h("span", { style: { marginLeft: "auto", color: L.ink3 } }, "#4127")
          ),
          __hf4.h(
            "div",
            { style: { position: "relative", padding: "30px 0" } },
            [[0, 0], [1, 0], [0, 1], [1, 1]].map(([rx, ry], k) => __hf4.h("div", { key: k, style: {
              position: "absolute",
              width: 30,
              height: 30,
              left: rx ? void 0 : -36,
              right: rx ? -36 : void 0,
              top: ry ? void 0 : 0,
              bottom: ry ? 0 : void 0,
              borderLeft: rx ? void 0 : `2px solid ${alpha(L.ink, 0.35)}`,
              borderRight: rx ? `2px solid ${alpha(L.ink, 0.35)}` : void 0,
              borderTop: ry ? void 0 : `2px solid ${alpha(L.ink, 0.35)}`,
              borderBottom: ry ? `2px solid ${alpha(L.ink, 0.35)}` : void 0
            } })),
            __hf4.h(
              "div",
              { style: {
                position: "relative",
                fontFamily: FONT.mono,
                fontSize: SIZE,
                fontWeight: 600,
                lineHeight: 1.1,
                transform: `translate(${jx.toFixed(1)}px,${jy.toFixed(1)}px)`,
                whiteSpace: "pre"
              } },
              tear ? __hf4.h(
                __hf4.Fragment,
                null,
                __hf4.h("div", { style: { visibility: "hidden" } }, row(0)),
                row(0, `inset(0 -200px ${100 - bandTop}% -200px)`, "a"),
                row(tearX, `inset(${bandTop}% -200px ${Math.max(0, 100 - bandTop - bandH)}% -200px)`, "b"),
                row(0, `inset(${Math.min(100, bandTop + bandH)}% -200px 0 -200px)`, "c")
              ) : row(0),
              blocks.map((b, k) => __hf4.h("div", { key: k, style: {
                position: "absolute",
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: b.w * 4,
                height: b.h * 2,
                background: alpha(b.c, 0.55),
                mixBlendMode: "screen"
              } }))
            )
          ),
          __hf4.h(
            "div",
            { style: { position: "relative", marginTop: 56, width: BAR_W, marginLeft: (slotW - BAR_W) / 2, height: 4, borderRadius: 2, background: alpha(L.ink, 0.1) } },
            __hf4.h("div", { style: {
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${prog * 100}%`,
              borderRadius: 2,
              background: `linear-gradient(90deg, ${alpha(L.accent, 0.3)} 0%, ${L.accent} 70%, ${L.accent2} 100%)`,
              boxShadow: `0 0 14px ${alpha(L.accent, 0.6)}`
            } }),
            [1, 2, 3].map((k) => {
              const x = k * SLOT / DONE;
              return __hf4.h("div", { key: k, style: {
                position: "absolute",
                left: `${x * 100}%`,
                top: -7,
                width: 2,
                height: 18,
                marginLeft: -1,
                background: prog >= x ? L.accent : alpha(L.ink, 0.25)
              } });
            }),
            __hf4.h(
              "div",
              { style: {
                display: "flex",
                justifyContent: "space-between",
                position: "absolute",
                left: 0,
                right: 0,
                top: 30,
                fontFamily: FONT.mono,
                fontSize: 32,
                letterSpacing: "0.1em",
                color: L.ink2,
                fontVariantNumeric: "tabular-nums"
              } },
              __hf4.h(
                "span",
                null,
                "STEP ",
                slot + 1,
                "/",
                N
              ),
              __hf4.h(
                "span",
                { style: { color: done ? L.ink : L.ink2 } },
                String(Math.round(prog * 100)).padStart(3, " "),
                "%"
              )
            )
          ),
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: 0,
              right: 0,
              bottom: -170,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              fontFamily: FONT.sans,
              fontSize: 40,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              color: L.accent,
              opacity: link,
              transform: `translateY(${(1 - link) * 24}px)`
            } },
            __hf4.h(ShotcraftMark, { size: 48, tone: "dark" }),
            __hf4.h(
              "span",
              null,
              "Crafted with ",
              BRAND.name
            )
          )
        )
      )
    );
  };

  window.HFScene = GlitchCycle;
})();
