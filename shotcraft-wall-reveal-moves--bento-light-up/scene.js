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
  var PITCH = {
    en: {
      motto: "Brand line. Your line here.",
      taglines: [
        "One line for your product here.",
        "Placeholder product copy, written for a brand.",
        "Every part, shown in one place.",
        "Sample copy for a product film.",
        "Plan. Build. Review. Deliver.",
        "Your product, on screen.",
        "From idea to launch.",
        "Start the project. Let the team ship it."
      ],
      features: [
        "Template cards",
        "Page captures",
        "Camera moves",
        "Beat-synced cuts",
        "Sound effects",
        "Motion editor",
        "Video render",
        "Project export"
      ],
      praise: [
        "Placeholder quote from a happy customer.",
        "Sample review text that fills this line.",
        "Our launch shipped the same afternoon.",
        "A second placeholder quote goes right here.",
        "Short sample testimonial for the layout."
      ],
      works: "Placeholder description · Example product line"
    },
    zh: {
      motto: "这里放品牌短句。",
      taglines: [
        "这里放一句产品介绍。",
        "占位文案，替换成你的卖点。",
        "这里放第三句宣传语。",
        "每一项功能，都在这里。",
        "规划、制作、审阅、交付。",
        "把产品放进画面里。"
      ],
      features: ["模板卡片", "页面截图", "镜头运动", "踩点剪辑", "音效", "动效编辑", "视频渲染", "工程导出"],
      praise: [
        "这里放一句用户评价。",
        "占位评价文字。",
        "下午提需求，晚上就上线了。",
        "这里放第四句评价。"
      ],
      works: "占位说明 · 示例产品线"
    }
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
  var hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var pick = (arr, i) => arr[(i % arr.length + arr.length) % arr.length];
  var fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  var series = (seed, n, trend = 0.35) => {
    const raw = Array.from({ length: n }, (_, i) => trend * (i / (n - 1)) + 0.15 * Math.sin(i * 0.52 + seed * 1.7) + 0.06 * Math.sin(i * 1.35 + seed * 0.6) + 0.04 * (hash(seed * 31 + i) - 0.5));
    const lo = Math.min(...raw);
    const hi = Math.max(...raw);
    return raw.map((v) => (v - lo) / (hi - lo || 1));
  };
  var smooth = (pts) => {
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  };
  var ICONS = {
    home: ["M2.75 7.25 8 3l5.25 4.25", "M4.25 6.25v6.5h7.5v-6.5"],
    chart: ["M3 13V9", "M6.5 13V4.5", "M10 13V7", "M13.5 13V3"],
    folder: ["M2.5 4.75c0-.7.55-1.25 1.25-1.25h2.6l1.5 1.5h4.4c.7 0 1.25.55 1.25 1.25v5.5c0 .7-.55 1.25-1.25 1.25h-8.5c-.7 0-1.25-.55-1.25-1.25z"],
    users: ["M6 7.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5z", "M2 13c.5-2.1 2-3.25 4-3.25S9.5 10.9 10 13", "M10.5 2.9a2.25 2.25 0 0 1 0 4.2", "M12 9.9c1 .5 1.7 1.5 2 3.1"],
    file: ["M4.25 2.5h4.5l3 3v7.25c0 .4-.35.75-.75.75h-6.75a.75.75 0 0 1-.75-.75v-9.5c0-.4.35-.75.75-.75z", "M8.75 2.5v3h3", "M5.75 9h4.5", "M5.75 11.25h3"],
    card: ["M3.75 3.75h8.5c.7 0 1.25.55 1.25 1.25v6c0 .7-.55 1.25-1.25 1.25h-8.5c-.7 0-1.25-.55-1.25-1.25v-6c0-.7.55-1.25 1.25-1.25z", "M2.5 6.75h11", "M4.75 9.5h2"],
    sliders: ["M3 4.5h5.5", "M11.5 4.5H13", "M3 11.5h1.5", "M7.5 11.5H13", "M10 3v3", "M6 10v3"],
    search: ["M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z", "m10.5 10.5 3 3"],
    bolt: ["M8.75 2 3.75 9h4l-.5 5 5-7h-4z"],
    globe: ["M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z", "M2.5 8h11", "M8 2.5c1.6 1.6 2.25 3.5 2.25 5.5S9.6 11.9 8 13.5C6.4 11.9 5.75 10 5.75 8S6.4 4.1 8 2.5z"],
    layers: ["M8 2.5 13.5 5.5 8 8.5 2.5 5.5z", "m2.5 8.25 5.5 3 5.5-3", "m2.5 10.75 5.5 3 5.5-3"],
    pulse: ["M2 8.5h2.5l1.5-4 3 8 1.5-4H14"],
    target: ["M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z", "M8 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"],
    grid: ["M3 3h4v4H3z", "M9 3h4v4H9z", "M3 9h4v4H3z", "M9 9h4v4H9z"],
    inbox: ["M2.5 9h3l1 1.75h3l1-1.75h3", "M4.25 3.5h7.5l1.75 5.5v3.25c0 .4-.35.75-.75.75h-9.5a.75.75 0 0 1-.75-.75V9z"],
    arrowUR: ["M5 11 11 5", "M6 5h5v5"],
    arrowR: ["M3.5 8h9", "M9 4.5 12.5 8 9 11.5"],
    chevron: ["m6 4 4 4-4 4"],
    clock: ["M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z", "M8 5v3.25l2.25 1.5"],
    bell: ["M4.5 6.5a3.5 3.5 0 0 1 7 0c0 3 1.25 4.25 1.25 4.25h-9.5S4.5 9.5 4.5 6.5z", "M6.75 13a1.4 1.4 0 0 0 2.5 0"]
  };
  var Ic = ({ name, size = 16, color, sw = 1.5 }) => __hf2.h("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round", strokeLinejoin: "round", style: { display: "block", flex: "none" } }, (ICONS[name] ?? []).map((d, i) => __hf2.h("path", { key: i, d })));
  var More = ({ color, size = 16 }) => __hf2.h("svg", { width: size, height: size, viewBox: "0 0 16 16", style: { display: "block", flex: "none" } }, [3.5, 8, 12.5].map((x) => __hf2.h("circle", { key: x, cx: x, cy: 8, r: 1.25, fill: color })));
  var INITIALS = ["AK", "MR", "JL", "SO", "TN", "EV", "DP", "CW"];
  var Avatar = ({ i, size, p, ring }) => __hf2.h("div", { style: {
    width: size,
    height: size,
    borderRadius: size / 2,
    flex: "none",
    boxSizing: "border-box",
    background: pick(p.avatar, i),
    color: p.avatarInk,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: size * 0.36,
    fontWeight: 600,
    letterSpacing: "0.01em",
    boxShadow: ring ? `0 0 0 2px ${p.ring}` : `inset 0 0 0 1px ${p.line}`
  } }, pick(INITIALS, i));
  var Chip = ({ p, children, accent, dot, size = 11.5 }) => __hf2.h(
    "div",
    { style: {
      display: "flex",
      alignItems: "center",
      gap: size * 0.45,
      flex: "none",
      whiteSpace: "nowrap",
      padding: `${size * 0.28}px ${size * 0.62}px`,
      borderRadius: size * 0.55,
      fontSize: size,
      fontWeight: 500,
      lineHeight: 1.2,
      color: accent ? p.accent : p.ink2,
      background: accent ? p.accentSoft : p.fill,
      boxShadow: accent ? "none" : `inset 0 0 0 1px ${p.line}`
    } },
    dot && __hf2.h("div", { style: { width: size * 0.5, height: size * 0.5, borderRadius: size, background: accent ? p.accent : p.ink3 } }),
    children
  );
  var KINDS = ["area", "list", "bars", "progress", "heat"];
  var COPY = {
    area: [
      { title: "Active users", icon: "users", value: "24,812", delta: "+12.4%", caption: "vs. previous 7 days", chip: "7d" },
      { title: "Sessions", icon: "pulse", value: "182,340", delta: "+8.1%", caption: "vs. previous 30 days", chip: "30d" },
      { title: "API requests", icon: "bolt", value: "1.20M", delta: "+3.6%", caption: "p95 latency 148 ms", chip: "24h" }
    ],
    list: [
      { title: "Top pages", icon: "globe", value: "", caption: "", chip: "Live" },
      { title: "Recent activity", icon: "inbox", value: "", caption: "", chip: "Today" }
    ],
    bars: [
      { title: "Revenue", icon: "chart", value: "$48.2k", delta: "+6.3%", caption: "Net volume this month", chip: "Monthly" },
      { title: "Orders", icon: "card", value: "3,912", delta: "+4.8%", caption: "Across all channels", chip: "Weekly" }
    ],
    progress: [
      { title: "Quarterly goals", icon: "target", value: "68%", caption: "of Q3 target reached", chip: "Q3" },
      { title: "Sprint 24", icon: "layers", value: "74%", caption: "31 of 42 issues closed", chip: "6d left" }
    ],
    heat: [
      { title: "Deploys", icon: "grid", value: "1,284", caption: "in the last 12 weeks", chip: "12w" },
      { title: "Activity", icon: "grid", value: "412", caption: "events this quarter", chip: "Q3" }
    ]
  };
  var PAGES = ["/pricing", "/docs/getting-started", "/changelog", "/blog/release-notes", "/integrations", "/careers"];
  var EVENTS = ["merged #482 into main", "commented on Roadmap", "deployed v2.14.0", "opened Billing v2", "closed 3 issues", "invited 2 members"];
  var GOALS = ["Design system", "Mobile app", "Billing v2", "Docs refresh", "Search"];
  var BASE_W = 484;
  var BASE_H = 414;
  var HEADER = 28;
  var GAP = 16;
  var METRIC = 64;
  var FOOTER = 54;
  var Body = ({ kind, w, h, seed, p, id }) => {
    if (kind === "area") {
      const n = 26;
      const v = series(seed, n, 0.42);
      const prev = series(seed + 11, n, 0.1);
      const yOf = (x) => 8 + (1 - x) * (h - 16);
      const pts = v.map((x, i) => [i / (n - 1) * (w - 6), yOf(x * 0.82 + 0.1)]);
      const ppts = prev.map((x, i) => [i / (n - 1) * (w - 6), yOf(x * 0.5 + 0.12)]);
      const line = smooth(pts);
      const last = pts[n - 1];
      return __hf2.h(
        "svg",
        { width: w, height: h, style: { display: "block", overflow: "visible" } },
        __hf2.h(
          "defs",
          null,
          __hf2.h(
            "linearGradient",
            { id, x1: "0", y1: "0", x2: "0", y2: "1" },
            __hf2.h("stop", { offset: "0", stopColor: p.accent, stopOpacity: 0.2 }),
            __hf2.h("stop", { offset: "1", stopColor: p.accent, stopOpacity: 0 })
          )
        ),
        [0.12, 0.5, 0.88].map((t) => __hf2.h("line", { key: t, x1: 0, x2: w, y1: h * t, y2: h * t, stroke: p.line, strokeWidth: 1, strokeDasharray: "2 5" })),
        __hf2.h("path", { d: smooth(ppts), fill: "none", stroke: p.chart2, strokeWidth: 1.5, strokeDasharray: "3 4" }),
        __hf2.h("path", { d: `${line} L${last[0].toFixed(1)},${h} L0,${h} Z`, fill: `url(#${id})` }),
        __hf2.h("path", { d: line, fill: "none", stroke: p.accent, strokeWidth: 2.25, strokeLinecap: "round" }),
        __hf2.h("circle", { cx: last[0], cy: last[1], r: 9, fill: p.accent, opacity: 0.14 }),
        __hf2.h("circle", { cx: last[0], cy: last[1], r: 4, fill: p.surface, stroke: p.accent, strokeWidth: 2 })
      );
    }
    if (kind === "bars") {
      const n = Math.max(8, Math.min(24, Math.round(w / 34)));
      const v = series(seed + 3, n, 0.3);
      const labelH = h >= 96 ? 20 : 0;
      const ch = h - labelH;
      const slot = w / n;
      const bw = slot * 0.56;
      const peak = v.indexOf(Math.max(...v));
      const step = Math.ceil(n / 6);
      const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return __hf2.h(
        "svg",
        { width: w, height: h, style: { display: "block" } },
        __hf2.h("line", { x1: 0, x2: w, y1: ch - 0.5, y2: ch - 0.5, stroke: p.line, strokeWidth: 1 }),
        v.map((x, i) => {
          const bh = Math.max(4, (0.16 + x * 0.84) * (ch - 6));
          return __hf2.h("rect", { key: i, x: i * slot + (slot - bw) / 2, y: ch - bh - 1, width: bw, height: bh, rx: Math.min(4, bw / 3), fill: i === peak ? p.accent : p.chart });
        }),
        labelH > 0 && v.map((_, i) => i % step === 0 ? __hf2.h("text", { key: i, x: i * slot + slot / 2, y: h - 4, textAnchor: "middle", fontSize: 11, fill: p.ink3, fontFamily: SANS }, MONTHS[(i / step + 7) % 12]) : null)
      );
    }
    if (kind === "list") {
      const rowH = 42;
      const rows = Math.max(1, Math.min(6, Math.floor(h / rowH)));
      const pages = seed % 2 === 0;
      return __hf2.h("div", { style: { width: w, height: h, display: "flex", flexDirection: "column" } }, Array.from({ length: rows }).map((_, i) => {
        const val = Math.round(9e3 * Math.pow(0.62, i) * (0.8 + hash(seed * 7 + i) * 0.4));
        const share = Math.pow(0.66, i);
        return __hf2.h(
          "div",
          { key: i, style: {
            height: rowH,
            flex: "none",
            display: "flex",
            alignItems: "center",
            gap: 10,
            position: "relative",
            borderTop: i === 0 ? "none" : `1px solid ${p.line}`,
            boxSizing: "border-box"
          } },
          pages ? __hf2.h(
            __hf2.Fragment,
            null,
            __hf2.h("div", { style: { position: "absolute", left: 0, top: 8, bottom: 8, width: `${share * 100}%`, borderRadius: 6, background: i === 0 ? p.accentSoft : p.fill } }),
            __hf2.h("div", { style: { position: "relative", paddingLeft: 10, fontSize: 13.5, color: p.ink, fontWeight: 500, fontFamily: MONO, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 } }, pick(PAGES, i + seed))
          ) : __hf2.h(
            __hf2.Fragment,
            null,
            __hf2.h(Avatar, { i: i + seed, size: 26, p }),
            __hf2.h(
              "div",
              { style: { fontSize: 13.5, color: p.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 } },
              __hf2.h("span", { style: { color: p.ink, fontWeight: 600 } }, pick(INITIALS, i + seed)),
              " ",
              pick(EVENTS, i + seed)
            )
          ),
          __hf2.h("div", { style: { position: "relative", marginLeft: "auto", paddingRight: 4, fontSize: 13, color: p.ink3, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" } }, pages ? fmt(val) : `${2 + i * 7 + seed % 5}m`)
        );
      }));
    }
    if (kind === "progress") {
      const rowH = 46;
      const rows = Math.max(1, Math.min(5, Math.floor(h / rowH)));
      return __hf2.h("div", { style: { width: w, height: h, display: "flex", flexDirection: "column", justifyContent: "flex-start" } }, Array.from({ length: rows }).map((_, i) => {
        const pct = Math.round(92 - i * 13 - hash(seed * 3 + i) * 12);
        return __hf2.h(
          "div",
          { key: i, style: { height: rowH, flex: "none", display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 } },
          __hf2.h(
            "div",
            { style: { display: "flex", fontSize: 13, color: p.ink2 } },
            __hf2.h("span", { style: { color: p.ink, fontWeight: 500 } }, pick(GOALS, i + seed)),
            __hf2.h(
              "span",
              { style: { marginLeft: "auto", fontVariantNumeric: "tabular-nums", color: p.ink3 } },
              pct,
              "%"
            )
          ),
          __hf2.h(
            "div",
            { style: { height: 6, borderRadius: 3, background: p.fill2, overflow: "hidden" } },
            __hf2.h("div", { style: { width: `${pct}%`, height: "100%", borderRadius: 3, background: i === 0 ? p.accent : p.chart2 } })
          )
        );
      }));
    }
    const gap = 5;
    const cell = Math.max(6, Math.min(18, Math.floor((h - gap * 6) / 7)));
    const cols = Math.max(4, Math.floor((w + gap) / (cell + gap)));
    const fills = [p.fill2, p.chart, p.accent, p.accent, p.accent];
    const alphas = [1, 1, 0.32, 0.58, 0.9];
    return __hf2.h("svg", { width: w, height: h, style: { display: "block" } }, Array.from({ length: cols * 7 }).map((_, k) => {
      const c = Math.floor(k / 7);
      const r = k % 7;
      const lvl = Math.min(4, Math.floor(Math.pow(hash(seed * 13 + k), 1.7) * 3.3 + c / cols * 1.5));
      return __hf2.h("rect", { key: k, x: c * (cell + gap), y: r * (cell + gap), width: cell, height: cell, rx: Math.min(4, cell / 4), fill: fills[lvl], fillOpacity: alphas[lvl] });
    }));
  };
  var CardContent = ({ Wd, Hd, seed, p, tone }) => {
    const kind = pick(KINDS, seed - 1);
    const c = pick(COPY[kind], Math.floor((seed - 1) / KINDS.length));
    const hasMetric = kind !== "list";
    const wide = Wd > Hd * 2.4;
    const showFooter = !wide && Hd >= 340;
    const id = `fx-area-${tone}-${seed}`;
    const stackH = HEADER + GAP + (hasMetric && !wide ? METRIC + GAP : 0) + (showFooter ? FOOTER : 0);
    const bodyH = wide ? Hd - HEADER - GAP : Hd - stackH;
    const metricW = wide && hasMetric ? Math.min(260, Wd * 0.36) : 0;
    const bodyW = wide && hasMetric ? Wd - metricW - 28 : Wd;
    const metric = hasMetric && __hf2.h(
      "div",
      { style: { flex: "none", width: metricW || void 0 } },
      __hf2.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 10, height: 40 } },
        __hf2.h("div", { style: { fontSize: 40, fontWeight: 650, color: p.ink, letterSpacing: "-0.035em", lineHeight: 1, fontVariantNumeric: "tabular-nums" } }, c.value),
        c.delta && __hf2.h(
          Chip,
          { p, accent: true, size: 12 },
          __hf2.h(Ic, { name: "arrowUR", size: 11, color: p.accent, sw: 1.8 }),
          c.delta
        )
      ),
      __hf2.h("div", { style: { marginTop: 9, fontSize: 13, color: p.ink3, lineHeight: "15px", whiteSpace: "nowrap" } }, c.caption)
    );
    return __hf2.h(
      "div",
      { style: { width: Wd, height: Hd, display: "flex", flexDirection: "column", fontFamily: SANS, color: p.ink } },
      __hf2.h(
        "div",
        { style: { height: HEADER, flex: "none", display: "flex", alignItems: "center", gap: 10 } },
        __hf2.h(
          "div",
          { style: {
            width: 28,
            height: 28,
            borderRadius: 8,
            background: p.fill,
            boxShadow: `inset 0 0 0 1px ${p.line}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: "none"
          } },
          __hf2.h(Ic, { name: c.icon, size: 15, color: p.ink2 })
        ),
        __hf2.h("div", { style: { fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap" } }, c.title),
        __hf2.h("div", { style: { marginLeft: "auto" } }),
        __hf2.h(Chip, { p, dot: kind === "list", accent: kind === "list" }, c.chip),
        __hf2.h(More, { color: p.ink3 })
      ),
      __hf2.h("div", { style: { height: GAP, flex: "none" } }),
      wide ? __hf2.h(
        "div",
        { style: { display: "flex", gap: 28, alignItems: "flex-start", height: bodyH } },
        metric,
        bodyH >= 36 && __hf2.h(Body, { kind, w: bodyW, h: bodyH, seed, p, id })
      ) : __hf2.h(
        __hf2.Fragment,
        null,
        metric,
        hasMetric && __hf2.h("div", { style: { height: GAP, flex: "none" } }),
        bodyH >= 36 && __hf2.h(Body, { kind, w: Wd, h: bodyH, seed, p, id })
      ),
      showFooter && __hf2.h(
        "div",
        { style: {
          marginTop: "auto",
          height: FOOTER - 14,
          flex: "none",
          borderTop: `1px solid ${p.line}`,
          display: "flex",
          alignItems: "flex-end",
          gap: 10,
          boxSizing: "border-box"
        } },
        __hf2.h("div", { style: { display: "flex" } }, [0, 1, 2].map((j) => __hf2.h(
          "div",
          { key: j, style: { marginLeft: j ? -4 : 0 } },
          __hf2.h(Avatar, { i: seed + j * 3, size: 24, p, ring: true })
        ))),
        __hf2.h(
          "div",
          { style: { fontSize: 12.5, color: p.ink3, lineHeight: "24px", whiteSpace: "nowrap" } },
          "Updated ",
          2 + seed * 7 % 50,
          "m ago"
        ),
        __hf2.h(
          "div",
          { style: { marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 12.5, fontWeight: 500, color: p.ink2, lineHeight: "24px" } },
          "View ",
          __hf2.h(Ic, { name: "arrowR", size: 13, color: p.ink2 })
        )
      )
    );
  };
  var Card = ({ w, h, seed = 0, style, tone = "light" }) => {
    const p = P[tone];
    const W = w > 0 ? w : 524;
    const H = h > 0 ? h : 454;
    const pad = typeof style?.padding === "number" ? style.padding : 19;
    const innerW0 = Math.max(40, W - 2 * (pad + 1));
    const innerH0 = Math.max(40, H - 2 * (pad + 1));
    const kOf = (iw, ih) => Math.min(Math.max(Math.sqrt(iw / BASE_W * (ih / BASE_H)), 0.62), 2.4, iw / 300, ih / 110);
    const extra = Math.max(0, kOf(innerW0, innerH0) - 1) * 12;
    const innerW = innerW0 - 2 * extra;
    const innerH = innerH0 - 2 * extra;
    const k = kOf(innerW, innerH);
    return __hf2.h(
      "div",
      { style: {
        // 外形与旧版一致：w×h、圆角 14、border+padding 合计 20 的内容内缩（2px 灰边 → 1px 发丝线 + 19 padding）
        width: w,
        height: h,
        background: p.surface,
        border: `1px solid ${p.line}`,
        borderRadius: 14,
        padding: 19,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        overflow: "hidden",
        boxShadow: p.shadow,
        ...style
      } },
      __hf2.h(
        "div",
        { style: { flex: "none", margin: extra } },
        __hf2.h(
          "div",
          { style: { width: innerW / k, height: innerH / k, zoom: k } },
          __hf2.h(CardContent, { Wd: innerW / k, Hd: innerH / k, seed, p, tone })
        )
      )
    );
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
  var rgb = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var hash2 = (n) => {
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
    const ox = Math.floor(hash2(k * 3 + 1) * tile);
    const oy = Math.floor(hash2(k * 7 + 2) * tile);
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
  var AbsoluteFill = __hf4.AbsoluteFill;
  var Easing = window.HFFrameMath.Easing;
  var interpolate = window.HFFrameMath.interpolate;
  var useCurrentFrame2 = __hf4.getFrame;
  var BENTO_LIGHT_UP_DURATION = 150;
  var AMBER = "#e8b45e";
  var FIRST = 20;
  var GAP2 = 12;
  var CELL_H = 330;
  var GUT = 44;
  var U = 480;
  var ROW_W = U * 3 + GUT * 2;
  var LEFT = (1920 - ROW_W) / 2;
  var TOP = (1080 - (CELL_H * 2 + GUT)) / 2 + 44;
  var WIDTHS = [
    [1.25, 0.875, 0.875],
    [0.875, 0.875, 1.25]
  ];
  var CELLS = WIDTHS.flatMap((row, r) => {
    let x = LEFT;
    return row.map((k) => {
      const w = k * U;
      const c = { x, y: TOP + r * (CELL_H + GUT), w };
      x += w + GUT;
      return c;
    });
  });
  var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var Cell = ({ i, frame }) => {
    const start = FIRST + i * GAP2;
    const { x, y, w } = CELLS[i];
    const draw = interpolate(frame, [start, start + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    const strokeFade = interpolate(frame, [start + 12, start + 26], [1, 0.4], { ...clamp, easing: Easing.out(Easing.quad) });
    const ring = interpolate(frame, [start + 2, start + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    const lit = interpolate(frame, [start + 6, start + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    const rise = interpolate(frame, [start + 6, start + 14], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 1.4, 0.5, 1) });
    const opacity = 0.18 + 0.82 * lit;
    const ty = 20 * (1 - rise);
    const jitter = Math.abs(Math.sin(i * 127.3) * 43758.5453 % 1);
    const pulse = lit * (1 - lit) * 4;
    const head = 100 * draw;
    const TAIL = 22;
    return __hf4.h(
      "div",
      { style: { position: "absolute", left: x, top: y, width: w, height: CELL_H } },
      __hf4.h(
        "div",
        { style: { opacity, transform: `translateY(${ty.toFixed(2)}px)`, borderRadius: 14 } },
        __hf4.h(Card, { w, h: CELL_H, seed: i + 1, tone: "dark" }),
        __hf4.h("div", { style: {
          position: "absolute",
          inset: 0,
          borderRadius: 14,
          pointerEvents: "none",
          background: `radial-gradient(90% 70% at 50% 0%, rgba(232,180,94,${(0.16 * pulse * (0.8 + jitter * 0.4)).toFixed(3)}), rgba(232,180,94,0) 70%)`
        } })
      ),
      draw > 0 && __hf4.h(
        "svg",
        { width: w, height: CELL_H, viewBox: `0 0 ${w} ${CELL_H}`, style: { position: "absolute", left: 0, top: ty, overflow: "visible" } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "filter",
            { id: `blu-glow-${i}`, x: "-10%", y: "-10%", width: "120%", height: "120%" },
            __hf4.h("feGaussianBlur", { stdDeviation: 4 + jitter * 2 })
          )
        ),
        __hf4.h("rect", { x: 0.75, y: 0.75, width: w - 1.5, height: CELL_H - 1.5, rx: 14, fill: "none", stroke: AMBER, strokeWidth: 1.5, pathLength: 100, strokeDasharray: 100, strokeDashoffset: 100 * (1 - draw), opacity: ring * strokeFade }),
        [0, 1].map((k) => __hf4.h("rect", { key: k, x: 1.5, y: 1.5, width: w - 3, height: CELL_H - 3, rx: 14, fill: "none", stroke: k ? "#ffe3ae" : AMBER, strokeWidth: k ? 2.5 : 6, strokeLinecap: "round", pathLength: 100, strokeDasharray: `${TAIL} ${100 - TAIL}`, strokeDashoffset: TAIL - head, opacity: (1 - interpolate(frame, [start + 8, start + 16], [0, 1], clamp)) * (k ? 1 : 0.8), filter: k ? void 0 : `url(#blu-glow-${i})` }))
      )
    );
  };
  var BentoLightUp = () => {
    const frame = useCurrentFrame2();
    const push = interpolate(frame, [96, 121], [1, 1.04], { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
    const titleLit = interpolate(frame, [FIRST, FIRST + 20], [0.25, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    const allLit = interpolate(frame, [FIRST + 5 * GAP2 + 6, FIRST + 5 * GAP2 + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden" } },
      __hf4.h(Backdrop, { tone: "dark", light: { x: 0.5, y: 0.1 }, accent: AMBER, grain: 0, vignette: 0.55 }),
      __hf4.h(AbsoluteFill, { style: {
        background: "radial-gradient(ellipse 50% 40% at 50% 62%, rgba(232,180,94,0.10), rgba(232,180,94,0) 70%)",
        opacity: 0.3 + 0.7 * allLit
      } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: "960px 540px" } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: LEFT, top: TOP - 132, fontFamily: FONT.sans, opacity: titleLit } },
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 9, height: 18 } },
            __hf4.h(ShotcraftMark, { size: 24, tone: "dark" }),
            __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 17, fontWeight: 700, letterSpacing: "0.03em", color: AMBER, opacity: 0.9, lineHeight: 1 } }, BRAND.name)
          ),
          __hf4.h("div", { style: { marginTop: 10, fontSize: 56, fontWeight: 700, letterSpacing: "-0.03em", color: "#f1efe9", lineHeight: 1 } }, PITCH.en.taglines[2])
        ),
        CELLS.map((_, i) => __hf4.h(Cell, { key: i, i, frame }))
      ),
      __hf4.h(Grain, { opacity: 0.08, blend: "soft-light" })
    );
  };

  window.HFScene = BentoLightUp;
})();
