// Each call creates isolated frame state, layout caches and a scene function.
window.HFCardFactories=window.HFCardFactories||{};
window.HFCardFactories["RingDiagramAnnotationReveal"]=function(){
/*! HFFrameMath: interpolate, interpolateColors, spring and Easing for frame-driven scenes.
 *  Written from scratch for hyperframes-motion-library. Licensed under Apache-2.0.
 *  Spring: closed-form damped harmonic oscillator. Curves: standard easing formulas. */
var HFFrameMath = (() => {
  // ---- easing -------------------------------------------------------------
  // y of a CSS-style cubic bezier (0,0) (x1,y1) (x2,y2) (1,1) at a given x.
  const bezier = (x1, y1, x2, y2) => {
    const at = (a, b, u) => 3 * a * u * (1 - u) * (1 - u) + 3 * b * u * u * (1 - u) + u * u * u;
    const slope = (a, b, u) => 3 * a * (1 - u) * (1 - u) + 6 * (b - a) * u * (1 - u) + 3 * (1 - b) * u * u;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0, hi = 1, u = x;
      for (let i = 0; i < 60; i++) {
        const err = at(x1, x2, u) - x;
        if (Math.abs(err) < 1e-12) break;
        if (err > 0) hi = u; else lo = u;
        const d = slope(x1, x2, u);
        const next = d > 1e-6 ? u - err / d : NaN;
        u = next > lo && next < hi ? next : (lo + hi) / 2;
      }
      return at(y1, y2, u);
    };
  };
  const bounce = (t) => {
    if (t <= 0 || t >= 1) return t <= 0 ? 0 : 1;
    const k = 7.5625, d = 2.75;
    for (const [end, mid, base] of [[1, 0, 0], [2, 1.5, 0.75], [2.5, 2.25, 0.9375]])
      if (t < end / d) return k * (t - mid / d) ** 2 + base;
    return k * (t - 2.625 / d) ** 2 + 0.984375;
  };
  const Easing = {
    linear: (t) => t,
    step0: (n) => (n > 0 ? 1 : 0),
    step1: (n) => (n >= 1 ? 1 : 0),
    quad: (t) => t * t,
    cubic: (t) => t * t * t,
    poly: (n) => (t) => t ** n,
    sin: (t) => 1 - Math.cos((t * Math.PI) / 2),
    circle: (t) => 1 - Math.sqrt(1 - t * t),
    exp: (t) => 2 ** (10 * (t - 1)),
    elastic: (bounciness = 1) => (t) =>
      1 - Math.cos((t * Math.PI) / 2) ** 3 * Math.cos(t * bounciness * Math.PI),
    back: (s = 1.70158) => (t) => t * t * ((s + 1) * t - s),
    bounce,
    bezier,
    ease: bezier(0.42, 0, 1, 1),
    in: (f) => f,
    out: (f) => (t) => 1 - f(1 - t),
    inOut: (f) => (t) => (t < 0.5 ? f(2 * t) / 2 : 1 - f(2 * (1 - t)) / 2),
  };

  // ---- interpolate --------------------------------------------------------
  // Piecewise linear mapping. Easing applies inside each segment.
  const interpolate = (input, xs, ys, options = {}) => {
    const { easing = Easing.linear, extrapolateLeft = 'extend', extrapolateRight = 'extend' } = options;
    if (xs.length !== ys.length) throw new Error('inputRange and outputRange must have the same length');
    if (xs.length === 1) return ys[0];
    let i = 0;
    while (i < xs.length - 2 && input > xs[i + 1]) i++;
    const x0 = xs[i], x1 = xs[i + 1], y0 = ys[i], y1 = ys[i + 1];
    let x = input;
    const mode = x < x0 ? extrapolateLeft : x > x1 ? extrapolateRight : 'extend';
    if (mode === 'identity') return x;
    if (mode === 'clamp') x = x < x0 ? x0 : x1;
    if (mode === 'wrap') { const w = x1 - x0; x = x0 + ((((x - x0) % w) + w) % w); }
    if (y0 === y1) return y0;
    return y0 + easing((x - x0) / (x1 - x0)) * (y1 - y0);
  };

  // ---- colors -------------------------------------------------------------
  const NAMED = { transparent: [0, 0, 0, 0], black: [0, 0, 0, 1], white: [255, 255, 255, 1] };
  const parseColor = (value) => {
    const s = String(value).trim().toLowerCase();
    if (NAMED[s]) return NAMED[s];
    if (s[0] === '#') {
      const h = s.length < 6 ? [...s.slice(1)].map((c) => c + c).join('') : s.slice(1);
      const n = [0, 2, 4, 6].map((k) => parseInt(h.slice(k, k + 2) || 'ff', 16));
      return [n[0], n[1], n[2], n[3] / 255];
    }
    const m = s.match(/^(rgb|hsl)a?\(([^)]+)\)$/);
    if (!m) {
      // Named colors: let the browser translate them.
      const ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
      if (ctx) { ctx.fillStyle = '#010203'; ctx.fillStyle = s; }
      if (!ctx || ctx.fillStyle === '#010203') throw new Error('Unsupported color: ' + value);
      return parseColor(ctx.fillStyle);
    }
    const p = m[2].split(/[\s,/]+/).filter(Boolean).map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v)));
    const alpha = p[3] === undefined ? 1 : Math.round(p[3] * 255) / 255; // 8-bit channel
    if (m[1] === 'rgb') return [p[0], p[1], p[2], alpha];
    const [h, sat, light] = p;
    const hsl = (n) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (light - sat * Math.min(light, 1 - light) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return [hsl(0), hsl(8), hsl(4), alpha];
  };
  const interpolateColors = (input, xs, colors, options = {}) => {
    const stops = colors.map(parseColor);
    const o = { ...options, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
    const [r, g, b, a] = [0, 1, 2, 3].map((k) => interpolate(input, xs, stops.map((c) => c[k]), o));
    return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Number(a.toFixed(3))})`;
  };

  // ---- spring -------------------------------------------------------------
  // Position at time t (seconds) of a mass released at 0 and pulled towards 1.
  // Damping ratios of 1 and above use the critically damped solution.
  const release = (t, { damping = 10, mass = 1, stiffness = 100 } = {}) => {
    const w0 = Math.sqrt(stiffness / mass);
    const ratio = damping / (2 * Math.sqrt(stiffness * mass));
    if (ratio >= 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    const w1 = w0 * Math.sqrt(1 - ratio * ratio);
    return 1 - Math.exp(-ratio * w0 * t) * (Math.cos(w1 * t) + ((ratio * w0) / w1) * Math.sin(w1 * t));
  };
  // First frame after which the spring stays within `threshold` of its target.
  const restFrame = (fps, config, threshold) => {
    if (threshold >= 1) return 0;
    let last = 0;
    for (let f = 0; f - last <= 20 * Math.max(1, fps / 30) || Math.abs(1 - release(f / fps, config)) >= threshold; f++)
      if (Math.abs(1 - release(f / fps, config)) >= threshold) last = f + 1;
    return last;
  };
  const spring = ({ frame, fps, config = {}, from = 0, to = 1, durationInFrames, durationRestThreshold = 0.005, delay = 0, reverse = false }) => {
    let f = frame;
    const natural = durationInFrames !== undefined || reverse ? restFrame(fps, config, durationRestThreshold) : 0;
    if (reverse) f = (durationInFrames === undefined ? natural : durationInFrames) - f;
    f += reverse ? delay : -delay;
    if (durationInFrames !== undefined) {
      if (f > durationInFrames) return to;
      f *= natural / durationInFrames;
    }
    let p = f <= 0 ? 0 : release(f / fps, config);
    if (config.overshootClamping) p = Math.min(1, p);
    return from + p * (to - from);
  };

  return { Easing, interpolate, interpolateColors, spring };
})();

var HFNative = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // work/shotcraft-generation/native-dom.js
  var native_dom_exports = {};
  __export(native_dom_exports, {
    AbsoluteFill: () => AbsoluteFill,
    CameraMotionBlur: () => CameraMotionBlur,
    Fragment: () => Fragment,
    Freeze: () => Freeze,
    Img: () => Img,
    Sequence: () => Sequence,
    afterLayout: () => afterLayout,
    drawScene: () => drawScene,
    getConfig: () => getConfig,
    getFrame: () => getFrame,
    h: () => h,
    invalidateLayout: () => invalidateLayout,
    metric: () => metric,
    ref: () => ref,
    setFrameContext: () => setFrameContext,
    setMetric: () => setMetric,
    stableId: () => stableId,
    staticFile: () => staticFile
  });
  var frame = 0;
  var config = {};
  var componentPath = "root";
  var idSlot = 0;
  function getFrame() {
    return frame;
  }
  function getConfig() {
    return config;
  }
  function setFrameContext(f, c) {
    frame = f;
    config = c;
  }
  var Fragment = /* @__PURE__ */ Symbol("fragment");
  function h(type, props, ...children) {
    return { type, props: { ...props, children: children.length ? children : props?.children } };
  }
  function stableId() {
    return "hf-" + (config.compositionId || "scene") + "-" + componentPath.replace(/[^a-z0-9_-]/gi, "_") + "-" + idSlot++;
  }
  function AbsoluteFill({ children, style, ...props }) {
    return h("div", { ...props, style: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", ...style } }, children);
  }
  function Img({ children, ...props }) {
    return h("img", props);
  }
  function staticFile(path) {
    return "assets/" + path.replace(/^\/+/, "");
  }
  function Freeze() {
    throw new Error("Freeze must be resolved with its local frame context");
  }
  function Sequence() {
    throw new Error("Sequence must be resolved with its local frame context");
  }
  function resolve(value, path = "root") {
    if (value == null || typeof value === "boolean") return [];
    if (Array.isArray(value)) return value.flatMap((v, i) => resolve(v, path + "-" + (v?.props?.key ?? i)));
    if (typeof value !== "object") return [{ text: String(value) }];
    const { type, props } = value;
    if (type === Fragment) return resolve(props.children, path);
    if (type === Freeze || type === Sequence) {
      const previous = frame;
      if (type === Sequence && (frame < (props.from || 0) || frame >= (props.from || 0) + (props.durationInFrames ?? Infinity))) return [];
      frame = type === Freeze ? props.frame : frame - (props.from || 0);
      try {
        const result = resolve(props.children, path);
        return type === Sequence && props.layout !== "none" ? resolve(h(AbsoluteFill, { style: props.style }, result.map((v) => ({ type: "__resolved", props: { value: v } }))), path) : result;
      } finally {
        frame = previous;
      }
    }
    if (type === "__resolved") return [props.value];
    if (typeof type === "function") {
      const prev = componentPath, slot = idSlot;
      componentPath = path;
      idSlot = 0;
      try {
        return resolve(type(props), path + "-" + (type.name || "fn"));
      } finally {
        componentPath = prev;
        idSlot = slot;
      }
    }
    return [{ tag: type, props, children: resolve(props.children, path) }];
  }
  var unitless = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth".split(" "));
  for (const name of [...unitless]) for (const prefix of ["Webkit", "ms", "Moz", "O"]) unitless.add(prefix + name[0].toUpperCase() + name.slice(1));
  var aliases = { className: "class", htmlFor: "for", tabIndex: "tabindex", xlinkHref: "xlink:href" };
  var svgCase = new Set("viewBox preserveAspectRatio clipPathUnits maskUnits maskContentUnits edgeMode tableValues kernelUnitLength diffuseConstant limitingConeAngle preserveAlpha viewTarget gradientUnits gradientTransform patternUnits patternContentUnits patternTransform markerWidth markerHeight markerUnits refX refY textLength lengthAdjust attributeName baseFrequency numOctaves seed stitchTiles filterUnits primitiveUnits stdDeviation colorInterpolationFilters keySplines keyTimes calcMode repeatCount pathLength startOffset spreadMethod filterRes kernelMatrix kernelUnitLength keyPoints pointsAtX pointsAtY pointsAtZ specularConstant specularExponent surfaceScale targetX targetY xChannelSelector yChannelSelector".split(" "));
  function attributeName(k, svg) {
    if (aliases[k]) return aliases[k];
    if (svg && !svgCase.has(k) && /[A-Z]/.test(k)) return k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
    return k;
  }
  function updateProps(el, next, old, svg) {
    const ns = next.style || {}, os = old.style || {};
    for (const k of Object.keys(os)) if (!(k in ns)) {
      if (k.startsWith("--")) el.style.removeProperty(k);
      else el.style[k] = "";
    }
    for (const [k, v] of Object.entries(ns)) if (v !== os[k]) {
      const val = v == null || typeof v === "boolean" ? "" : typeof v === "number" && v !== 0 && !unitless.has(k) && !k.startsWith("--") ? v + "px" : String(v);
      if (k.startsWith("--")) el.style.setProperty(k, val);
      else el.style[k] = val;
    }
    for (const k of Object.keys(old)) if (!(k in next) && !["style", "children", "key", "ref", "dangerouslySetInnerHTML"].includes(k)) el.removeAttribute(attributeName(k, svg));
    for (const [k, original] of Object.entries(next)) {
      const v = k === "src" && typeof original === "string" ? config.assets?.[original] || original : original;
      if (["style", "children", "key", "ref", "dangerouslySetInnerHTML"].includes(k) || k.startsWith("on")) continue;
      if (old[k] === original) continue;
      const name = attributeName(k, svg);
      if (v == null || v === false) el.removeAttribute(name);
      else el.setAttribute(name, v === true ? "" : String(v));
    }
    if (next.dangerouslySetInnerHTML?.__html !== old.dangerouslySetInnerHTML?.__html) el.innerHTML = next.dangerouslySetInnerHTML?.__html || "";
  }
  function patch(parent, nodes, svg = false) {
    for (let i = 0; i < nodes.length; i++) {
      const v = nodes[i], isText = "text" in v;
      let el = parent.childNodes[i];
      const inSvg = svg || v.tag === "svg";
      if (!el || (isText ? el.nodeType !== 3 : el.nodeType !== 1 || el.localName !== v.tag || inSvg !== (el.namespaceURI === "http://www.w3.org/2000/svg"))) {
        const fresh = isText ? document.createTextNode(v.text) : inSvg ? document.createElementNS("http://www.w3.org/2000/svg", v.tag) : document.createElement(v.tag);
        if (el) parent.replaceChild(fresh, el);
        else parent.appendChild(fresh);
        el = fresh;
      }
      if (isText) {
        if (el.nodeValue !== v.text) el.nodeValue = v.text;
        continue;
      }
      updateProps(el, v.props, el.__hfProps || {}, inSvg);
      el.__hfProps = v.props;
      if (v.props.ref && typeof v.props.ref === "object") v.props.ref.current = el;
      if (!v.props.dangerouslySetInnerHTML) patch(el, v.children, inSvg && v.tag !== "foreignObject");
    }
    while (parent.childNodes.length > nodes.length) parent.lastChild.remove();
  }
  function drawScene(root, component, props = {}) {
    patch(root, resolve(h(component, props)));
    let changed = false;
    for (const [key, fn] of layoutJobs) if (!layoutDone.has(key)) {
      layoutDone.add(key);
      fn();
      changed = true;
    }
    if (changed) patch(root, resolve(h(component, props)));
  }
  var measuredValues = /* @__PURE__ */ new Map();
  var elementRefs = /* @__PURE__ */ new Map();
  var layoutJobs = /* @__PURE__ */ new Map();
  var layoutDone = /* @__PURE__ */ new Set();
  function ref(key) {
    if (!elementRefs.has(key)) elementRefs.set(key, { current: null });
    return elementRefs.get(key);
  }
  function metric(key, fallback) {
    return measuredValues.has(key) ? measuredValues.get(key) : fallback;
  }
  function setMetric(key, value) {
    measuredValues.set(key, value);
  }
  function afterLayout(key, fn) {
    layoutJobs.set(key, fn);
  }
  function invalidateLayout() {
    layoutDone.clear();
    measuredValues.clear();
  }
  function CameraMotionBlur({ children, shutterAngle = 180, samples = 10 }) {
    const currentFrame = frame, shutterFraction = shutterAngle / 360, maxOffset = shutterFraction * samples;
    const factor = maxOffset === 0 ? 1 : Math.min(1, Math.max(0, (currentFrame - maxOffset) / maxOffset + 1));
    const actualSamples = Math.max(1, Math.round(Math.min(factor * samples, samples)));
    return h(AbsoluteFill, { style: { isolation: "isolate" } }, Array.from({ length: actualSamples }, (_, i) => h(AbsoluteFill, { key: "frame-" + i, style: { mixBlendMode: "plus-lighter", filter: `opacity(${1 / actualSamples})` } }, h(Freeze, { frame: currentFrame - shutterFraction * ((i + 1) / actualSamples) + 1 }, children))));
  }
  return __toCommonJS(native_dom_exports);
})();

let HFScene;
(() => {
  // work/shotcraft-generation/translated/demos/_fixtures/Motion.js
  var __hf = HFNative;
  var { Fragment, AbsoluteFill, Img, staticFile, Freeze, Sequence, CameraMotionBlur } = __hf;
  var { interpolate, interpolateColors, spring, Easing } = HFFrameMath;
  var useCurrentFrame = __hf.getFrame;
  var useVideoConfig = __hf.getConfig;
  var DesignStage = ({ w = 480, h = 270, bg, raster = "scale", children }) => {
    const { width } = useVideoConfig();
    const scale = width / w;
    return __hf.h(
      AbsoluteFill,
      { style: { background: bg ?? "#000", overflow: "hidden" } },
      __hf.h("div", { style: {
        position: "absolute",
        left: 0,
        top: 0,
        width: w,
        height: h,
        overflow: "hidden",
        ...raster === "zoom" ? { zoom: scale } : { transform: `scale(${scale})`, transformOrigin: "top left" }
      } }, children)
    );
  };

  // work/shotcraft-generation/translated/demos/data/ring-diagram-annotation-reveal/RingDiagramAnnotationReveal.js
  var __hf2 = HFNative;
  var { Fragment: Fragment2, AbsoluteFill: AbsoluteFill2, Img: Img2, staticFile: staticFile2, Freeze: Freeze2, Sequence: Sequence2, CameraMotionBlur: CameraMotionBlur2 } = __hf2;
  var { interpolate: interpolate2, interpolateColors: interpolateColors2, spring: spring2, Easing: Easing2 } = HFFrameMath;
  var useCurrentFrame2 = __hf2.getFrame;
  var CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  var p = (frame, start, end) => interpolate2(frame, [start, Math.max(start + 1, end)], [0, 1], {
    ...CLAMP,
    easing: Easing2.bezier(0.16, 1, 0.3, 1)
  });
  var TitleBlock = ({ frame, start, shade, index }) => {
    const k = p(frame, start, start + 8);
    const echo = interpolate2(frame, [start - 1, start, start + 2, start + 8], [0, 0.32, 0.32, 0], CLAMP);
    return __hf2.h(
      "div",
      { style: { position: "relative", width: 26, height: 34 } },
      __hf2.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: "#a7a7a4",
        opacity: echo,
        transform: `translateY(${interpolate2(k, [0, 1], [8, -4])}px)`
      } }),
      __hf2.h("div", { style: {
        position: "absolute",
        inset: 0,
        background: shade,
        opacity: k,
        clipPath: `inset(${interpolate2(k, [0, 1], [100, 0])}% 0 0 0)`,
        transform: `translateY(${interpolate2(k, [0, 1], [9, 0])}px)`,
        display: "grid",
        placeItems: "center",
        color: index < 2 ? "#ffffff" : "#111111",
        fontFamily: "Arial, sans-serif",
        fontSize: 8,
        fontWeight: 800
      } }, index + 1)
    );
  };
  var RingDiagramAnnotationReveal = () => {
    const frame = useCurrentFrame2();
    const aperture = p(frame, 11, 50);
    const ringIn = p(frame, 18, 60);
    const coilsIn = p(frame, 30, 50);
    const arrowsIn = p(frame, 35, 50);
    const layout = p(frame, 90, 134);
    const label = p(frame, 114, 160);
    const definition = p(frame, 137, 143);
    const centerX = interpolate2(layout, [0, 1], [240, 154]);
    const scale = interpolate2(layout, [0, 1], [1, 0.84]);
    const rotate = interpolate2(frame, [29, 187], [0, 44.2], CLAMP);
    const apertureRadius = interpolate2(aperture, [0, 1], [540, 61]);
    const arrows = Array.from({ length: 12 }, (_, i) => {
      const a = (-90 + i * 30) * Math.PI / 180;
      const outer = 97;
      const inner = 72;
      return {
        x1: 240 + Math.cos(a) * outer,
        y1: 123 + Math.sin(a) * outer,
        x2: 240 + Math.cos(a) * inner,
        y2: 123 + Math.sin(a) * inner
      };
    });
    return __hf2.h(
      DesignStage,
      { bg: "#f7f7f5", raster: "zoom" },
      __hf2.h(
        "div",
        { style: { position: "absolute", inset: 0, overflow: "hidden", fontFamily: "Arial, sans-serif" } },
        __hf2.h("div", { style: {
          position: "absolute",
          inset: 0,
          background: "#c7c7c4",
          clipPath: `circle(${apertureRadius * scale}px at ${centerX}px 123px)`
        } }),
        __hf2.h(
          "div",
          { style: {
            position: "absolute",
            left: centerX,
            top: 123,
            width: 220,
            height: 220,
            transform: `translate(-50%,-50%) scale(${scale})`,
            transformOrigin: "50% 50%"
          } },
          __hf2.h("div", { style: {
            position: "absolute",
            left: 36,
            top: 36,
            width: 148,
            height: 148,
            borderRadius: "50%",
            border: "1px solid #8a8a87",
            opacity: ringIn,
            transform: `scale(${interpolate2(ringIn, [0, 1], [3.8, 1])})`
          } }),
          __hf2.h("div", { style: {
            position: "absolute",
            left: 8,
            top: 8,
            width: 204,
            height: 204,
            borderRadius: "50%",
            border: "7px dashed #999995",
            boxSizing: "border-box",
            opacity: coilsIn,
            transform: `rotate(${rotate}deg) scale(${interpolate2(coilsIn, [0, 1], [1.08, 1])})`
          } }),
          __hf2.h(
            "svg",
            { viewBox: "0 0 480 270", style: { position: "absolute", left: -130, top: -12, width: 480, height: 270 } },
            __hf2.h(
              "defs",
              null,
              __hf2.h(
                "marker",
                { id: "ring-arrow-head", markerWidth: "5", markerHeight: "5", refX: "4.5", refY: "2.5", orient: "auto" },
                __hf2.h("path", { d: "M0,0 L5,2.5 L0,5 Z", fill: "#303032" })
              )
            ),
            __hf2.h("g", { stroke: "#454548", strokeWidth: "0.75", markerEnd: "url(#ring-arrow-head)", opacity: arrowsIn }, arrows.map(({ x1, y1, x2, y2 }) => __hf2.h("line", { key: `${x1}-${y1}`, x1, y1, x2: interpolate2(arrowsIn, [0, 1], [x1, x2]), y2: interpolate2(arrowsIn, [0, 1], [y1, y2]) })))
          ),
          __hf2.h("div", { style: {
            position: "absolute",
            left: 57,
            top: 57,
            width: 106,
            height: 106,
            borderRadius: "50%",
            background: "#c7c7c4",
            display: "grid",
            placeItems: "start center",
            paddingTop: 28,
            boxSizing: "border-box",
            color: "#4b4b4e",
            fontSize: 8,
            fontWeight: 800,
            letterSpacing: 0.5
          } }, "CONTENT"),
          __hf2.h("div", { style: {
            position: "absolute",
            left: 79,
            top: 79,
            width: 62,
            height: 62,
            borderRadius: "50%",
            background: "#5b5b5e",
            display: "grid",
            placeItems: "center",
            color: "#fff",
            fontSize: 8,
            fontWeight: 800
          } }, "SUBJECT")
        ),
        __hf2.h("div", { style: { position: "absolute", left: 321, top: 93, display: "flex", gap: 1.5 } }, ["#59595c", "#69696c", "#858588", "#a7a7aa"].map((shade, i) => __hf2.h(TitleBlock, { key: shade, frame, start: 112 + i * 3, shade, index: i }))),
        __hf2.h("div", { style: {
          position: "absolute",
          left: 310,
          top: 132,
          width: 122,
          height: 16,
          background: "#929295",
          transformOrigin: "left center",
          transform: `scaleX(${label})`,
          opacity: label,
          display: "grid",
          placeItems: "center",
          color: "#202022",
          fontSize: 8,
          fontWeight: 800,
          letterSpacing: 0.8
        } }, "EXPLANATION"),
        __hf2.h("div", { style: {
          position: "absolute",
          left: 325,
          top: 154,
          width: 92,
          height: 15,
          background: "#d0d0cd",
          opacity: definition,
          transform: `translateY(${interpolate2(definition, [0, 1], [5, 0])}px)`,
          display: "grid",
          placeItems: "center",
          color: "#626265",
          fontSize: 8,
          fontWeight: 700
        } }, "SUPPORTING DETAIL")
      )
    );
  };

  // work/shotcraft-generation/entry.js
  HFScene = RingDiagramAnnotationReveal;
})();

const HFMediaMap={};
return {native:HFNative,component:HFScene,assets:HFMediaMap};
};
