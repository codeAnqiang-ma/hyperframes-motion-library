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
  var SpeedBlur = ({ vx, vy = 0, amount = 0.45, max = 36, children, style }) => {
    const rid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
    const speed = Math.hypot(vx, vy);
    const sd = Math.min(max, speed * amount);
    const fill = { position: "absolute", inset: 0 };
    if (sd < 0.35)
      return __hf.h("div", { style: { ...fill, ...style } }, children);
    const deg = Math.atan2(vy, vx) * 180 / Math.PI;
    const id = `speedblur-${rid}`;
    return __hf.h(
      "div",
      { style: { ...fill, ...style } },
      __hf.h(
        "svg",
        { width: 0, height: 0, style: { position: "absolute" }, "aria-hidden": true },
        __hf.h(
          "filter",
          { id, x: "-50%", y: "-50%", width: "200%", height: "200%", colorInterpolationFilters: "sRGB" },
          __hf.h("feGaussianBlur", { stdDeviation: `${sd.toFixed(2)} 0`, edgeMode: "none" })
        )
      ),
      __hf.h(
        "div",
        { style: { ...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})` } },
        __hf.h("div", { style: { ...fill, transform: `rotate(${-deg}deg)` } }, children)
      )
    );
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
  var AbsoluteFill = __hf3.AbsoluteFill;
  var useCurrentFrame3 = __hf3.getFrame;
  var TERMINAL_3D_DURATION = 246;
  var L = LOOKS.lime;
  var STAGE = { ...L, light: "#56613f", accent2: "#3a4a1c" };
  var MONO = FONT.mono;
  var W = 1180;
  var H = 620;
  var PERSP = 1800;
  var FLOOR_Y = 500;
  var POSES = [
    { x: -1500, y: -30, z: -220, ry: 24 },
    { x: 0, y: 30, z: 260, ry: -14 },
    { x: 1520, y: -40, z: -160, ry: 28 }
  ];
  var VIEW = [9, -8, 10];
  var TILT = -4;
  var FLY = [[62, 92], [152, 182]];
  var TYPE_AT = [8, 94, 184];
  var PULL_PEAK = 1250;
  var rand = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var camAt = (f) => {
    let s = 0;
    let pull = 260 * (1 - ramp(f, 0, 24, EASE.out));
    FLY.forEach(([a2, b2], i) => {
      const u = ramp(f, a2, b2 - a2, EASE.swift);
      s += u;
      const raw = Math.min(1, Math.max(0, (f - a2) / (b2 - a2)));
      pull += Math.sin(Math.PI * Math.pow(raw, 0.85)) * PULL_PEAK * (i === 0 ? 1 : 1.05);
    });
    pull -= 36 * ramp(f, 222, 24, EASE.smooth);
    const i0 = Math.min(1, Math.floor(s));
    const k = s - i0;
    const a = POSES[i0], b = POSES[i0 + 1];
    const pose = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), ry: mix(a.ry, b.ry, k) };
    const view = mix(VIEW[i0], VIEW[i0 + 1], k);
    return { s, pull, pose, yaw: view - pose.ry };
  };
  var project = (cam, p) => {
    const x0 = p[0] - cam.pose.x, y0 = p[1] - cam.pose.y, z0 = p[2] - cam.pose.z;
    const ty = cam.yaw * Math.PI / 180, tx = TILT * Math.PI / 180;
    const x1 = x0 * Math.cos(ty) + z0 * Math.sin(ty);
    const z1 = -x0 * Math.sin(ty) + z0 * Math.cos(ty);
    const y2 = y0 * Math.cos(tx) - z1 * Math.sin(tx);
    const z2 = y0 * Math.sin(tx) + z1 * Math.cos(tx) - cam.pull;
    return { x: x1, y: y2, z: z2 };
  };
  var toScreen = (q) => {
    const k = PERSP / (PERSP - q.z);
    return { x: 960 + q.x * k, y: 540 + q.y * k, k };
  };
  var Floor = ({ cam }) => {
    const segs = [];
    const CELL = 240;
    const near = PERSP - 120;
    const line = (a, b, key) => {
      const N = 8;
      for (let j = 0; j < N; j++) {
        const pa = project(cam, [mix(a[0], b[0], j / N), a[1], mix(a[2], b[2], j / N)]);
        const pb = project(cam, [mix(a[0], b[0], (j + 1) / N), a[1], mix(a[2], b[2], (j + 1) / N)]);
        if (pa.z > near || pb.z > near)
          continue;
        const depth = PERSP - (pa.z + pb.z) / 2;
        const op = Math.max(0, Math.min(1, 1.25 - depth / 4200));
        if (op < 0.02)
          continue;
        const sa = toScreen(pa), sb = toScreen(pb);
        segs.push(__hf3.h("line", { key: `${key}${j}`, x1: sa.x, y1: sa.y, x2: sb.x, y2: sb.y, strokeOpacity: op * op }));
      }
    };
    for (let i = -14; i <= 14; i++)
      line([i * CELL, FLOOR_Y, -3600], [i * CELL, FLOOR_Y, 2400], `c${i}`);
    for (let j = -15; j <= 10; j++)
      line([-3400, FLOOR_Y, j * CELL], [3400, FLOOR_Y, j * CELL], `r${j}`);
    return __hf3.h(
      "svg",
      { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } },
      __hf3.h("g", { stroke: alpha(L.accent, 0.34), strokeWidth: 1.4 }, segs)
    );
  };
  var FloorPool = ({ cam, i, on }) => {
    if (on < 0.02)
      return null;
    const p = POSES[i];
    const q = project(cam, [p.x, FLOOR_Y, p.z]);
    if (q.z > PERSP - 200)
      return null;
    const s = toScreen(q);
    const w = 1500 * s.k, h = 260 * s.k;
    return __hf3.h("div", { style: {
      position: "absolute",
      left: s.x - w / 2,
      top: s.y - h / 2,
      width: w,
      height: h,
      borderRadius: "50%",
      background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(L.accent, 0.26 * on)} 0%, ${alpha(L.accent, 0.08 * on)} 45%, ${alpha(L.accent, 0)} 72%)`
    } });
  };
  var BackLight = ({ cam, i, on }) => {
    if (on < 0.02)
      return null;
    const p = POSES[i];
    const q = project(cam, [p.x, p.y - 60, p.z - 300]);
    if (q.z > PERSP - 200)
      return null;
    const s = toScreen(q);
    const w = 2500 * s.k, h = 1250 * s.k;
    return __hf3.h("div", { style: {
      position: "absolute",
      left: s.x - w / 2,
      top: s.y - h / 2,
      width: w,
      height: h,
      borderRadius: "50%",
      background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha("#d8e4b8", 0.3 * on)} 0%, ${alpha("#a8b878", 0.11 * on)} 46%, ${alpha("#9fb06a", 0)} 72%)`
    } });
  };
  var C = { key: L.ink3, val: L.ink, dim: L.ink2, ok: L.accent };
  var WINS = [
    {
      step: "01",
      name: "storyboard",
      path: "~/promo",
      cmd: "brand init",
      lines: [
        { mark: "spin", at: 0, segs: [["template   ", C.key], ["ink-press", C.val]] },
        { mark: "spin", at: 4, segs: [["shots      ", C.key], ["12 recipe cards", C.val], [" · 2.5D", C.dim]] },
        { mark: "spin", at: 8, segs: [["audio      ", C.key], ["beat grid at ", C.dim], ["120 bpm", C.val]] },
        { mark: "pass", at: 14, segs: [["ready      ", C.ok], ["next: brand render", C.val]] }
      ]
    },
    {
      step: "02",
      name: "render",
      path: "~/promo",
      cmd: "brand render",
      lines: [
        { at: 0, segs: [] },
        // 进度格 + 计数（特殊绘制）
        { at: 10, segs: [["DONE ", C.ok], [" act-1/opening     ", C.val], [" 8", C.dim]] },
        { at: 14, segs: [["DONE ", C.ok], [" act-2/features    ", C.val], ["10", C.dim]] },
        { at: 18, segs: [["DONE ", C.ok], [" act-3/outro       ", C.val], [" 6", C.dim]] },
        { mark: "pass", at: 24, segs: [["24 shots", C.ok], ["  ·  ", C.dim], ["1080p · 30fps", C.val]] }
      ]
    },
    {
      step: "03",
      name: "export",
      path: "~/promo",
      cmd: "brand export",
      lines: [
        { mark: "spin", at: 0, segs: [["mix        ", C.key], ["voice + sfx", C.val], [" · -14 LUFS", C.dim]] },
        { mark: "spin", at: 4, segs: [["encode     ", C.key], ["h264 · 1080p30", C.val]] },
        { mark: "spin", at: 8, segs: [["editor   ", C.key], ["draft exported", C.val]] },
        { at: 15, big: true, segs: [] }
        // ● READY 成片名（特殊绘制）
      ]
    }
  ];
  var charTimes = (cmd, seed) => {
    const out = [];
    let t = 0;
    for (let k = 0; k < cmd.length; k++) {
      out.push(t);
      const c = cmd[k];
      t += 0.75 + rand(seed * 31 + k) * 0.9 + (c === " " ? 0.6 : 0);
    }
    return { out, end: t };
  };
  var TYPING = WINS.map((w, i) => charTimes(w.cmd, i + 3));
  var enterAt = (i) => TYPE_AT[i] + TYPING[i].end + 2;
  var SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
  var Mark = ({ kind, t }) => {
    const done = kind === "pass" || t > 6;
    return __hf3.h("span", { style: { display: "inline-block", width: "1.6em", color: done ? C.ok : C.dim } }, done ? "✓" : SPIN[Math.floor(t * 1.5) % SPIN.length]);
  };
  var Terminal = ({ i, frame, focus }) => {
    const w = WINS[i];
    const t0 = TYPE_AT[i];
    const tf = frame - t0;
    const n = TYPING[i].out.filter((x) => x <= tf).length;
    const typing = tf >= 0 && n < w.cmd.length;
    const ent = enterAt(i);
    const caretOn = typing || Math.floor((frame - (tf < 0 ? 0 : t0 + TYPING[i].end)) / 8) % 2 === 0;
    const out0 = ent + 2;
    const lineIn = (at) => ramp(frame, out0 + at, 6, EASE.snappy);
    return __hf3.h(
      "div",
      { style: {
        position: "absolute",
        inset: 0,
        borderRadius: 22,
        overflow: "hidden",
        background: `linear-gradient(180deg, #20241b 0%, #181b14 30%, #111309 100%)`,
        boxShadow: `inset 0 0 0 1.5px ${alpha("#e8ffc0", 0.1 + 0.08 * focus)}, inset 0 2px 0 ${alpha("#ffffff", 0.08 + 0.1 * focus)}`,
        fontFamily: MONO
      } },
      __hf3.h(
        "div",
        { style: {
          position: "absolute",
          left: 0,
          top: 0,
          right: 0,
          height: 72,
          display: "flex",
          alignItems: "center",
          padding: "0 30px",
          gap: 14,
          borderBottom: `1.5px solid ${alpha("#e8ffc0", 0.07)}`,
          background: `linear-gradient(180deg, ${alpha("#ffffff", 0.035)}, ${alpha("#ffffff", 0)})`
        } },
        [0, 1, 2].map((k) => __hf3.h("div", { key: k, style: { width: 16, height: 16, borderRadius: 8, background: alpha(L.ink, 0.16), boxShadow: `inset 0 1px 0 ${alpha("#ffffff", 0.12)}` } })),
        __hf3.h("div", { style: { marginLeft: 22, fontSize: 24, fontWeight: 700, color: L.accent, letterSpacing: "0.04em" } }, w.step),
        __hf3.h("div", { style: { fontSize: 24, fontWeight: 500, color: L.ink2, letterSpacing: "0.02em" } }, w.name),
        __hf3.h(
          "div",
          { style: { marginLeft: "auto", fontSize: 22, color: L.ink3 } },
          w.path,
          " — zsh"
        )
      ),
      __hf3.h(
        "div",
        { style: { position: "absolute", left: 56, top: 124, fontSize: 52, fontWeight: 600, color: L.ink, whiteSpace: "pre", lineHeight: 1 } },
        __hf3.h("span", { style: { color: L.accent } }, "❯ "),
        w.cmd.slice(0, Math.max(0, n)),
        frame < ent + 1 && __hf3.h("span", { style: {
          display: "inline-block",
          width: "0.58em",
          height: "1.08em",
          marginLeft: 4,
          verticalAlign: "-0.16em",
          borderRadius: 3,
          background: L.accent,
          opacity: caretOn ? 0.95 : 0
        } })
      ),
      __hf3.h("div", { style: { position: "absolute", left: 56, right: 56, top: 220 } }, w.lines.map((ln, k) => {
        const p = lineIn(ln.at);
        if (p <= 0)
          return null;
        const lt = frame - (out0 + ln.at);
        const style = {
          position: "absolute",
          left: 0,
          top: k * 70,
          fontSize: 38,
          fontWeight: 500,
          whiteSpace: "pre",
          lineHeight: 1,
          opacity: Math.min(1, p * 1.8),
          transform: `translateX(${((1 - p) * -10).toFixed(2)}px)`
        };
        if (i === 1 && k === 0) {
          const c = ramp(frame, out0, 20, EASE.out);
          const N = 24;
          return __hf3.h(
            "div",
            { key: k, style: { ...style, display: "flex", alignItems: "center", gap: 22 } },
            __hf3.h("div", { style: { display: "flex", gap: 5 } }, Array.from({ length: N }, (_, j) => __hf3.h("div", { key: j, style: {
              width: 17,
              height: 34,
              borderRadius: 3,
              background: j < Math.round(c * N) ? L.accent : alpha(L.ink, 0.1)
            } }))),
            __hf3.h("span", { style: { color: L.ink, fontVariantNumeric: "tabular-nums" } }, String(Math.round(c * N)).padStart(2, " ")),
            __hf3.h(
              "span",
              { style: { color: L.ink3 } },
              "/ ",
              N,
              " shots"
            )
          );
        }
        if (ln.big) {
          const pop = ramp(frame, out0 + ln.at, 14, EASE.overshoot);
          const g = ramp(frame, out0 + ln.at, 26, EASE.out);
          const pulse = 0.55 + 0.45 * Math.cos(Math.max(0, lt) / 6);
          return __hf3.h(
            "div",
            { key: k, style: {
              ...style,
              top: k * 70 + 16,
              display: "flex",
              alignItems: "center",
              gap: 26,
              transform: `translateX(${((1 - p) * -10).toFixed(2)}px) scale(${mix(0.94, 1, pop).toFixed(4)})`,
              transformOrigin: "left center"
            } },
            __hf3.h(
              "div",
              { style: {
                display: "flex",
                alignItems: "center",
                gap: 14,
                height: 56,
                padding: "0 22px",
                borderRadius: 12,
                background: L.accent,
                color: L.onAccent,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: "0.08em",
                boxShadow: `0 0 ${(40 * g).toFixed(1)}px ${alpha(L.accent, 0.45 * g)}`
              } },
              __hf3.h("div", { style: { width: 14, height: 14, borderRadius: 7, background: L.onAccent, opacity: 0.4 + 0.6 * pulse } }),
              "READY"
            ),
            __hf3.h("span", { style: { fontSize: 52, fontWeight: 700, color: L.accent, letterSpacing: "-0.01em", textShadow: glow(L.accent, 0.55 * g) } }, "launch-film.mp4")
          );
        }
        return __hf3.h(
          "div",
          { key: k, style },
          ln.mark && __hf3.h(Mark, { kind: ln.mark, t: lt }),
          !ln.mark && __hf3.h("span", { style: { display: "inline-block", width: "0em" } }),
          ln.segs.map(([s, c], j) => __hf3.h("span", { key: j, style: { color: c } }, s))
        );
      }))
    );
  };
  var Terminal3D = () => {
    const frame = useCurrentFrame3();
    const cam = camAt(frame);
    const v = cam.pose;
    const a = camAt(frame - 0.5), b = camAt(frame + 0.5);
    const kS = PERSP / (PERSP + cam.pull);
    const vx = -(b.pose.x - a.pose.x) * kS;
    const vy = -(b.pose.y - a.pose.y) * kS;
    const world = `translateZ(${(-cam.pull).toFixed(2)}px) rotateX(${TILT}deg) rotateY(${cam.yaw.toFixed(3)}deg) translate3d(${(-v.x).toFixed(2)}px,${(-v.y).toFixed(2)}px,${(-v.z).toFixed(2)}px)`;
    return __hf3.h(
      AbsoluteFill,
      { style: { background: L.bg[2] } },
      __hf3.h(
        Stage,
        { look: STAGE, keyLight: { x: 0.36, y: -0.06 }, fill: { x: 0.82, y: 1 }, horizon: 0.47, intensity: 1, breathe: 0.4 },
        __hf3.h(Floor, { cam, frame }),
        [0, 1, 2].map((i) => __hf3.h(BackLight, { key: `b${i}`, cam, i, on: Math.max(0, 1 - Math.abs(cam.s - i)) })),
        [0, 1, 2].map((i) => __hf3.h(FloorPool, { key: i, cam, i, on: Math.max(0, 1 - Math.abs(cam.s - i)) })),
        __hf3.h(Dust, { look: L, count: 36, seed: 5, drift: 0.35, opacity: 0.45 })
      ),
      __hf3.h(
        SpeedBlur,
        { vx, vy, amount: 0.14, max: 10 },
        __hf3.h(
          "div",
          { style: { position: "absolute", inset: 0, perspective: PERSP, overflow: "hidden" } },
          __hf3.h("div", { style: { position: "absolute", left: 960, top: 540, width: 0, height: 0, transformStyle: "preserve-3d", transform: world } }, POSES.map((p, i) => {
            const wide = Math.min(1, Math.max(0, cam.pull / PULL_PEAK));
            const focus = Math.min(1, Math.max(0, 1 - Math.abs(cam.s - i) * 1.25) + wide * 0.45);
            const blur = (1 - focus) * 3;
            return __hf3.h(
              React3.Fragment,
              { key: i },
              __hf3.h("div", { style: {
                position: "absolute",
                left: -W / 2 - 120,
                top: -H / 2 - 270,
                whiteSpace: "nowrap",
                transform: `translate3d(${p.x}px,${p.y}px,${p.z - 380}px) rotateY(${p.ry}deg)`,
                fontFamily: FONT.sans,
                fontSize: 560,
                fontWeight: 800,
                lineHeight: 1,
                letterSpacing: "-0.05em",
                color: "transparent",
                WebkitTextStroke: `2px ${alpha(L.accent, 0.07 + 0.3 * focus)}`
              } }, WINS[i].step),
              __hf3.h(
                "div",
                { style: {
                  position: "absolute",
                  left: -W / 2,
                  top: -H / 2,
                  width: W,
                  height: H,
                  transform: `translate3d(${p.x}px,${p.y}px,${p.z}px) rotateY(${p.ry}deg)`,
                  borderRadius: 22,
                  boxShadow: `0 50px 120px ${alpha("#000000", 0.7)}, 0 0 0 1px ${alpha("#000000", 0.4)}, 0 0 90px ${alpha(L.accent, 0.07 * focus)}`,
                  filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px) brightness(${(0.62 + 0.38 * focus).toFixed(3)})` : void 0,
                  opacity: 0.72 + 0.28 * focus
                } },
                __hf3.h(Terminal, { i, frame, focus })
              )
            );
          }))
        )
      )
    );
  };

  window.HFScene = Terminal3D;
})();
