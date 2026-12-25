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
    const id = React2.useId().replace(/[^a-zA-Z0-9]/g, "");
    const fp = Math.max(0, Math.min(1, frameProgress));
    const cp = Math.max(0, Math.min(1, cutProgress));
    return __hf2.h(
      "svg",
      { width: size, height: size, viewBox: "0 0 128 128", style: { display: "block", overflow: "visible", ...style } },
      __hf2.h(
        "defs",
        null,
        __hf2.h(
          "clipPath",
          { id: `f${id}` },
          __hf2.h("rect", { x: 16, y: 0, width: 96 * fp, height: 128 })
        ),
        __hf2.h(
          "clipPath",
          { id: `c${id}` },
          __hf2.h("polygon", { points: `56,84 ${56 + 36 * cp},${84 - 36 * cp} ${84 + 36 * cp},${84 - 36 * cp} 84,84` })
        )
      ),
      fp > 0 && __hf2.h("path", { d: MARK_PATHS.frame, fill: frameColor ?? (tone === "dark" ? BRAND.paper : BRAND.ink), clipPath: fp < 1 ? `url(#f${id})` : void 0 }),
      cp > 0 && __hf2.h("path", { d: MARK_PATHS.cut, fill: cutColor ?? BRAND.amber, clipPath: cp < 1 ? `url(#c${id})` : void 0 })
    );
  };

  var __hf3 = window.HFNative;
  var React3 = __hf3.React;
  var useId = __hf3.React.useId;
  var AbsoluteFill = __hf3.AbsoluteFill;
  var useCurrentFrame2 = __hf3.getFrame;
  var interpolate = window.HFFrameMath.interpolate;
  var Easing = window.HFFrameMath.Easing;
  var NEON_FRAME_FORERUN_ORBIT_DURATION = 140;
  var easeFall = Easing.bezier(0.5, 0.05, 0.6, 1);
  var FloatWrap = ({ h, children }) => __hf3.h(
    "div",
    { style: { position: "relative" } },
    h > 1 && __hf3.h("div", { style: {
      position: "absolute",
      inset: 0,
      transform: `translate(${(h * 0.26).toFixed(2)}px, ${(h * 0.48).toFixed(2)}px) scale(${(1 + h * 12e-4).toFixed(4)})`,
      filter: `brightness(0) blur(${(1.5 + h * 0.11).toFixed(2)}px)`,
      opacity: Math.max(0.08, 0.3 - h * 11e-4),
      pointerEvents: "none"
    } }, children),
    __hf3.h("div", { style: { transform: `translate(${(-h * 0.36).toFixed(2)}px, ${(-h * 0.82).toFixed(2)}px) scale(${(1 + h * 7e-4).toFixed(4)})` } }, children)
  );
  var LAND = 0.52;
  var liftOf = (t, land, H) => {
    const FALL = 0.3;
    const p = Math.min(1, Math.max(0, (t - (LAND - FALL)) / FALL));
    return (1 - easeFall(p)) * H;
  };
  var mulberry32 = (a) => () => {
    let t = a += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  var INK = "#1c1d22";
  var INK2 = "#5d5f67";
  var INK3 = "#9c9ea6";
  var HAIR = "rgba(20,22,28,0.08)";
  var ACC = "#6a5ae0";
  var PW = 1330;
  var PH = 790;
  var PL = 1e3;
  var FRAME_D = `M 0 ${PH / 2} L 0 0 L ${PW} 0 L ${PW} ${PH} L 0 ${PH} Z`;
  var Glyph = ({ k, c = INK2 }) => {
    const p = { fill: "none", stroke: c, strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" };
    return __hf3.h(
      "svg",
      { width: 17, height: 17, viewBox: "0 0 18 18" },
      k === 0 && __hf3.h("path", { d: "M3 8 L9 3 L15 8 V15 H3 Z M7.5 15 V11 H10.5 V15", ...p }),
      k === 1 && __hf3.h("path", { d: "M2.5 10 L4.5 4 H13.5 L15.5 10 V14.5 H2.5 Z M2.5 10 H6.5 L7.5 11.5 H10.5 L11.5 10 H15.5", ...p }),
      k === 2 && __hf3.h(
        __hf3.Fragment,
        null,
        __hf3.h("circle", { cx: 9, cy: 9, r: 6.2, ...p }),
        __hf3.h("path", { d: "M6.2 9.2 L8.2 11.2 L12 7", ...p })
      ),
      k === 3 && __hf3.h("path", { d: "M4.5 2.5 H10.5 L14 6 V15.5 H4.5 Z M10.5 2.5 V6 H14 M7 9.5 H11.5 M7 12.5 H11.5", ...p }),
      k === 4 && __hf3.h(
        __hf3.Fragment,
        null,
        __hf3.h("rect", { x: 2.5, y: 2.5, width: 13, height: 13, rx: 2, ...p }),
        __hf3.h("path", { d: "M6 12.5 V9.5 M9 12.5 V6 M12 12.5 V8", ...p })
      ),
      k === 5 && __hf3.h(
        __hf3.Fragment,
        null,
        __hf3.h("circle", { cx: 9, cy: 9, r: 6.2, ...p }),
        __hf3.h("circle", { cx: 9, cy: 9, r: 2.6, ...p })
      )
    );
  };
  var NAV = ["Home", "Inbox", "My Shots", "Recipes", "Renders", "Goals"];
  var SPACES = [["Launch film", "#8b7cf0"], ["Promo reel", "#e48aa8"], ["Explainers", "#5aa5e6"], ["Sound design", "#e8a35c"], ["Page captures", "#5bbf95"]];
  var RECENTS = [
    ["Launch film v3", "Storyboard · 2h ago", 3],
    ["Shot list", "List · 4h ago", 2],
    ["Render queue", "Dashboard · Yesterday", 4],
    ["Crash zoom recipe", "Doc · Yesterday", 3],
    ["Beat grid", "Board · Mon", 2],
    ["Hero frames", "Whiteboard · Mon", 5],
    ["Ship the promo", "Goal · Last week", 5]
  ];
  var TASKS = [
    ["Add shot: crash zoom on pricing", "#e05c5c", "In review", "Today"],
    ["Sync cuts to the soundtrack beat", "#e8a23c", "In progress", "Tomorrow"],
    ["Capture checkout page at 2x", "#e05c5c", "Blocked", "Today"],
    ["Tune the 2.5D camera move", "#5aa5e6", "In progress", "Fri"],
    ["Render launch film at 1080p", "#5aa5e6", "To do", "Mon"],
    ["Export editor project", "#9a9ca4", "To do", "Next week"]
  ];
  var AV = ["#e4e1da", "#dde0e8", "#e8e2e8", "#dce6e1"];
  var Chip = ({ w, i }) => {
    const [title, meta, k] = RECENTS[i];
    return __hf3.h(
      "div",
      { style: {
        width: w,
        height: 74,
        background: "#ffffff",
        borderRadius: 10,
        padding: "13px 14px",
        boxSizing: "border-box",
        boxShadow: `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,18,24,0.05), 0 6px 14px -8px rgba(16,18,24,0.12)`,
        display: "flex",
        gap: 11,
        alignItems: "flex-start"
      } },
      __hf3.h(
        "div",
        { style: { width: 30, height: 30, borderRadius: 8, background: "#f2f2f0", boxShadow: `inset 0 0 0 1px ${HAIR}`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" } },
        __hf3.h(Glyph, { k, c: i === 0 ? ACC : INK2 })
      ),
      __hf3.h(
        "div",
        { style: { minWidth: 0 } },
        __hf3.h("div", { style: { fontSize: 15, fontWeight: 600, color: INK, letterSpacing: "-0.01em", whiteSpace: "nowrap" } }, title),
        __hf3.h("div", { style: { fontSize: 12.5, color: INK3, marginTop: 5, whiteSpace: "nowrap" } }, meta)
      )
    );
  };
  var HomePage = ({ t = 1 }) => {
    const L = (land, H = 72) => liftOf(t, land, H * 1.7);
    return __hf3.h(
      "div",
      { style: {
        width: PW,
        height: PH,
        background: "linear-gradient(180deg, #f8f8f7 0%, #f3f3f1 100%)",
        borderRadius: 6,
        display: "flex",
        // 不裁切：悬空组件按透视本就会探出面板边缘，裁掉会在半空被切成半截
        overflow: "visible",
        boxSizing: "border-box",
        fontFamily: FONT.sans
      } },
      __hf3.h(
        "div",
        { style: { width: 290, background: "#f0f0ee", borderRadius: "6px 0 0 6px", boxShadow: `inset -1px 0 0 ${HAIR}`, padding: "26px 22px", boxSizing: "border-box" } },
        __hf3.h(
          FloatWrap,
          { h: L(0.24, 84) },
          __hf3.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 11, marginBottom: 26, padding: "0 4px" } },
            __hf3.h(ShotcraftMark, { size: 30, tone: "light" }),
            __hf3.h("div", { style: { fontFamily: BRAND.font, fontSize: 17, fontWeight: 700, color: INK, letterSpacing: "0.01em", whiteSpace: "nowrap" } }, BRAND.name),
            __hf3.h(
              "svg",
              { width: 12, height: 12, viewBox: "0 0 12 12", style: { marginLeft: 2 } },
              __hf3.h("path", { d: "M3 4.5 L6 7.5 L9 4.5", fill: "none", stroke: INK3, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" })
            )
          )
        ),
        NAV.map((n, i) => __hf3.h(
          FloatWrap,
          { key: n, h: L(0.3 + i * 0.045, 66) },
          __hf3.h(
            "div",
            { style: {
              display: "flex",
              alignItems: "center",
              gap: 11,
              height: 36,
              padding: "0 10px",
              borderRadius: 8,
              background: i === 0 ? "#ffffff" : "transparent",
              boxShadow: i === 0 ? `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,18,24,0.06)` : void 0
            } },
            __hf3.h(Glyph, { k: i, c: i === 0 ? ACC : INK2 }),
            __hf3.h("div", { style: { fontSize: 15, fontWeight: i === 0 ? 600 : 500, color: i === 0 ? INK : INK2 } }, n),
            i === 1 && __hf3.h("div", { style: { marginLeft: "auto", fontSize: 11.5, fontWeight: 700, color: "#fff", background: ACC, borderRadius: 9, padding: "2px 7px", fontVariantNumeric: "tabular-nums" } }, "4")
          )
        )),
        __hf3.h(
          FloatWrap,
          { h: L(0.56, 62) },
          __hf3.h("div", { style: { fontSize: 11.5, fontWeight: 650, letterSpacing: "0.09em", color: INK3, margin: "26px 10px 10px" } }, "SPACES")
        ),
        SPACES.map(([n, c], i) => __hf3.h(
          FloatWrap,
          { key: n, h: L(0.62 + i * 0.05, 66) },
          __hf3.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 11, height: 34, padding: "0 10px" } },
            __hf3.h("div", { style: { width: 18, height: 18, borderRadius: 5, background: c, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)", color: "#fff", fontSize: 10.5, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" } }, n[0]),
            __hf3.h("div", { style: { fontSize: 14.5, color: INK2 } }, n)
          )
        ))
      ),
      __hf3.h(
        "div",
        { style: { flex: 1, padding: "30px 40px", boxSizing: "border-box" } },
        __hf3.h(
          FloatWrap,
          { h: L(0.26, 90) },
          __hf3.h(
            "div",
            { style: { display: "flex", alignItems: "baseline", gap: 14, marginBottom: 20 } },
            __hf3.h("div", { style: { fontSize: 28, fontWeight: 700, color: INK, letterSpacing: "-0.025em" } }, "Good morning, Dana"),
            __hf3.h("div", { style: { fontSize: 14, color: INK3 } }, "Tuesday, Oct 14")
          )
        ),
        __hf3.h(
          FloatWrap,
          { h: L(0.34, 80) },
          __hf3.h(
            "div",
            { style: {
              height: 46,
              borderRadius: 12,
              marginBottom: 24,
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              background: "#ffffff",
              boxShadow: `0 0 0 1px rgba(20,22,28,0.11), 0 1px 2px rgba(16,18,24,0.05)`
            } },
            __hf3.h(
              "svg",
              { width: 17, height: 17, viewBox: "0 0 18 18" },
              __hf3.h("circle", { cx: 8, cy: 8, r: 5.2, fill: "none", stroke: INK3, strokeWidth: 1.8 }),
              __hf3.h("path", { d: "M12 12 L15.5 15.5", stroke: INK3, strokeWidth: 1.8, strokeLinecap: "round" })
            ),
            __hf3.h("div", { style: { fontSize: 15, color: INK3, marginLeft: 12 } }, "Search shots, recipes and renders…"),
            __hf3.h("div", { style: { marginLeft: "auto", fontSize: 12, fontFamily: FONT.mono, color: INK3, background: "#f3f3f1", borderRadius: 6, padding: "3px 7px", boxShadow: `inset 0 0 0 1px ${HAIR}` } }, "⌘K")
          )
        ),
        __hf3.h("div", { style: { display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 28 } }, [0, 1, 2, 3, 4, 5, 6].map((i) => __hf3.h(
          FloatWrap,
          { key: i, h: L(0.42 + i * 0.04, 76) },
          __hf3.h(Chip, { w: 228, i })
        ))),
        __hf3.h(
          FloatWrap,
          { h: L(0.72, 60) },
          __hf3.h("div", { style: { display: "flex", gap: 26, marginBottom: 6, boxShadow: `inset 0 -1px 0 ${HAIR}` } }, ["My Work", "Assigned", "Comments", "Done"].map((n, i) => __hf3.h("div", { key: n, style: { fontSize: 14.5, fontWeight: i === 0 ? 650 : 500, color: i === 0 ? INK : INK3, paddingBottom: 11, boxShadow: i === 0 ? `inset 0 -2px 0 ${ACC}` : void 0 } }, n)))
        ),
        TASKS.map(([title, pri, status, due], i) => __hf3.h(
          FloatWrap,
          { key: i, h: L(0.78 + i * 0.04, 64) },
          __hf3.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 14, height: 44, boxShadow: `inset 0 -1px 0 ${HAIR}` } },
            __hf3.h("div", { style: { width: 16, height: 16, borderRadius: 8, boxShadow: `inset 0 0 0 1.8px ${pri}` } }),
            __hf3.h("div", { style: { fontSize: 15, color: INK, fontWeight: 500 } }, title),
            __hf3.h("div", { style: { marginLeft: "auto", fontSize: 12.5, fontWeight: 600, color: status === "Blocked" ? "#b4453f" : INK2, background: status === "Blocked" ? "#fbe8e6" : "#efefed", borderRadius: 6, padding: "3px 9px" } }, status),
            __hf3.h("div", { style: { display: "flex", width: 62, justifyContent: "flex-end" } }, [0, 1].map((k) => __hf3.h("div", { key: k, style: { width: 24, height: 24, borderRadius: 12, background: AV[(i + k) % 4], marginLeft: k ? -4 : 0, boxShadow: "0 0 0 2px #f6f6f5", fontSize: 9.5, fontWeight: 700, color: "#55575e", display: "flex", alignItems: "center", justifyContent: "center" } }, ["DW", "MK", "JS", "AL"][(i + k) % 4]))),
            __hf3.h("div", { style: { width: 78, textAlign: "right", fontSize: 13, color: due === "Today" ? "#c2453f" : INK3, fontVariantNumeric: "tabular-nums" } }, due)
          )
        ))
      )
    );
  };
  var rng = mulberry32(20260718);
  var HUES = ["#b06af0", "#e879c9", "#f0a35c", "#6a7df0", "#e0679a", "#8a5cf0", "#c06af0"];
  var BG_FRAMES = Array.from({ length: 18 }).map(() => ({
    x: rng() * 2e3 - 120,
    y: rng() * 1100 - 60,
    w: 160 + rng() * 480,
    h: 70 + rng() * 220,
    hue: HUES[Math.floor(rng() * HUES.length)],
    phase: rng() * 90,
    period: 55 + rng() * 70,
    skew: -14 + rng() * 10
  }));
  var NeonFrameForerunOrbit = () => {
    const frame = useCurrentFrame2();
    const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
    const trace = interpolate(frame, [0, 14], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.3, 0.1, 0.3, 1)
    });
    const lit = interpolate(frame, [8, 30], [0.25, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.35, 0, 0.3, 1)
    });
    const frameLine = interpolate(frame, [96, 130], [1, 0.35], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const rimGlow = interpolate(frame, [0, 20, 108, 138], [0.7, 1, 0.75, 0.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const bgLit = interpolate(frame, [0, 30, 100, 136], [0.3, 1, 0.85, 0.1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const orbit = interpolate(frame, [0, 128], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.42, 0.05, 0.32, 1)
    });
    const rotY = 38 - 64 * orbit;
    const rotX = 6 - 2.5 * orbit;
    const rotZ = 3 - 7.5 * orbit;
    const scale = 0.8 + 0.08 * Math.sin(orbit * Math.PI) + 0.1 * orbit;
    const pOrigin = 30 + 34 * orbit;
    const headP = trace * (PL / 2);
    const drop = interpolate(frame, [10, 118], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf3.h(
      AbsoluteFill,
      { style: { background: "#060509", overflow: "hidden" } },
      __hf3.h(
        "svg",
        { width: 1920, height: 1080, style: { position: "absolute" } },
        __hf3.h(
          "defs",
          null,
          __hf3.h(
            "filter",
            { id: `obgblur-${uid}`, x: "-60%", y: "-60%", width: "220%", height: "220%" },
            __hf3.h("feGaussianBlur", { stdDeviation: 7 })
          )
        ),
        BG_FRAMES.map((b, i) => {
          const breath = 0.5 + 0.5 * Math.sin((frame + b.phase) / b.period * Math.PI * 2);
          const op = bgLit * (0.18 + 0.4 * breath);
          return __hf3.h(
            "g",
            { key: i, transform: `translate(${b.x} ${b.y}) skewY(${b.skew * 0.4}) skewX(${b.skew})` },
            __hf3.h("rect", { width: b.w, height: b.h, rx: 4, fill: "none", stroke: b.hue, strokeWidth: 7, filter: `url(#obgblur-${uid})`, opacity: op * 0.8 }),
            __hf3.h("rect", { width: b.w, height: b.h, rx: 4, fill: "none", stroke: b.hue, strokeWidth: 1.6, opacity: op })
          );
        })
      ),
      __hf3.h(
        "div",
        { style: { position: "absolute", inset: 0, perspective: 1500, perspectiveOrigin: `${pOrigin}% 44%` } },
        __hf3.h(
          "div",
          { style: {
            position: "absolute",
            left: (1920 - PW) / 2,
            top: (1080 - PH) / 2 - 10,
            transform: `scale(${scale}) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
            transformStyle: "preserve-3d"
          } },
          __hf3.h(
            "div",
            { style: { opacity: trace > 0.4 ? 1 : 0, filter: `brightness(${Math.max(0.05, lit)})` } },
            __hf3.h(HomePage, { t: drop }),
            __hf3.h("div", { style: {
              position: "absolute",
              inset: 0,
              borderRadius: 6,
              background: "linear-gradient(150deg, rgba(30,20,60,0.5), rgba(0,0,0,0.78))",
              opacity: 1 - lit
            } })
          ),
          __hf3.h("div", { style: {
            position: "absolute",
            left: 0,
            top: 0,
            width: PW,
            height: PH,
            borderRadius: 6,
            pointerEvents: "none",
            boxShadow: "0 30px 90px -10px rgba(0,0,0,0.75), 0 8px 24px rgba(0,0,0,0.45)",
            opacity: Math.min(1, trace * 1.4),
            transform: "translateZ(-1px)"
          } }),
          __hf3.h("div", { style: {
            position: "absolute",
            left: -10,
            top: -10,
            width: PW + 20,
            height: PH + 20,
            borderRadius: 12,
            opacity: rimGlow * Math.min(1, trace * 1.6),
            boxShadow: "-18px -8px 42px 6px rgba(185,95,240,0.42), 22px 24px 56px 12px rgba(240,150,90,0.30), 0 14px 80px 22px rgba(200,100,220,0.20)"
          } }),
          __hf3.h(
            "svg",
            { width: PW + 80, height: PH + 80, viewBox: `-40 -40 ${PW + 80} ${PH + 80}`, style: { position: "absolute", left: -40, top: -40 } },
            __hf3.h(
              "defs",
              null,
              __hf3.h(
                "linearGradient",
                { id: `omainfg-${uid}`, gradientUnits: "userSpaceOnUse", x1: 0, y1: 0, x2: PW, y2: PH },
                __hf3.h("stop", { offset: "0%", stopColor: "#c07af5" }),
                __hf3.h("stop", { offset: "38%", stopColor: "#e58bd8" }),
                __hf3.h("stop", { offset: "72%", stopColor: "#f0b06a" }),
                __hf3.h("stop", { offset: "100%", stopColor: "#e8925c" })
              ),
              __hf3.h(
                "filter",
                { id: `ofblur-${uid}`, x: "-40%", y: "-40%", width: "180%", height: "180%" },
                __hf3.h("feGaussianBlur", { stdDeviation: 10 })
              ),
              __hf3.h(
                "filter",
                { id: `ofblur2-${uid}`, x: "-40%", y: "-40%", width: "180%", height: "180%" },
                __hf3.h("feGaussianBlur", { stdDeviation: 3 })
              )
            ),
            [1, -1].map((dir) => __hf3.h(
              "g",
              { key: dir },
              __hf3.h("path", { d: FRAME_D, pathLength: PL, fill: "none", stroke: `url(#omainfg-${uid})`, strokeWidth: 14, strokeLinecap: "butt", filter: `url(#ofblur-${uid})`, strokeDasharray: `${headP} ${PL}`, strokeDashoffset: dir === 1 ? 0 : -(PL - headP), opacity: 0.6 * rimGlow }),
              __hf3.h("path", { d: FRAME_D, pathLength: PL, fill: "none", stroke: `url(#omainfg-${uid})`, strokeWidth: 3.5, strokeLinecap: "butt", strokeDasharray: `${headP} ${PL}`, strokeDashoffset: dir === 1 ? 0 : -(PL - headP), opacity: 0.95 * frameLine }),
              trace < 1 && __hf3.h("path", { d: FRAME_D, pathLength: PL, fill: "none", stroke: "#ffffff", strokeWidth: 6, strokeLinecap: "round", filter: `url(#ofblur2-${uid})`, strokeDasharray: `8 ${PL}`, strokeDashoffset: dir === 1 ? -Math.max(0, headP - 8) : -(PL - headP), opacity: 0.95 })
            ))
          )
        )
      ),
      __hf3.h(Vignette, { strength: 0.5, inner: 0.45, color: "#030206" }),
      __hf3.h(Grain, { opacity: 0.07, blend: "soft-light" })
    );
  };

  window.HFScene = NeonFrameForerunOrbit;
})();
