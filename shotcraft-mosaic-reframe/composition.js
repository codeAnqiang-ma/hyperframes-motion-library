// Each call creates isolated frame state, layout caches and a scene function.
window.HFCardFactories=window.HFCardFactories||{};
window.HFCardFactories["MosaicReframe"]=function(){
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
  var r1 = (x) => Math.round(x * 10) / 10;
  var softShadow = (elevation, opts = {}) => {
    const e = Math.max(0, elevation);
    const c = rgb(opts.color ?? "#10121a");
    const s = opts.strength ?? 1;
    const contactA = 0.12 * s / (1 + e / 24);
    const ambientA = (0.08 + Math.min(e, 64) / 64 * 0.22) * s;
    return `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), 0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`;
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
  var stagger = (i, n, span, ease = EASE.linear) => n <= 1 ? 0 : ease(i / (n - 1)) * span;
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

  var __hf4 = HFNative;
  var React4 = __hf4.React;
  var useCurrentFrame3 = __hf4.getFrame;
  var MOSAIC_REFRAME_DURATION = 214;
  var L = LOOKS.sand;
  var N = 12;
  var T_AB = 52;
  var T_BC = 128;
  var LAG = 4;
  var D_AB = 26;
  var D_BC = 30;
  var MOVE = bezier(0.75, 0, 0.15, 1);
  var ROT_SETTLE = bezier(0.45, 0, 0.3, 1.22);
  var X0 = 96;
  var X1 = 1824;
  var Y0 = 212;
  var Y1 = 984;
  var AG = 24;
  var AW = (X1 - X0 - 3 * AG) / 4;
  var AH = (Y1 - Y0 - 2 * AG) / 3;
  var A = Array.from({ length: N }, (_, i) => ({
    x: X0 + i % 4 * (AW + AG),
    y: Y0 + Math.floor(i / 4) * (AH + AG),
    w: AW,
    h: AH,
    rot: 0
  }));
  var BG = 16;
  var UW = (X1 - X0 - 5 * BG) / 6;
  var UH = (Y1 - Y0 - 3 * BG) / 4;
  var SLOTS = [
    [0, 0, 3, 2],
    [3, 0, 1, 1],
    [4, 0, 1, 1],
    [5, 0, 1, 1],
    [3, 1, 2, 1],
    [5, 1, 1, 1],
    [0, 2, 1, 1],
    [1, 2, 2, 1],
    [3, 2, 1, 2],
    [4, 2, 2, 1],
    [0, 3, 3, 1],
    [4, 3, 2, 1]
  ];
  var B = SLOTS.map(([c, r, cw, rh]) => ({
    x: X0 + c * (UW + BG),
    y: Y0 + r * (UH + BG),
    w: cw * UW + (cw - 1) * BG,
    h: rh * UH + (rh - 1) * BG,
    rot: 0
  }));
  var CW = 300;
  var CH = 372;
  var C = Array.from({ length: N }, (_, i) => {
    const s = i / (N - 1);
    const cx = 850 + 874 * s, cy = 214 + 716 * s;
    return { x: cx - CW / 2, y: cy - CH / 2, w: CW, h: CH, rot: -15 + i * 3 };
  });
  var PHOTOS = [
    { kind: "sun", v: 0 },
    { kind: "dune", v: 0 },
    { kind: "pool", v: 0 },
    { kind: "arch", v: 0 },
    { kind: "ridge", v: 0 },
    { kind: "citrus", v: 0 },
    { kind: "palm", v: 0 },
    { kind: "field", v: 0 },
    { kind: "dune", v: 1 },
    { kind: "arch", v: 1 },
    { kind: "sun", v: 1 },
    { kind: "ridge", v: 1 }
  ];
  var Photo = ({ i }) => {
    const { kind, v } = PHOTOS[i];
    const id = `mr${i}`;
    const g = (stops, vertical = true) => __hf4.h("linearGradient", { id: `${id}g`, x1: "0", y1: "0", x2: vertical ? 0 : 1, y2: vertical ? 1 : 0 }, stops.map(([c, o], k) => __hf4.h("stop", { key: k, offset: o, stopColor: c })));
    let body = null;
    let defs = null;
    if (kind === "sun") {
      const warm = v === 0;
      const sx = warm ? 126 : 80;
      defs = g(warm ? [["#f6c58e", 0], ["#ec8f5b", 0.55], ["#d8643f", 1]] : [["#f4d3b0", 0], ["#e6a07a", 0.6], ["#c97a62", 1]]);
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { width: "160", height: "64", fill: `url(#${id}g)` }),
        __hf4.h("circle", { cx: sx, cy: "56", r: warm ? 15 : 11, fill: "#fff1d6" }),
        __hf4.h("circle", { cx: sx, cy: "56", r: warm ? 26 : 20, fill: "#fff1d6", opacity: "0.18" }),
        __hf4.h("rect", { y: "60", width: "160", height: "40", fill: warm ? "#3e4a63" : "#5a5f78" }),
        __hf4.h("rect", { y: "60", width: "160", height: "6", fill: warm ? "#566078" : "#6e728a", opacity: "0.8" }),
        [63, 67, 72, 78, 85].map((y, k) => __hf4.h("rect", { key: k, x: sx - (16 - k * 2.2), y, width: 2 * (16 - k * 2.2), height: 1.2 + k * 0.2, rx: "0.6", fill: "#ffe2b4", opacity: 0.75 - k * 0.12 }))
      );
    } else if (kind === "dune") {
      const a = v === 0;
      defs = g(a ? [["#f3dcc0", 0], ["#ecc39a", 1]] : [["#e9d2c4", 0], ["#e1b6a0", 1]]);
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { width: "160", height: "100", fill: `url(#${id}g)` }),
        __hf4.h("circle", { cx: a ? 118 : 40, cy: "24", r: "8", fill: "#fff4e2", opacity: "0.9" }),
        __hf4.h("path", { d: "M0 62 C 30 46, 60 44, 92 58 S 140 66, 160 52 V100 H0Z", fill: a ? "#dc9a68" : "#cf8f72" }),
        __hf4.h("path", { d: "M0 74 C 40 60, 70 64, 100 76 S 140 82, 160 70 V100 H0Z", fill: a ? "#c4733f" : "#b4705a" }),
        __hf4.h("path", { d: "M30 100 C 60 80, 100 78, 160 86 V100Z", fill: a ? "#8f4a2b" : "#7f4c3f" }),
        __hf4.h("path", { d: "M0 62 C 30 46, 60 44, 92 58", fill: "none", stroke: "#fbe3c4", strokeWidth: "0.8", opacity: "0.7" })
      );
    } else if (kind === "arch") {
      const a = v === 0;
      defs = g(a ? [["#efd2b4", 0], ["#e2b48f", 1]] : [["#e9c9c0", 0], ["#d9a497", 1]], false);
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { width: "160", height: "100", fill: `url(#${id}g)` }),
        __hf4.h("path", { d: "M58 100 V52 A22 22 0 0 1 102 52 V100Z", fill: a ? "#6e3f2b" : "#5d3a3a" }),
        __hf4.h("path", { d: "M66 100 V56 A14 14 0 0 1 94 56 V100Z", fill: a ? "#f1c795" : "#f0c2a8", opacity: "0.9" }),
        __hf4.h("polygon", { points: "0,0 70,0 20,100 0,100", fill: "#ffffff", opacity: "0.12" }),
        __hf4.h("polygon", { points: "102,100 160,40 160,100", fill: a ? "#b97d58" : "#a8706a", opacity: "0.45" }),
        __hf4.h("rect", { y: "92", width: "160", height: "8", fill: a ? "#c08a62" : "#b1817a" })
      );
    } else if (kind === "ridge") {
      const a = v === 0;
      defs = g(a ? [["#e9e4dc", 0], ["#c9cfd6", 1]] : [["#efe0d0", 0], ["#d7c4b4", 1]]);
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { width: "160", height: "100", fill: `url(#${id}g)` }),
        __hf4.h("polygon", { points: "0,62 26,40 46,54 74,28 104,52 126,38 160,56 160,100 0,100", fill: a ? "#a9b4c2" : "#c4ab98" }),
        __hf4.h("polygon", { points: "0,74 34,54 62,68 96,46 130,66 160,58 160,100 0,100", fill: a ? "#7d8ca0" : "#a5846c" }),
        __hf4.h("polygon", { points: "0,86 40,70 84,84 120,68 160,80 160,100 0,100", fill: a ? "#4f5d72" : "#7a5a46" }),
        __hf4.h("rect", { y: "56", width: "160", height: "10", fill: "#ffffff", opacity: "0.18" })
      );
    } else if (kind === "pool") {
      defs = g([["#6cc3c1", 0], ["#2f8c96", 1]]);
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { width: "160", height: "100", fill: `url(#${id}g)` }),
        __hf4.h("rect", { y: "0", width: "160", height: "22", fill: "#efe2cf" }),
        __hf4.h("rect", { y: "20", width: "160", height: "3", fill: "#d9c7ad" }),
        [40, 62, 84].map((y, k) => __hf4.h("rect", { key: k, x: "0", y, width: "160", height: "1.6", fill: "#ffffff", opacity: "0.35" })),
        __hf4.h("path", { d: "M10 50 Q 40 44 70 52 T 130 50", fill: "none", stroke: "#ffffff", strokeWidth: "1.2", opacity: "0.5" }),
        __hf4.h("path", { d: "M30 72 Q 60 66 90 74 T 150 72", fill: "none", stroke: "#ffffff", strokeWidth: "1", opacity: "0.4" }),
        __hf4.h("polygon", { points: "100,23 160,23 160,100 130,100", fill: "#1c5f6c", opacity: "0.35" })
      );
    } else if (kind === "citrus") {
      defs = g([["#f1e3cc", 0], ["#e6d1b2", 1]]);
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { width: "160", height: "100", fill: `url(#${id}g)` }),
        __hf4.h("rect", { y: "64", width: "160", height: "36", fill: "#c67a45" }),
        __hf4.h("rect", { y: "64", width: "160", height: "2", fill: "#e29a63" }),
        __hf4.h("ellipse", { cx: "74", cy: "78", rx: "44", ry: "5", fill: "#8d4f2a", opacity: "0.4" }),
        __hf4.h("circle", { cx: "64", cy: "60", r: "15", fill: "#ef8a36" }),
        __hf4.h("circle", { cx: "90", cy: "64", r: "11", fill: "#f3a246" }),
        __hf4.h("circle", { cx: "59", cy: "55", r: "4", fill: "#ffd29a", opacity: "0.7" }),
        __hf4.h("circle", { cx: "87", cy: "60", r: "3", fill: "#ffe0b0", opacity: "0.7" }),
        __hf4.h("path", { d: "M64 45 q 5 -6 11 -4 q -4 6 -11 4z", fill: "#5d7a4a" })
      );
    } else if (kind === "palm") {
      defs = g([["#ecc2aa", 0], ["#e0a68c", 1]], false);
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { width: "160", height: "100", fill: `url(#${id}g)` }),
        [0, 1, 2, 3, 4, 5].map((k) => __hf4.h("path", { key: k, d: `M40 10 Q ${60 + k * 14} ${10 + k * 10} ${78 + k * 16} ${28 + k * 14}`, fill: "none", stroke: "#b97862", strokeWidth: 5 - k * 0.4, strokeLinecap: "round", opacity: "0.55" })),
        __hf4.h("path", { d: "M40 10 L 34 100", stroke: "#b97862", strokeWidth: "3", opacity: "0.5" }),
        __hf4.h("rect", { y: "88", width: "160", height: "12", fill: "#c98d74" })
      );
    } else {
      defs = g([["#f3e1c0", 0], ["#e9c992", 1]]);
      body = __hf4.h(
        __hf4.Fragment,
        null,
        __hf4.h("rect", { width: "160", height: "100", fill: `url(#${id}g)` }),
        __hf4.h("rect", { y: "0", width: "160", height: "40", fill: "#e8d7bd" }),
        __hf4.h("circle", { cx: "128", cy: "20", r: "7", fill: "#fff3dc" }),
        Array.from({ length: 9 }, (_, k) => __hf4.h("path", { key: k, d: `M80 40 L ${-60 + k * 35} 100`, stroke: "#c49a52", strokeWidth: 1.4 + k * 0.1, opacity: "0.55" })),
        __hf4.h("path", { d: "M0 40 H160", stroke: "#b9925a", strokeWidth: "1", opacity: "0.6" })
      );
    }
    return __hf4.h(
      "svg",
      { width: "100%", height: "100%", viewBox: "0 0 160 100", preserveAspectRatio: "xMidYMid slice", style: { position: "absolute", inset: 0, display: "block" } },
      __hf4.h("defs", null, defs),
      body
    );
  };
  var SEG = ["Grid", "Mosaic", "Cascade"];
  var SEG_W = 168;
  var SEG_H = 60;
  var SEG_PAD = 6;
  var Segmented = ({ frame }) => {
    const p1 = ramp(frame, T_AB, 12, EASE.snappy);
    const p2 = ramp(frame, T_BC, 12, EASE.snappy);
    const pos = p1 + p2;
    const stretch = 1 + 0.18 * (Math.sin(Math.PI * p1) + Math.sin(Math.PI * p2));
    const press = (k, t) => 1 - 0.05 * Math.sin(Math.PI * ramp(frame, t - 3, 8, EASE.linear)) * (k > 0 ? 1 : 0);
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        right: 96,
        top: 92,
        width: SEG_W * 3 + SEG_PAD * 2,
        height: SEG_H + SEG_PAD * 2,
        borderRadius: 999,
        background: alpha("#ffffff", 0.55),
        boxShadow: `inset 0 0 0 1px ${L.line}, ${softShadow(6, { color: L.shadow, strength: 0.6 })}`
      } },
      __hf4.h("div", { style: {
        position: "absolute",
        top: SEG_PAD,
        left: SEG_PAD + pos * SEG_W,
        width: SEG_W,
        height: SEG_H,
        borderRadius: 999,
        background: L.accent,
        transform: `scaleX(${stretch.toFixed(4)})`,
        boxShadow: `0 6px 16px -6px ${alpha(L.accent, 0.7)}, inset 0 1px 0 rgba(255,255,255,0.25)`
      } }),
      SEG.map((s, k) => {
        const on = Math.max(0, 1 - Math.abs(pos - k));
        return __hf4.h("div", { key: s, style: {
          position: "absolute",
          top: SEG_PAD,
          left: SEG_PAD + k * SEG_W,
          width: SEG_W,
          height: SEG_H,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...type(30, 600),
          letterSpacing: "-0.01em",
          color: on > 0.5 ? L.onAccent : L.ink2,
          transform: `scale(${(k === 1 ? press(1, T_AB) : k === 2 ? press(2, T_BC) : 1).toFixed(4)})`
        } }, s);
      })
    );
  };
  var tileAt = (frame, i) => {
    const sAB = T_AB + LAG + stagger(i, N, 10, EASE.out);
    const sBC = T_BC + LAG + stagger(i, N, 14, EASE.linear);
    const pAB = ramp(frame, sAB, D_AB, MOVE);
    const pBC = ramp(frame, sBC, D_BC, MOVE);
    const sAB2 = ramp(frame, sAB + 2, D_AB, MOVE);
    const sBC2 = ramp(frame, sBC + 2, D_BC, MOVE);
    const rBC = ramp(frame, sBC + 4, D_BC, ROT_SETTLE);
    const a = A[i], b = B[i], c = C[i];
    const cxA = a.x + a.w / 2, cyA = a.y + a.h / 2, cxB = b.x + b.w / 2, cyB = b.y + b.h / 2, cxC = c.x + c.w / 2, cyC = c.y + c.h / 2;
    const cx = mix(mix(cxA, cxB, pAB), cxC, pBC);
    const cy = mix(mix(cyA, cyB, pAB), cyC, pBC);
    const w = mix(mix(a.w, b.w, sAB2), c.w, sBC2);
    const h = mix(mix(a.h, b.h, sAB2), c.h, sBC2);
    const rot = mix(0, c.rot, rBC);
    const lift = Math.max(Math.sin(Math.PI * pAB), Math.sin(Math.PI * pBC));
    return { cx, cy, w, h, rot, lift, pBC: sBC2, moving: pBC > 0 };
  };
  var MosaicReframe = () => {
    const frame = useCurrentFrame3();
    const cam = mix(1, 1.025, ramp(frame, 0, 214, EASE.smooth));
    const capOut = ramp(frame, T_BC, 10, EASE.exit);
    const HEAD = 158;
    const tiles = Array.from({ length: N }, (_, i) => ({ i, ...tileAt(frame, i) }));
    const inC = frame >= T_BC + LAG;
    const z = (i) => inC ? 10 + i : i === 0 ? 30 : 10;
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, overflow: "hidden", fontFamily: FONT.sans } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.28, y: 0.02 }, fill: { x: 0.9, y: 0.95 } }),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transform: `scale(${cam.toFixed(5)})`, transformOrigin: "50% 46%" } },
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 96, top: 92, height: 72, display: "flex", alignItems: "center", gap: 18, color: L.ink } },
          __hf4.h(ShotcraftMark, { size: 50, tone: "light" }),
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "baseline", gap: 20 } },
            __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 36, fontWeight: 700, letterSpacing: "0.03em", lineHeight: 1 } }, BRAND.name),
            __hf4.h("span", { style: { ...type(32, 450), color: L.ink2 } }, "Storyboard")
          )
        ),
        __hf4.h(Segmented, { frame }),
        __hf4.h(
          "div",
          { style: { position: "absolute", left: 96, top: 676, color: L.ink } },
          __hf4.h(
            "div",
            { style: { ...type(124, 500, { serif: true }), letterSpacing: "-0.035em", lineHeight: 1 } },
            __hf4.h(TextReveal, { text: "Every shot,", start: HEAD, by: "word", variant: "rise", each: 20, gap: 5 }),
            __hf4.h("br", null),
            __hf4.h(TextReveal, { text: "in sequence.", start: HEAD + 6, by: "word", variant: "rise", each: 20, gap: 5, unitStyle: () => ({ fontStyle: "italic", color: L.accent }) })
          ),
          __hf4.h("div", { style: {
            ...type(32, 450),
            color: L.ink2,
            marginTop: 26,
            opacity: ramp(frame, HEAD + 14, 16, EASE.out),
            transform: `translateY(${mix(12, 0, ramp(frame, HEAD + 14, 18, EASE.snappy)).toFixed(2)}px)`
          } }, PITCH.en.taglines[4])
        ),
        tiles.map(({ i, cx, cy, w, h, rot, lift, pBC }) => {
          const order = i % 4 + Math.floor(i / 4);
          const inP = ramp(frame, stagger(order, 6, 14, EASE.out) - 2, 16, EASE.snappy);
          const pad = 14 * pBC;
          const radius = mix(16, 6, pBC);
          const scale = mix(0.94, 1, inP) * (1 + 0.035 * lift);
          const elev = 6 + 34 * lift + 8 * pBC;
          return __hf4.h(
            "div",
            { key: i, style: {
              position: "absolute",
              left: cx - w / 2,
              top: cy - h / 2 + (1 - inP) * 40,
              width: w,
              height: h,
              transform: `rotate(${rot.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
              opacity: inP,
              zIndex: z(i),
              borderRadius: radius,
              background: L.surface,
              boxShadow: softShadow(elev, { color: L.shadow, strength: 0.9 + 0.5 * pBC })
            } },
            __hf4.h(
              "div",
              { style: { position: "absolute", inset: pad, borderRadius: Math.max(2, radius - pad * 0.7), overflow: "hidden" } },
              __hf4.h(Photo, { i }),
              __hf4.h("div", { style: { position: "absolute", inset: 0, boxShadow: "inset 0 0 0 1px rgba(60,30,10,0.10), inset 0 -60px 80px -40px rgba(40,20,10,0.18)" } }),
              i === 0 && __hf4.h("div", { style: {
                position: "absolute",
                inset: 0,
                background: "linear-gradient(200deg, rgba(30,18,10,0) 40%, rgba(30,18,10,0.6) 100%)",
                opacity: ramp(frame, T_AB + LAG + 16, 14, EASE.out) * (1 - capOut)
              } })
            ),
            i === 0 && frame >= T_AB + LAG + 20 && capOut < 1 && __hf4.h(
              "div",
              { style: { position: "absolute", left: 44, bottom: 36, color: "#fff8ee", opacity: 1 - capOut } },
              __hf4.h(
                "div",
                { style: { ...type(30, 650, { caps: true }), letterSpacing: "0.16em", color: "#ffd9b8", marginBottom: 10 } },
                __hf4.h(TextReveal, { text: "Featured shot", start: T_AB + LAG + 22, by: "word", variant: "blur", each: 14 })
              ),
              __hf4.h(
                "div",
                { style: { ...type(84, 500, { serif: true }), letterSpacing: "-0.03em", textShadow: "0 2px 18px rgba(30,15,5,0.35)" } },
                __hf4.h(TextReveal, { text: "Golden Hour", start: T_AB + LAG + 26, by: "word", variant: "rise", each: 18, gap: 5 })
              ),
              __hf4.h("div", { style: { ...type(32, 450), color: "rgba(255,248,238,0.82)", marginTop: 8, opacity: ramp(frame, T_AB + LAG + 34, 14, EASE.out) } }, "Shot 01 · Crash zoom · 4.5 s")
            )
          );
        })
      ),
      __hf4.h(Grain, { opacity: 0.05, blend: "overlay" })
    );
  };

  HFScene = MosaicReframe;
})();

const HFMediaMap={};
return {native:HFNative,component:HFScene,assets:HFMediaMap};
};
