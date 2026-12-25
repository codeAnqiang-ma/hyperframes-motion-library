// Each call creates isolated frame state, layout caches and a scene function.
window.HFCardFactories=window.HFCardFactories||{};
window.HFCardFactories["OrbitRingTitleOpen"]=function(){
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

  // generation-source/native-dom.js
  var native_dom_exports = {};
  __export(native_dom_exports, {
    AbsoluteFill: () => AbsoluteFill,
    CameraMotionBlur: () => CameraMotionBlur,
    Children: () => Children,
    Fragment: () => Fragment,
    Freeze: () => Freeze,
    Img: () => Img,
    React: () => React,
    Sequence: () => Sequence,
    afterLayout: () => afterLayout,
    cancelRender: () => cancelRender,
    cloneElement: () => cloneElement,
    continueRender: () => continueRender,
    createContext: () => createContext,
    delayRender: () => delayRender,
    drawScene: () => drawScene,
    forwardRef: () => forwardRef,
    getConfig: () => getConfig,
    getFrame: () => getFrame,
    getRemotionEnvironment: () => getRemotionEnvironment,
    h: () => h,
    invalidateLayout: () => invalidateLayout,
    isValidElement: () => isValidElement,
    memo: () => memo,
    metric: () => metric,
    ref: () => ref,
    setFrameContext: () => setFrameContext,
    setMetric: () => setMetric,
    stableId: () => stableId,
    staticFile: () => staticFile,
    useCallback: () => useCallback,
    useContext: () => useContext,
    useEffect: () => useEffect,
    useId: () => useId,
    useImperativeHandle: () => useImperativeHandle,
    useInsertionEffect: () => useInsertionEffect,
    useLayoutEffect: () => useLayoutEffect,
    useMemo: () => useMemo,
    useReducer: () => useReducer,
    useRef: () => useRef,
    useState: () => useState
  });
  var frame = 0;
  var config = {};
  var componentPath = "root";
  var idSlot = 0;
  var hookSlot = 0;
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
    return { type, props: { ...props, children: children.length ? children.length === 1 ? children[0] : children : props?.children } };
  }
  function stableId() {
    return "hf-" + String(config.compositionId || "scene").replace(/[^a-z0-9_-]/gi, "_") + "-" + componentPath.replace(/[^a-z0-9_-]/gi, "_") + "-" + idSlot++;
  }
  function AbsoluteFill({ children, style, ...props }) {
    return h("div", { ...props, style: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", ...style } }, children);
  }
  function Img({ children, onLoad, onError, pauseWhenLoading, maxRetries, delayRenderTimeoutInMilliseconds, delayRenderRetries, ...props }) {
    return h("img", props);
  }
  function staticFile(path) {
    return "assets/" + String(path).replace(/^\/+/, "");
  }
  function Freeze() {
    throw new Error("Freeze must be resolved with its local frame context");
  }
  function Sequence() {
    throw new Error("Sequence must be resolved with its local frame context");
  }
  function delayRender() {
    return 0;
  }
  function continueRender() {
  }
  function cancelRender(e) {
    throw e instanceof Error ? e : new Error(String(e));
  }
  function getRemotionEnvironment() {
    return { isRendering: true, isStudio: false, isPlayer: false, isReadOnlyStudio: false, isClientSideRendering: false };
  }
  var hookStore = /* @__PURE__ */ new Map();
  var effectQueue = [];
  var dirty = false;
  function slotKey() {
    return componentPath + "#" + hookSlot++;
  }
  var depsChanged = (a, b) => !a || !b || a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]));
  function useState(init) {
    const key = slotKey();
    if (!hookStore.has(key)) hookStore.set(key, { value: typeof init === "function" ? init() : init });
    const cell = hookStore.get(key);
    if (!cell.set) cell.set = (v) => {
      const next = typeof v === "function" ? v(cell.value) : v;
      if (!Object.is(next, cell.value)) {
        cell.value = next;
        dirty = true;
      }
    };
    return [cell.value, cell.set];
  }
  function useReducer(reducer, initArg, init) {
    const [s, set] = useState(() => init ? init(initArg) : initArg);
    return [s, (a) => set((prev) => reducer(prev, a))];
  }
  function useRef(init = null) {
    const key = slotKey();
    if (!hookStore.has(key)) hookStore.set(key, { current: init });
    return hookStore.get(key);
  }
  function useMemo(fn, deps) {
    const key = slotKey(), cell = hookStore.get(key);
    if (cell && deps && !depsChanged(cell.deps, deps)) return cell.value;
    const value = fn();
    hookStore.set(key, { value, deps });
    return value;
  }
  function useCallback(fn, deps) {
    return useMemo(() => fn, deps);
  }
  function queueEffect(fn, deps) {
    const key = slotKey(), cell = hookStore.get(key);
    if (cell && deps && !depsChanged(cell.deps, deps)) return;
    hookStore.set(key, { deps });
    effectQueue.push(fn);
  }
  var useLayoutEffect = queueEffect;
  var useEffect = queueEffect;
  var useInsertionEffect = queueEffect;
  function useId() {
    return ":" + stableId() + ":";
  }
  function useContext(ctx) {
    return ctx && "_value" in ctx ? ctx._value : ctx?._default;
  }
  function createContext(d) {
    const ctx = { _default: d, _value: d };
    ctx.Provider = function Provider({ value, children }) {
      return { type: "__provider", props: { ctx, value, children } };
    };
    return ctx;
  }
  function useImperativeHandle() {
  }
  function memo(c) {
    return c;
  }
  function forwardRef(render2) {
    const C = (props) => render2(props, props.ref);
    return C;
  }
  var Children = {
    toArray: (c) => (Array.isArray(c) ? c.flat(Infinity) : c == null ? [] : [c]).filter((x) => x != null && typeof x !== "boolean"),
    map: (c, fn) => Children.toArray(c).map(fn),
    forEach: (c, fn) => Children.toArray(c).forEach(fn),
    count: (c) => Children.toArray(c).length,
    only: (c) => Children.toArray(c)[0]
  };
  function isValidElement(v) {
    return !!v && typeof v === "object" && "type" in v && "props" in v;
  }
  function cloneElement(el, props, ...children) {
    return { type: el.type, props: { ...el.props, ...props, ...children.length ? { children: children.length === 1 ? children[0] : children } : {} } };
  }
  function resolve(value, path = "root") {
    if (value == null || typeof value === "boolean") return [];
    if (Array.isArray(value)) return value.flatMap((v, i) => resolve(v, path + "-" + (v?.props?.key ?? i)));
    if (typeof value !== "object") return [{ text: String(value) }];
    const { type, props } = value;
    if (type === Fragment) return resolve(props.children, path);
    if (type === "__provider") {
      const ctx = props.ctx, prev = ctx._value;
      ctx._value = props.value;
      try {
        return resolve(props.children, path);
      } finally {
        ctx._value = prev;
      }
    }
    if (type === Freeze || type === Sequence) {
      const previous = frame;
      if (type === Sequence && (frame < (props.from || 0) || frame >= (props.from || 0) + (props.durationInFrames ?? Infinity))) return [];
      frame = type === Freeze ? props.active === false ? frame : props.frame : frame - (props.from || 0);
      try {
        const result = resolve(props.children, path);
        return type === Sequence && props.layout !== "none" ? resolve(h(AbsoluteFill, { style: props.style }, result.map((v) => ({ type: "__resolved", props: { value: v } }))), path) : result;
      } finally {
        frame = previous;
      }
    }
    if (type === "__resolved") return [props.value];
    if (typeof type === "function") {
      const prev = componentPath, slot = idSlot, hs = hookSlot;
      componentPath = path;
      idSlot = 0;
      hookSlot = 0;
      let out;
      try {
        out = type(props);
      } finally {
        componentPath = prev;
        idSlot = slot;
        hookSlot = hs;
      }
      return resolve(out, path + "-" + (type.name || "fn"));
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
  function mapUrls(s) {
    const m = config.assets;
    if (!m || typeof s !== "string" || s.indexOf("assets/") < 0) return s;
    return s.replace(/url\((['"]?)(assets\/[^'")]+)\1\)/g, (all, q, p) => m[p] ? 'url("' + m[p] + '")' : all);
  }
  var SKIP = ["style", "children", "key", "ref", "dangerouslySetInnerHTML"];
  var sameKeys = (a, b) => {
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k, i) => k === kb[i]);
  };
  function styleValue(k, v) {
    return v == null || typeof v === "boolean" ? "" : typeof v === "number" && v !== 0 && !unitless.has(k) && !k.startsWith("--") ? v + "px" : mapUrls(String(v));
  }
  function updateProps(el, next, old, svg) {
    const ns = next.style || {}, os = old.style || {};
    const attrs = Object.keys(next).filter((k) => !SKIP.includes(k) && !k.startsWith("on"));
    const changed = !el.__hfInit || !sameKeys(ns, os) || Object.keys(ns).some((k) => ns[k] !== os[k]) || !sameKeys(Object.fromEntries(attrs.map((k) => [k, 1])), Object.fromEntries(Object.keys(old).filter((k) => !SKIP.includes(k) && !k.startsWith("on")).map((k) => [k, 1]))) || attrs.some((k) => old[k] !== next[k]);
    if (changed) {
      el.__hfInit = true;
      for (const a of [...el.attributes]) el.removeAttribute(a.name);
      for (const [k, v] of Object.entries(ns)) {
        const val = styleValue(k, v);
        if (k.startsWith("--")) el.style.setProperty(k, val);
        else el.style[k] = val;
      }
      for (const k of attrs) {
        const original = next[k];
        const v = (k === "src" || k === "href" || k === "xlinkHref") && typeof original === "string" ? config.assets?.[original] || original : original;
        if (v == null || v === false) continue;
        el.setAttribute(attributeName(k, svg), v === true ? "" : String(v));
      }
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
      const r = v.props.ref;
      if (r && typeof r === "object") r.current = el;
      else if (typeof r === "function") r(el);
      if (!v.props.dangerouslySetInnerHTML) patch(el, v.children, inSvg && v.tag !== "foreignObject");
    }
    while (parent.childNodes.length > nodes.length) parent.lastChild.remove();
  }
  function render(root, component, props) {
    effectQueue.length = 0;
    patch(root, resolve(h(component, props)));
  }
  function drawScene(root, component, props = {}) {
    dirty = false;
    render(root, component, props);
    for (let round = 0; round < 8; round++) {
      for (const [key, fn] of layoutJobs) if (!layoutDone.has(key)) {
        layoutDone.add(key);
        fn();
        dirty = true;
      }
      const jobs = effectQueue.splice(0);
      for (const fn of jobs) {
        const cleanup = fn();
        void cleanup;
      }
      if (!dirty) break;
      dirty = false;
      render(root, component, props);
    }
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
    hookStore.clear();
  }
  function CameraMotionBlur({ children, shutterAngle = 180, samples = 10 }) {
    const currentFrame = frame, shutterFraction = shutterAngle / 360, maxOffset = shutterFraction * samples;
    const factor = maxOffset === 0 ? 1 : Math.min(1, Math.max(0, (currentFrame - maxOffset) / maxOffset + 1));
    const actualSamples = Math.max(1, Math.round(Math.min(factor * samples, samples)));
    return h(AbsoluteFill, { style: { isolation: "isolate" } }, Array.from({ length: actualSamples }, (_, i) => h(AbsoluteFill, { key: "frame-" + i, style: { mixBlendMode: "plus-lighter", filter: `opacity(${1 / actualSamples})` } }, h(Freeze, { frame: currentFrame - shutterFraction * ((i + 1) / actualSamples) + 1 }, children))));
  }
  var React = { Fragment, createElement: h, useState, useReducer, useRef, useMemo, useCallback, useEffect, useLayoutEffect, useInsertionEffect, useId, useContext, createContext, useImperativeHandle, memo, forwardRef, Children, isValidElement, cloneElement };
  return __toCommonJS(native_dom_exports);
})();

let HFScene;
(() => {
  var __hf = HFNative;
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

  var __hf2 = HFNative;
  var React2 = __hf2.React;
  var spring = HFFrameMath.spring;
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
  var springAt = (frame, start, opts = {}) => spring({ frame: frame - start, fps: 30, config: { damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 170, mass: opts.mass ?? 1 } });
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

  var __hf3 = HFNative;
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

  var __hf4 = HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var Easing = HFFrameMath.Easing;
  var Freeze = __hf4.Freeze;
  var interpolate = HFFrameMath.interpolate;
  var useCurrentFrame3 = __hf4.getFrame;
  var useVideoConfig = __hf4.getConfig;
  var ORBIT_RING_TITLE_OPEN_DURATION = 150;
  var L = LOOKS.lime;
  var LIME = L.accent;
  var RX = 720;
  var RY = 380;
  var CW = 400;
  var CH = 225;
  var N = 8;
  var ROT_SPEED = 0.3;
  var RING_IN = 24;
  var RING_SCALE_FROM = 0.62;
  var PLAY_START = 24;
  var DEPTH_SCALE = 0.12;
  var LINE1 = "让镜头卡替你想好";
  var LINE2 = "每一个动效";
  var S1 = 64;
  var S2 = 156;
  var MARKER_AT = 50;
  var KICKER = "SHOT RECIPE CARDS";
  var HANDOFF_EXIT = false;
  var EXIT_AT = 118;
  var SANS = `${FONT.sans.replace("Arial, sans-serif", "")}"PingFang SC", "Hiragino Sans GB", sans-serif`;
  var MONO = FONT.mono;
  var INK = L.ink;
  var DIM = "#8d937f";
  var F = (frame, a, b, ease = Easing.out(Easing.cubic)) => interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  var Pad = ({ children, bg = L.surface }) => __hf4.h("div", { style: { position: "absolute", inset: 0, background: bg, padding: 60, fontFamily: SANS, boxSizing: "border-box" } }, children);
  var T = ({ size, color = INK, weight = 500, mono, style, children }) => __hf4.h("div", { style: {
    fontSize: size,
    color,
    fontWeight: weight,
    fontFamily: mono ? MONO : SANS,
    letterSpacing: mono ? 0 : size >= 40 ? "-0.035em" : "-0.01em",
    lineHeight: 1.2,
    whiteSpace: "nowrap",
    ...style
  } }, children);
  var Caps = ({ children, color = DIM }) => __hf4.h("div", { style: { fontSize: 24, fontWeight: 650, letterSpacing: "0.16em", color } }, children);
  var TileSweep = () => {
    const f = useCurrentFrame3();
    const s = F(f, 14, 32, EASE.snappy);
    return __hf4.h(
      Pad,
      null,
      __hf4.h(Caps, null, "RELEASE NOTES · 4.2"),
      __hf4.h(
        "div",
        { style: { position: "relative", display: "inline-block", marginTop: 40 } },
        __hf4.h("div", { style: { position: "absolute", left: -12, right: -12, top: 4, bottom: 0, background: LIME, borderRadius: 4, transformOrigin: "left center", transform: `scaleX(${s})` } }),
        __hf4.h(T, { size: 58, weight: 700, color: s > 0.6 ? L.onAccent : INK, style: { position: "relative" } }, "Motion, considered.")
      ),
      __hf4.h(T, { size: 30, color: DIM, weight: 450, style: { marginTop: 34 } }, "Every card ships with timing, easing"),
      __hf4.h(T, { size: 30, color: DIM, weight: 450, style: { marginTop: 8 } }, "and a validated reference build.")
    );
  };
  var SPARK = "M8 118 L118 92 L228 104 L338 56 L448 68 L558 20 L632 34";
  var TileMetric = () => {
    const f = useCurrentFrame3();
    const draw = F(f, 10, 46, EASE.smooth);
    const val = 128 + Math.round(F(f, 8, 40, Easing.out(Easing.quad)) * 84);
    const chip = F(f, 34, 46);
    return __hf4.h(
      Pad,
      null,
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 18 } },
        __hf4.h(Caps, null, "RENDERS / DAY"),
        __hf4.h("div", { style: { fontSize: 24, fontWeight: 650, color: L.onAccent, background: LIME, padding: "4px 12px", borderRadius: 999, opacity: chip, transform: `translateY(${(1 - chip) * 8}px)` } }, "+18.4%")
      ),
      __hf4.h("div", { style: { fontSize: 140, fontWeight: 700, color: INK, letterSpacing: "-0.045em", fontVariantNumeric: "tabular-nums", lineHeight: 1.1, fontFamily: SANS } }, val),
      __hf4.h(
        "svg",
        { width: 640, height: 140, viewBox: "0 0 640 140", style: { marginTop: 8, overflow: "visible" } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "linearGradient",
            { id: "orto-area", x1: "0", y1: "0", x2: "0", y2: "1" },
            __hf4.h("stop", { offset: "0", stopColor: LIME, stopOpacity: 0.28 }),
            __hf4.h("stop", { offset: "1", stopColor: LIME, stopOpacity: 0 })
          )
        ),
        __hf4.h("path", { d: `${SPARK} L632 140 L8 140 Z`, fill: "url(#orto-area)", opacity: draw }),
        __hf4.h("path", { d: SPARK, fill: "none", stroke: "rgba(220,255,170,0.12)", strokeWidth: 8, strokeLinecap: "round", strokeLinejoin: "round" }),
        __hf4.h("path", { d: SPARK, fill: "none", stroke: LIME, strokeWidth: 8, strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw })
      )
    );
  };
  var STEPS = ["Draft the storyboard", "Pick shot cards", "Tune easing curves", "Render & review"];
  var TileSteps = () => {
    const f = useCurrentFrame3();
    return __hf4.h(
      Pad,
      { bg: L.surface2 },
      __hf4.h("div", { style: { display: "flex", flexDirection: "column", gap: 32 } }, STEPS.map((label, i) => {
        const on = F(f, 8 + i * 9, 22 + i * 9);
        const tick = F(f, 12 + i * 9, 22 + i * 9, EASE.overshoot);
        return __hf4.h(
          "div",
          { key: i, style: { display: "flex", alignItems: "center", gap: 26 } },
          __hf4.h(
            "div",
            { style: {
              width: 46,
              height: 46,
              borderRadius: 23,
              flex: "none",
              boxSizing: "border-box",
              background: on > 0.6 ? LIME : "transparent",
              border: on > 0.6 ? "none" : "3px solid rgba(220,255,170,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            } },
            __hf4.h(
              "svg",
              { width: 26, height: 26, viewBox: "0 0 24 24", style: { transform: `scale(${tick})` } },
              __hf4.h("path", { d: "M5 12.5 L10 17 L19 7.5", fill: "none", stroke: L.onAccent, strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" })
            )
          ),
          __hf4.h(T, { size: 38, weight: on > 0.6 ? 600 : 500, color: on > 0.6 ? INK : "#5f6556" }, label)
        );
      }))
    );
  };
  var ROUTE = "M40 380 C 200 380 190 210 340 200 C 500 190 500 90 700 70";
  var TileRoute = () => {
    const f = useCurrentFrame3();
    const draw = F(f, 6, 42, EASE.smooth);
    const pin = springAt(f, 36, { damping: 12 });
    const tag = F(f, 42, 54);
    return __hf4.h(
      Pad,
      { bg: L.surface2 },
      __hf4.h("div", { style: { position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(220,255,170,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(220,255,170,0.06) 2px, transparent 2px)", backgroundSize: "80px 80px" } }),
      __hf4.h(
        "svg",
        { width: 848, height: 428, viewBox: "0 0 848 428", style: { position: "relative", overflow: "visible" } },
        __hf4.h("path", { d: ROUTE, fill: "none", stroke: "rgba(220,255,170,0.14)", strokeWidth: 10, strokeLinecap: "round" }),
        __hf4.h("path", { d: ROUTE, fill: "none", stroke: LIME, strokeWidth: 10, strokeLinecap: "round", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw }),
        __hf4.h("circle", { cx: 40, cy: 380, r: 14, fill: L.surface2, stroke: LIME, strokeWidth: 6 }),
        __hf4.h(
          "g",
          { transform: `translate(700 70) scale(${pin})` },
          __hf4.h("circle", { r: 36, fill: alpha(LIME, 0.2) }),
          __hf4.h("circle", { r: 24, fill: LIME }),
          __hf4.h("circle", { r: 9, fill: L.onAccent })
        )
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 470, top: 64, padding: "10px 18px", borderRadius: 12, background: "#262a20", boxShadow: "0 0 0 2px rgba(220,255,170,0.1), 0 10px 24px rgba(0,0,0,0.4)", opacity: tag, transform: `translateY(${(1 - tag) * 10}px)` } },
        __hf4.h(T, { size: 28, weight: 600 }, "ETA 12 min")
      )
    );
  };
  var TERM = [
    { t: "$ npx brand render Open", c: "#e8ecdf" },
    { t: "✓ Bundled in 2.1s", c: LIME },
    { t: "  Rendering frames 0–149", c: "#8d937f" },
    { t: "✓ Done → out/open.mp4", c: LIME }
  ];
  var TileTerminal = () => {
    const f = useCurrentFrame3();
    return __hf4.h(
      Pad,
      { bg: "#0b0c09" },
      __hf4.h("div", { style: { display: "flex", gap: 14, marginBottom: 34 } }, [0.5, 0.3, 0.2].map((o, i) => __hf4.h("div", { key: i, style: { width: 20, height: 20, borderRadius: 10, background: `rgba(220,255,170,${o})` } }))),
      __hf4.h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 18 } },
        __hf4.h(T, { size: 30, mono: true, color: LIME }, "~/brand"),
        TERM.map((row, i) => {
          const p = F(f, 8 + i * 11, 20 + i * 11, Easing.linear);
          const n = Math.round(row.t.length * p);
          return __hf4.h(T, { key: i, size: 30, mono: true, color: row.c, style: { height: 37 } }, row.t.slice(0, n));
        })
      )
    );
  };
  var SKETCH = ["M80 380 L768 380", "M140 380 L200 90 L648 90 L708 380", "M280 90 L280 380", "M500 90 L500 380"];
  var TileSketch = () => {
    const f = useCurrentFrame3();
    return __hf4.h(
      Pad,
      null,
      __hf4.h("div", { style: { position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle, rgba(220,255,170,0.14) 2px, transparent 2.5px)", backgroundSize: "40px 40px" } }),
      __hf4.h(
        "svg",
        { width: 848, height: 428, viewBox: "0 0 848 428", style: { position: "relative" } },
        SKETCH.map((d, i) => __hf4.h("path", { key: `g${i}`, d, fill: "none", stroke: "rgba(220,255,170,0.12)", strokeWidth: 7, strokeLinecap: "round" })),
        SKETCH.map((d, i) => {
          const p = F(f, 6 + i * 10, 24 + i * 10, EASE.smooth);
          return __hf4.h("path", { key: i, d, fill: "none", stroke: i === 1 ? LIME : INK, strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
        })
      )
    );
  };
  var TileShrink = () => {
    const f = useCurrentFrame3();
    const p = F(f, 16, 44, EASE.smooth);
    const cont = F(f, 28, 50);
    return __hf4.h(
      Pad,
      { bg: L.surface2 },
      __hf4.h("div", { style: {
        position: "absolute",
        left: 60,
        top: 60,
        width: 840 - 690 * p,
        height: 420 - 342 * p,
        borderRadius: 16 + 30 * p,
        background: "#262a20",
        boxShadow: "0 0 0 2px rgba(220,255,170,0.08), 0 12px 28px rgba(0,0,0,0.35)",
        overflow: "hidden",
        display: "flex",
        alignItems: p > 0.6 ? "center" : "flex-start",
        justifyContent: p > 0.6 ? "center" : "flex-start",
        padding: p > 0.6 ? 0 : 40,
        boxSizing: "border-box"
      } }, p <= 0.6 ? __hf4.h(
        "div",
        { style: { opacity: 1 - p / 0.6 } },
        __hf4.h(Caps, null, "WEEKLY SUMMARY"),
        __hf4.h(T, { size: 46, weight: 700, style: { marginTop: 18 } }, "12 shots approved"),
        __hf4.h(T, { size: 28, color: DIM, weight: 450, style: { marginTop: 10 } }, "3 pending review · 1 re-render")
      ) : __hf4.h(T, { size: 30, weight: 600, color: LIME, style: { opacity: (p - 0.6) / 0.4 } }, "Summary")),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 260, top: 150, opacity: cont, transform: `translateX(${(1 - cont) * 24}px)` } },
        __hf4.h(T, { size: 48, weight: 700 }, "Q3 launch plan"),
        __hf4.h(T, { size: 28, color: DIM, weight: 450, style: { marginTop: 14 } }, "Owner · Studio team"),
        __hf4.h(T, { size: 28, color: DIM, weight: 450, style: { marginTop: 6 } }, "Due Oct 18")
      )
    );
  };
  var TileImpact = () => {
    const f = useCurrentFrame3();
    const p = springAt(f, 8, { damping: 13, mass: 0.7 });
    return __hf4.h(
      Pad,
      { bg: "#0f110c" },
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 } },
        __hf4.h("div", { style: { fontSize: 30, fontWeight: 650, color: LIME, letterSpacing: "0.4em", fontFamily: SANS } }, "2026 · Q3"),
        __hf4.h("div", { style: { fontSize: 150, fontWeight: 850, letterSpacing: "-0.05em", color: INK, fontFamily: SANS, transform: `scale(${0.72 + p * 0.28})`, opacity: Math.min(1, p) } }, "GO LIVE")
      )
    );
  };
  var TILES = [TileSweep, TileShrink, TileMetric, TileRoute, TileSteps, TileTerminal, TileSketch, TileImpact];
  var charStyle = (frame, at, size, dur) => {
    const pMain = ramp(frame, at, dur, EASE.out);
    const pTravel = ramp(frame, at, dur / 3, EASE.out);
    return {
      display: "inline-block",
      whiteSpace: "pre",
      transformOrigin: "50% 55%",
      opacity: pMain,
      filter: pMain < 1 ? `blur(${((1 - pMain) * (size / 6)).toFixed(2)}px)` : void 0,
      transform: `translateY(${((1 - pTravel) * size * 0.22).toFixed(2)}px)`
    };
  };
  var OrbitRingTitleOpen = () => {
    const frame = useCurrentFrame3();
    const { fps } = useVideoConfig();
    const t = frame / fps;
    const ringIn = ramp(frame, 0, RING_IN, EASE.snappy);
    const ringScale = RING_SCALE_FROM + (1 - RING_SCALE_FROM) * ringIn;
    const rot = t * ROT_SPEED;
    const track = ramp(frame, 0, 30, EASE.out);
    const push = 1 + 0.025 * ramp(frame, 40, 110, EASE.smooth);
    const marker = Math.min(1.03, springAt(frame, MARKER_AT, { damping: 20, stiffness: 190 }));
    const kickerIn = ramp(frame, 60, 16, EASE.out);
    const exitQ = HANDOFF_EXIT ? ramp(frame, EXIT_AT, 10, EASE.exit) : 0;
    const titleExit = { opacity: 1 - exitQ, filter: exitQ > 0.01 ? `blur(${(exitQ * 6.5).toFixed(2)}px)` : void 0 };
    const l1 = Array.from(LINE1);
    const l2 = Array.from(LINE2);
    const line2 = (color) => l2.map((ch, j) => __hf4.h("span", { key: j, style: { ...charStyle(frame, 18 + j * 2, S2, 32), color } }, ch));
    const edge = Math.min(1, Math.max(0, (Math.min(1, marker) * 5.33 - 0.14) / 5.05));
    const clipR = ((1 - edge) * 100).toFixed(2);
    const clipL = (edge * 100).toFixed(2);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: L.bg[1], fontFamily: SANS } },
      __hf4.h(
        Stage,
        { look: L, keyLight: { x: 0.5, y: 0 }, fill: null, intensity: 0.5, vignette: 0.62 },
        __hf4.h("div", { style: { position: "absolute", left: 360, top: 300, width: 1200, height: 480, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha("#050604", 0.75)} 0%, ${alpha("#050604", 0)} 70%)` } })
      ),
      __hf4.h(
        AbsoluteFill,
        { style: { transform: `scale(${push})` } },
        __hf4.h(
          "svg",
          { width: 1920, height: 1080, style: { position: "absolute", inset: 0 } },
          __hf4.h("ellipse", { cx: 960, cy: 540, rx: RX * ringScale, ry: RY * ringScale, fill: "none", stroke: alpha(LIME, 0.16), strokeWidth: 1.5, pathLength: 1, strokeDasharray: "1", strokeDashoffset: 1 - track })
        ),
        TILES.map((Comp, i) => {
          const theta = -Math.PI / 2 + i * Math.PI * 2 / N + rot;
          const x = 960 + Math.cos(theta) * RX * ringScale;
          const y = 540 + Math.sin(theta) * RY * ringScale;
          const depth = Math.sin(theta);
          const s = 1 + DEPTH_SCALE * depth;
          const op = ramp(frame, 2 + i * 1.5, 11, EASE.out);
          const grow = 0.9 + 0.1 * op;
          const far = Math.max(0, -depth);
          const elev = 14 + 12 * depth;
          return __hf4.h(
            "div",
            { key: i, style: {
              position: "absolute",
              left: x - CW * s / 2,
              top: y - CH * s / 2,
              width: CW * s,
              height: CH * s,
              borderRadius: 14,
              overflow: "hidden",
              opacity: op,
              transform: `scale(${grow})`,
              zIndex: 10 + Math.round(depth * 5),
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 0 0 1px ${L.line}, 0 ${(elev * 0.6).toFixed(1)}px ${(elev * 1.6).toFixed(1)}px rgba(0,0,0,${(0.45 + 0.2 * depth).toFixed(2)})`,
              filter: far > 0.05 ? `blur(${(far * 1.6).toFixed(2)}px)` : void 0
            } },
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 0, top: 0, width: 960, height: 540, transform: `scale(${CW * s / 960})`, transformOrigin: "top left" } },
              __hf4.h(
                Freeze,
                { frame: Math.max(0, frame - PLAY_START) },
                __hf4.h(Comp, null)
              )
            ),
            __hf4.h("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,${(0.04 * Math.max(0, depth)).toFixed(3)}) 0%, rgba(5,6,4,${(0.5 * far).toFixed(3)}) 100%), rgba(5,6,4,${(0.25 * far).toFixed(3)})` } })
          );
        }),
        __hf4.h("div", { style: { position: "absolute", left: 260, top: 250, width: 1400, height: 560, zIndex: 25, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha("#060705", 0.82)} 0%, ${alpha("#060705", 0.55)} 45%, ${alpha("#060705", 0)} 72%)` } }),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 0, right: 0, top: 336, textAlign: "center", zIndex: 30, ...titleExit } },
          __hf4.h("div", { style: { fontSize: S1, fontWeight: 500, letterSpacing: "0.02em", color: "#b7bdaa", whiteSpace: "nowrap", lineHeight: 1 } }, l1.map((ch, i) => __hf4.h("span", { key: i, style: charStyle(frame, 10 + i, S1, 27) }, ch))),
          __hf4.h(
            "div",
            { style: { marginTop: 34, display: "inline-block", position: "relative", fontSize: S2, fontWeight: 600, letterSpacing: "0.01em", lineHeight: 1.12, whiteSpace: "nowrap" } },
            __hf4.h("span", { "aria-hidden": true, style: {
              position: "absolute",
              left: "-0.14em",
              right: "-0.14em",
              top: "0.1em",
              bottom: "0.04em",
              background: LIME,
              borderRadius: 8,
              transformOrigin: "left center",
              transform: `scaleX(${marker.toFixed(4)})`,
              boxShadow: marker > 0.02 ? `0 0 60px ${alpha(LIME, 0.28)}` : void 0
            } }),
            __hf4.h("span", { style: { position: "relative", display: "inline-block", clipPath: `inset(-20% 0 -20% ${clipL}%)`, color: INK } }, line2(INK)),
            __hf4.h("span", { "aria-hidden": true, style: { position: "absolute", left: 0, top: 0, display: "inline-block", clipPath: `inset(-20% ${clipR}% -20% 0)` } }, line2(L.onAccent))
          ),
          __hf4.h(
            "div",
            { style: {
              marginTop: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              whiteSpace: "pre",
              opacity: kickerIn,
              transform: `translateY(${((1 - kickerIn) * 12).toFixed(2)}px)`
            } },
            __hf4.h(ShotcraftMark, { size: 44, tone: "dark" }),
            __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 30, fontWeight: 700, letterSpacing: "0.03em", color: INK, lineHeight: 1 } }, BRAND.name),
            __hf4.h("span", { style: { fontFamily: MONO, fontSize: 26, fontWeight: 600, color: DIM, lineHeight: 1 } }, "·"),
            __hf4.h("span", { style: { fontFamily: MONO, fontSize: 26, fontWeight: 600, letterSpacing: "0.2em", marginRight: "-0.2em", color: DIM, lineHeight: 1 } }, KICKER)
          )
        )
      )
    );
  };

  HFScene = OrbitRingTitleOpen;
})();

const HFMediaMap={};
return {native:HFNative,component:HFScene,assets:HFMediaMap};
};
