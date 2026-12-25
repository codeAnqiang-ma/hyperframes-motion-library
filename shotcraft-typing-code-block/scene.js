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
  var mix = (a, b, t) => a + (b - a) * t;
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
  var glow = (color, strength = 0.6) => `0 0 ${(6 * strength).toFixed(1)}px ${alpha(color, 0.55 * strength)}, 0 0 ${(24 * strength).toFixed(1)}px ${alpha(color, 0.45 * strength)}, 0 0 ${(70 * strength).toFixed(1)}px ${alpha(color, 0.3 * strength)}`;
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

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var useCurrentFrame3 = __hf3.getFrame;
  var TYPING_CODE_BLOCK_DURATION = 150;
  var L = LOOKS.aurora;
  var KW = "#c4a5ff";
  var FN = "#7cc4ff";
  var STR = "#f9a8d4";
  var ID = L.ink;
  var PU = L.ink2;
  var NUM = "#fcd486";
  var LINES = [
    [["import ", KW], ["{ ", PU], ["createApp", FN], [" } ", PU], ["from ", KW], ["'ship'", STR], [";", PU]],
    [],
    [["const ", KW], ["app", ID], [" = ", PU], ["createApp", FN], ["({ ", PU], ["region", ID], [": ", PU], ["'auto'", STR], [" });", PU]],
    [["app", ID], [".", PU], ["use", FN], ["(", PU], ["auth", FN], ["());", PU]],
    [["app", ID], [".", PU], ["route", FN], ["(", PU], ["'/billing'", STR], [", ", PU], ["billing", ID], [");", PU]],
    [["app", ID], [".", PU], ["listen", FN], ["(", PU], ["3000", NUM], [");", PU]]
  ];
  var TYPED_ROWS = [0, 1, 2, 3];
  var GHOST_ROWS = [4, 5];
  var CHAR_AT = (() => {
    let f = 10;
    return LINES.map((line, row) => {
      if (!TYPED_ROWS.includes(row))
        return [];
      const out = [];
      for (const [txt] of line)
        for (let i = 0; i < txt.length; i++) {
          out.push(f);
          f += 0.5;
        }
      f += 6;
      return out;
    });
  })();
  var TYPE_END = Math.max(...CHAR_AT.flat());
  var T = { ghost: 74, tabIn: 86, tabPress: 95, accept: 95, status: 114, total: TYPING_CODE_BLOCK_DURATION };
  var EW = 1440;
  var LH = 78;
  var MONO = 48;
  var GUTTER = 100;
  var EL = (1920 - EW) / 2;
  var ET = 196;
  var Code = ({ line, count = Infinity }) => {
    let left = count;
    return __hf3.h(__hf3.Fragment, null, line.map(([txt, color], j) => {
      const shown = Math.max(0, Math.min(txt.length, left));
      left -= txt.length;
      return shown > 0 ? __hf3.h("span", { key: j, style: { color } }, txt.slice(0, shown)) : null;
    }));
  };
  var TypingCodeBlock = () => {
    const frame = useCurrentFrame3();
    const intro = ramp(frame, 0, 14, EASE.out);
    const push = ramp(frame, T.status, T.total - T.status, EASE.smooth);
    let curRow = 0, curCol = 0;
    TYPED_ROWS.forEach((r) => {
      const n = CHAR_AT[r].filter((t) => frame >= t).length;
      if (CHAR_AT[r].length && frame >= CHAR_AT[r][0] - 6) {
        curRow = r;
        curCol = n;
      }
      if (!CHAR_AT[r].length && frame > (CHAR_AT[r - 1]?.slice(-1)[0] ?? 0)) {
        curRow = r;
        curCol = 0;
      }
    });
    const accepted = frame >= T.accept + 16;
    if (accepted) {
      curRow = 5;
      curCol = 15;
    }
    const typing = frame <= TYPE_END + 2;
    const caretOn = typing || Math.floor(frame / 8) % 2 === 0;
    const tabP = ramp(frame, T.tabIn, 10, EASE.overshoot);
    const tabPress = frame >= T.tabPress && frame < T.tabPress + 5 ? 0.9 : 1;
    const tabOut = ramp(frame, T.tabPress + 8, 8, EASE.exit);
    const status = ramp(frame, T.status, 14, EASE.snappy);
    const charW = MONO * 0.6;
    return __hf3.h(
      "div",
      { style: { width: 1920, height: 1080, position: "relative", overflow: "hidden", background: L.bg[1] } },
      __hf3.h(
        Stage,
        { look: L, keyLight: { x: 0.32, y: 0 }, fill: { x: 0.88, y: 0.9 }, breathe: 1 },
        __hf3.h(Dust, { look: L, count: 24, seed: 7, drift: 0.18, opacity: 0.4 })
      ),
      __hf3.h(
        "div",
        { style: {
          position: "absolute",
          left: EL,
          top: ET,
          width: EW,
          borderRadius: 26,
          overflow: "hidden",
          background: `linear-gradient(180deg, ${alpha("#1d1530", 0.96)} 0%, ${alpha("#120d20", 0.97)} 100%)`,
          border: `1px solid ${L.line}`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.07), 0 50px 120px -30px rgba(0,0,0,0.75), 0 0 160px -40px ${alpha(L.accent, 0.4)}`,
          opacity: mix(0.7, 1, intro),
          transform: `translateY(${mix(24, 0, intro).toFixed(2)}px) scale(${mix(1, 1.02, push).toFixed(4)})`
        } },
        __hf3.h(
          "div",
          { style: { height: 70, display: "flex", alignItems: "flex-end", padding: "0 24px", borderBottom: `1px solid ${L.line}`, background: alpha("#ffffff", 0.02) } },
          __hf3.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 12, height: 54, padding: "0 26px", borderRadius: "14px 14px 0 0", background: alpha("#ffffff", 0.05), borderTop: `2px solid ${L.accent}` } },
            __hf3.h("span", { style: { ...type(22, 700, { mono: true }), color: "#3178c6", background: "#e8f1fb", borderRadius: 5, padding: "1px 6px" } }, "TS"),
            __hf3.h("span", { style: { ...type(28, 500), color: L.ink } }, "server.ts")
          ),
          __hf3.h("div", { style: { ...type(26, 450), color: L.ink3, padding: "0 26px", height: 54, display: "flex", alignItems: "center" } }, "billing.ts")
        ),
        __hf3.h(
          "div",
          { style: { position: "relative", padding: "28px 0 30px", fontFamily: FONT.mono } },
          __hf3.h("div", { style: { position: "absolute", left: 0, right: 0, top: 28 + curRow * LH, height: LH, background: alpha(L.accent, 0.08), borderLeft: `3px solid ${alpha(L.accent, 0.6)}` } }),
          LINES.map((line, row) => {
            const ghost = GHOST_ROWS.includes(row);
            const gi = GHOST_ROWS.indexOf(row);
            const ghostIn = ghost ? ramp(frame, T.ghost + gi * 7, 12, EASE.out) : 1;
            const colour = ghost ? ramp(frame, T.accept + gi * 6, 14, EASE.smooth) : 1;
            const count = ghost ? Infinity : CHAR_AT[row].filter((t) => frame >= t).length;
            return __hf3.h(
              "div",
              { key: row, style: { position: "relative", height: LH, display: "flex", alignItems: "center", whiteSpace: "pre", ...type(MONO, 450, { mono: true }) } },
              __hf3.h("span", { style: { width: GUTTER, textAlign: "right", paddingRight: 34, boxSizing: "border-box", ...type(30, 400, { mono: true }), color: row === curRow ? L.ink2 : L.ink3, opacity: ghost ? mix(0, 1, ghostIn) : 1 } }, row + 1),
              __hf3.h("span", { style: { position: "relative" } }, ghost ? __hf3.h(
                __hf3.Fragment,
                null,
                __hf3.h("span", { style: { color: L.ink3, fontStyle: "italic", opacity: ghostIn * (1 - colour * 0.999), transform: `translateY(${mix(14, 0, ghostIn).toFixed(2)}px)`, display: "inline-block" } }, line.map(([t]) => t).join("")),
                __hf3.h(
                  "span",
                  { style: { position: "absolute", left: 0, top: 0, clipPath: `inset(-10% ${((1 - colour) * 100).toFixed(2)}% -10% 0)` } },
                  __hf3.h(Code, { line })
                )
              ) : __hf3.h(Code, { line, count })),
              row === curRow && __hf3.h("span", { style: {
                position: "absolute",
                left: GUTTER + curCol * charW,
                top: 12,
                width: 4,
                height: LH - 24,
                borderRadius: 2,
                background: L.accent,
                boxShadow: glow(L.accent, 0.6),
                opacity: caretOn ? 1 : 0
              } }),
              row === 3 && tabP > 0 && tabOut < 1 && __hf3.h(
                "span",
                { style: {
                  position: "absolute",
                  left: GUTTER + 19 * charW,
                  top: 4,
                  padding: "8px 22px",
                  borderRadius: 12,
                  background: L.surface2,
                  border: `1px solid ${alpha(L.accent, 0.5)}`,
                  color: L.ink,
                  ...type(34, 650),
                  boxShadow: `0 6px 0 ${alpha("#000000", 0.45)}, 0 18px 40px -10px ${alpha(L.accent, 0.5)}`,
                  opacity: Math.min(1, tabP * 1.5) * (1 - tabOut),
                  transform: `translateY(${mix(14, 0, tabP).toFixed(2)}px) scale(${(tabP * tabPress).toFixed(3)})`
                } },
                "Tab ⇥ ",
                __hf3.h("span", { style: { color: L.ink3, fontWeight: 450 } }, "accept")
              )
            );
          })
        ),
        __hf3.h(
          "div",
          { style: { height: 64, display: "flex", alignItems: "center", gap: 18, padding: "0 34px", borderTop: `1px solid ${L.line}`, background: alpha(L.accent, 0.06 + 0.1 * status) } },
          __hf3.h("span", { style: { width: 14, height: 14, borderRadius: 7, background: status > 0.1 ? L.accent2 : L.ink3, boxShadow: status > 0.1 ? glow(L.accent2, 0.6 * status) : void 0 } }),
          __hf3.h("span", { style: { ...type(28, 550), color: L.ink, opacity: mix(0.4, 1, status) } }, status > 0.05 ? "Compiled · 0 errors" : "Typing…"),
          __hf3.h(
            "span",
            { style: { marginLeft: "auto", ...type(26, 450, { mono: true }), color: L.ink3 } },
            "Ln ",
            curRow + 1,
            ", Col ",
            curCol + 1
          )
        )
      )
    );
  };

  window.HFScene = TypingCodeBlock;
})();
