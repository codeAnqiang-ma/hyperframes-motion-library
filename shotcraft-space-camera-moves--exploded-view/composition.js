// Each call creates isolated frame state, layout caches and a scene function.
window.HFCardFactories=window.HFCardFactories||{};
window.HFCardFactories["ExplodedView"]=function(){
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
  var Sheen = ({ progress, color = "#ffffff", width = 0.22, angle = 18, strength = 0.35 }) => {
    if (progress <= 0 || progress >= 1)
      return null;
    const p = -width + (1 + 2 * width) * progress;
    return __hf2.h("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      mixBlendMode: "soft-light",
      background: `linear-gradient(${90 + angle}deg, transparent ${(p - width) * 100}%, ${alpha(color, strength)} ${p * 100}%, transparent ${(p + width) * 100}%)`
    } });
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
  var ShotcraftWordmark = ({ size = 48, tone = "dark", color, mark = true, markScale = 2.1, gap, weight, fontFamily, style }) => __hf3.h(
    "div",
    { style: { display: "inline-flex", alignItems: "center", gap: gap ?? size * 0.5, ...style } },
    mark && __hf3.h(ShotcraftMark, { size: size * markScale, tone }),
    __hf3.h("span", { style: {
      fontFamily: fontFamily ?? BRAND.font,
      fontSize: size,
      fontWeight: weight ?? 700,
      lineHeight: 1,
      letterSpacing: "0.03em",
      whiteSpace: "nowrap",
      color: color ?? (tone === "dark" ? BRAND.paper : BRAND.ink)
    } }, BRAND.name)
  );

  var __hf4 = HFNative;
  var React4 = __hf4.React;
  var AbsoluteFill = __hf4.AbsoluteFill;
  var useCurrentFrame3 = __hf4.getFrame;
  var EXPLODED_VIEW_DURATION = 170;
  var L = LOOKS.porcelain;
  var W = 1600;
  var H = 1e3;
  var R = 26;
  var PERSP = 2400;
  var EXPLODE = 24;
  var STAGGER = 5;
  var ASSEMBLE = 108;
  var BACK = 3;
  var BACK_DUR = 14;
  var LAYERS = [
    { key: "side", x: 0, y: 0, w: 288, h: H, z: 150, r: R, side: "L", label: { n: "01", t: "Navigation", d: "Every shot, one click away" } },
    { key: "chart", x: 320, y: 410, w: 860, h: 558, z: 270, r: 22, side: "L", label: { n: "02", t: "Insights", d: "Renders, timing and pace" } },
    { key: "ai", x: 1204, y: 410, w: 364, h: 558, z: 400, r: 22, side: "R", label: { n: "03", t: "Assistant", d: "Drafts shots you approve" } },
    { key: "kpi", x: 320, y: 130, w: W - 352, h: 250, z: 520, r: 22, side: "R", label: { n: "04", t: "Live metrics", d: "Updated every second" } },
    { key: "top", x: 288, y: 0, w: W - 288, h: 100, z: 640, r: 0, side: "R", label: { n: "05", t: "Command bar", d: "Add a shot in one line" } }
  ];
  var N = LAYERS.length;
  var ink = (c, s, w, extra = {}) => ({ ...type(s, w), color: c, ...extra });
  var SideUI = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "#f6f8fc", borderRight: `2px solid ${L.line}` } },
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 34, top: 32, display: "flex", alignItems: "center", gap: 14 } },
      __hf4.h(ShotcraftMark, { size: 44, tone: "light", style: { flex: "none" } }),
      __hf4.h("div", { style: { ...ink(L.ink, 32, 700), fontFamily: BRAND.font, letterSpacing: "0.03em" } }, BRAND.short)
    ),
    ["Shots", "Storyboard", "Timeline", "Sound", "Renders", "Settings"].map((n, i) => __hf4.h(
      "div",
      { key: n, style: {
        position: "absolute",
        left: 20,
        right: 20,
        top: 120 + i * 70,
        height: 56,
        borderRadius: 14,
        display: "flex",
        alignItems: "center",
        padding: "0 18px",
        gap: 14,
        background: i === 0 ? alpha(L.accent, 0.1) : void 0
      } },
      __hf4.h("div", { style: { width: 22, height: 22, borderRadius: 7, border: `3px solid ${i === 0 ? L.accent : L.ink3}`, boxSizing: "border-box" } }),
      __hf4.h("div", { style: ink(i === 0 ? L.accent : L.ink2, 26, i === 0 ? 700 : 550) }, n),
      i === 0 && __hf4.h("div", { style: { marginLeft: "auto", ...ink("#fff", 20, 700), background: L.accent, borderRadius: 999, padding: "2px 12px" } }, "24")
    ))
  );
  var TopUI = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "#ffffff", borderBottom: `2px solid ${L.line}`, display: "flex", alignItems: "center", padding: "0 32px", gap: 24 } },
    __hf4.h(
      "div",
      { style: { flex: 1, height: 58, borderRadius: 16, background: L.surface2, boxShadow: `inset 0 0 0 2px ${L.line}`, display: "flex", alignItems: "center", padding: "0 22px", gap: 14 } },
      __hf4.h(
        "svg",
        { width: 26, height: 26, viewBox: "0 0 24 24", fill: "none", stroke: L.ink3, strokeWidth: 2.4, strokeLinecap: "round" },
        __hf4.h("circle", { cx: 11, cy: 11, r: 7 }),
        __hf4.h("path", { d: "M20 20l-4-4" })
      ),
      __hf4.h("div", { style: ink(L.ink3, 26, 500) }, "Add a shot or search recipes…"),
      __hf4.h("div", { style: { marginLeft: "auto", ...ink(L.ink3, 22, 600, { fontFamily: FONT.mono }), padding: "4px 12px", borderRadius: 8, boxShadow: `inset 0 0 0 2px ${L.line}` } }, "⌘K")
    ),
    __hf4.h("div", { style: { width: 52, height: 52, borderRadius: 26, background: "linear-gradient(135deg,#7aa2ff,#2f5bff)" } })
  );
  var KPIS = [
    { k: "Avg. render time", v: "1m 42s", d: "−31%" },
    { k: "Shots rendered", v: "2,184", d: "+12%" },
    { k: "Cuts on the beat", v: "98.2%", d: "+0.6" }
  ];
  var KpiUI = () => __hf4.h("div", { style: { position: "absolute", inset: 0, display: "flex", gap: 24 } }, KPIS.map((k, i) => __hf4.h(
    "div",
    { key: k.k, style: { flex: 1, borderRadius: 22, background: "#fff", boxShadow: `inset 0 0 0 2px ${L.line}`, padding: "34px 36px", boxSizing: "border-box" } },
    __hf4.h("div", { style: ink(L.ink2, 26, 600) }, k.k),
    __hf4.h(
      "div",
      { style: { display: "flex", alignItems: "baseline", gap: 14, marginTop: 22 } },
      __hf4.h("div", { style: ink(L.ink, 68, 780, { whiteSpace: "nowrap" }) }, k.v),
      __hf4.h("div", { style: ink(i === 0 ? L.accent2 : L.accent, 28, 700) }, k.d)
    )
  )));
  var VOL = [30, 34, 31, 42, 48, 45, 56, 61, 52, 66, 72, 69, 80, 76, 88];
  var ChartUI = () => {
    const cw = 860 - 72;
    const ch = 330;
    const pts = VOL.map((v, i) => [i / (VOL.length - 1) * cw, ch - v / 100 * ch]);
    const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, borderRadius: 22, background: "#fff", boxShadow: `inset 0 0 0 2px ${L.line}`, padding: "34px 36px", boxSizing: "border-box" } },
      __hf4.h(
        "div",
        { style: { display: "flex", alignItems: "baseline", gap: 18 } },
        __hf4.h("div", { style: ink(L.ink, 36, 750) }, "Render volume"),
        __hf4.h("div", { style: ink(L.ink3, 24, 550) }, "Last 14 days")
      ),
      __hf4.h(
        "svg",
        { width: cw, height: ch + 10, style: { position: "absolute", left: 36, top: 150, overflow: "visible" } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "linearGradient",
            { id: "xv-area", x1: "0", y1: "0", x2: "0", y2: "1" },
            __hf4.h("stop", { offset: "0", stopColor: L.accent, stopOpacity: 0.22 }),
            __hf4.h("stop", { offset: "1", stopColor: L.accent, stopOpacity: 0 })
          )
        ),
        [0, 0.33, 0.66, 1].map((g) => __hf4.h("line", { key: g, x1: 0, x2: cw, y1: ch * g, y2: ch * g, stroke: L.line, strokeWidth: 2 })),
        __hf4.h("path", { d: `${line} L${cw},${ch} L0,${ch} Z`, fill: "url(#xv-area)" }),
        __hf4.h("path", { d: line, fill: "none", stroke: L.accent, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" }),
        __hf4.h("circle", { cx: pts[pts.length - 1][0], cy: pts[pts.length - 1][1], r: 11, fill: "#fff", stroke: L.accent, strokeWidth: 6 })
      )
    );
  };
  var AiUI = () => __hf4.h(
    "div",
    { style: {
      position: "absolute",
      inset: 0,
      borderRadius: 22,
      padding: "30px 28px",
      boxSizing: "border-box",
      background: `linear-gradient(180deg, #ffffff 0%, ${alpha(L.accent, 0.06)} 100%)`,
      boxShadow: `inset 0 0 0 2px ${alpha(L.accent, 0.35)}`
    } },
    __hf4.h(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 12 } },
      __hf4.h("div", { style: { width: 30, height: 30, borderRadius: 10, background: `linear-gradient(135deg, #7aa2ff, ${L.accent})` } }),
      __hf4.h("div", { style: ink(L.ink, 30, 750) }, "Assistant")
    ),
    __hf4.h("div", { style: { marginTop: 26, borderRadius: 18, background: L.surface2, padding: "18px 20px", ...ink(L.ink2, 24, 500), lineHeight: 1.35 } }, "Hero shot lands 6f late. Snap the cut to the kick?"),
    __hf4.h("div", { style: { marginTop: 16, borderRadius: 18, background: "#fff", boxShadow: `inset 0 0 0 2px ${L.line}`, padding: "18px 20px", ...ink(L.ink, 24, 550), lineHeight: 1.35 } }, "“Moved the crash zoom to f240, right on the beat, and…”"),
    __hf4.h(
      "div",
      { style: { position: "absolute", left: 28, right: 28, bottom: 28, display: "flex", gap: 12 } },
      __hf4.h("div", { style: { flex: 1, height: 58, borderRadius: 16, background: L.accent, ...ink("#fff", 24, 700), display: "flex", alignItems: "center", justifyContent: "center" } }, "Approve"),
      __hf4.h("div", { style: { flex: 1, height: 58, borderRadius: 16, boxShadow: `inset 0 0 0 2px ${L.line}`, ...ink(L.ink2, 24, 650), display: "flex", alignItems: "center", justifyContent: "center" } }, "Edit")
    )
  );
  var LAYER_UI = { side: SideUI, top: TopUI, kpi: KpiUI, chart: ChartUI, ai: AiUI };
  var camAt = (f) => {
    const orbit = ramp(f, 30, 74, EASE.smooth);
    const push = ramp(f, 0, 170, EASE.smooth);
    const outro = ramp(f, 132, 30, EASE.smooth);
    const tall = ramp(f, 22, 40, EASE.smooth) * (1 - ramp(f, 106, 30, EASE.smooth));
    return {
      rx: mix(54, 50, orbit),
      rz: mix(-34, -32, ramp(f, 0, 30, EASE.out)) + 10 * orbit,
      s: mix(0.56, 0.47, tall) * mix(1, 1.04, push),
      // 炸开时拉远给层堆留画面，合体后推回
      cx: mix(-20, 190, outro),
      cy: mix(40, 180, tall) + 70 * outro
    };
  };
  var project = (c, px, py, pz) => {
    const X = px - W / 2, Y = py - H / 2;
    const a = c.rz * Math.PI / 180, b = c.rx * Math.PI / 180;
    const x1 = X * Math.cos(a) - Y * Math.sin(a);
    const y1 = X * Math.sin(a) + Y * Math.cos(a);
    const y2 = y1 * Math.cos(b) - pz * Math.sin(b);
    const z2 = y1 * Math.sin(b) + pz * Math.cos(b);
    const x4 = x1 * c.s + c.cx, y4 = y2 * c.s + c.cy;
    const k = PERSP / (PERSP - z2);
    return { x: 960 + x4 * k, y: 540 + y4 * k };
  };
  var layerP = (f, i) => {
    const up = springAt(f, EXPLODE + i * STAGGER, { damping: 15, stiffness: 120 });
    const down = ramp(f, ASSEMBLE + (N - 1 - i) * BACK, BACK_DUR, EASE.exit);
    return up * (1 - down);
  };
  var CLOSE = ASSEMBLE + (N - 1) * BACK + BACK_DUR;
  var ExplodedView = () => {
    const f = useCurrentFrame3();
    const cam = camAt(f);
    const crouch = -6 * (ramp(f, 18, 6, EASE.out) * (1 - ramp(f, EXPLODE, 6, EASE.out)));
    const since = f - CLOSE;
    const thud = since >= 0 ? 8 * Math.exp(-since / 3) * Math.cos(since * 0.9) : 0;
    const spread = ramp(f, EXPLODE, 30, EASE.out) * (1 - ramp(f, ASSEMBLE, CLOSE - ASSEMBLE, EASE.exit));
    const sheen = ramp(f, CLOSE + 4, 24, EASE.swift);
    return __hf4.h(
      AbsoluteFill,
      { style: { overflow: "hidden", fontFamily: FONT.sans } },
      __hf4.h(Stage, { look: L, keyLight: { x: 0.36, y: 0.05 }, fill: { x: 0.85, y: 0.9 } }),
      __hf4.h(
        AbsoluteFill,
        { style: { perspective: PERSP } },
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: 960 - W / 2,
            top: 540 - H / 2,
            width: W,
            height: H,
            transformStyle: "preserve-3d",
            transform: `translate(${cam.cx}px, ${cam.cy + thud}px) scale(${cam.s}) rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg)`
          } },
          __hf4.h("div", { style: {
            position: "absolute",
            left: -20,
            top: 10,
            width: W + 40,
            height: H + 40,
            borderRadius: R + 20,
            background: alpha(L.shadow, 0.28 - 0.08 * spread + 0.06 * Math.max(0, thud / 8)),
            filter: `blur(${40 - 10 * Math.max(0, thud / 8)}px)`,
            transform: "translateZ(-30px) translate(30px, 40px)"
          } }),
          __hf4.h("div", { style: { position: "absolute", inset: 0, borderRadius: R, background: "#c9d3e6", transform: "translateZ(-14px)" } }),
          __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, borderRadius: R, overflow: "hidden", background: `linear-gradient(160deg, #f3f6fb 0%, ${L.bg[2]} 100%)`, boxShadow: `inset 0 0 0 2px ${L.line}` } },
            LAYERS.map((ly) => __hf4.h("div", { key: ly.key, style: {
              position: "absolute",
              left: ly.x + 10,
              top: ly.y + 10,
              width: ly.w - 20,
              height: ly.h - 20,
              borderRadius: Math.max(10, ly.r - 6),
              border: `3px dashed ${alpha(L.accent, 0.28)}`,
              background: alpha(L.accent, 0.03),
              boxSizing: "border-box",
              opacity: Math.min(1, spread * 2)
            } })),
            __hf4.h(Sheen, { progress: sheen, color: "#ffffff", strength: 0.6, width: 0.18 })
          ),
          LAYERS.map((ly, i) => {
            const p = Math.max(0, layerP(f, i));
            if (p < 0.01)
              return null;
            const h = ly.z * p;
            return __hf4.h("div", { key: `sh-${ly.key}`, style: {
              position: "absolute",
              left: ly.x + h * 0.18,
              top: ly.y + h * 0.26,
              width: ly.w,
              height: ly.h,
              borderRadius: ly.r,
              background: alpha(L.shadow, 0.3),
              filter: `blur(${(10 + h * 0.09).toFixed(1)}px)`,
              opacity: Math.min(1, p * 1.5) * (0.8 - h / 1400),
              transform: "translateZ(1px)"
            } });
          }),
          LAYERS.map((ly, i) => {
            const p = layerP(f, i);
            const z = ly.z * p + 2;
            const UI = LAYER_UI[ly.key];
            const box = { position: "absolute", left: ly.x, top: ly.y, width: ly.w, height: ly.h, borderRadius: ly.r };
            const lifted = Math.min(1, Math.max(0, p) * 4);
            return __hf4.h(
              React4.Fragment,
              { key: ly.key },
              lifted > 0.02 && __hf4.h("div", { style: { ...box, background: "#b9c6de", transform: `translateZ(${Math.max(2.5, z - 8 + crouch).toFixed(2)}px)` } }),
              __hf4.h(
                "div",
                { style: {
                  ...box,
                  overflow: "hidden",
                  transform: `translateZ(${(z + crouch).toFixed(2)}px)`,
                  boxShadow: lifted > 0.02 ? `0 0 0 2px ${alpha("#ffffff", 0.9 * lifted)}` : void 0
                } },
                __hf4.h(UI, null)
              )
            );
          })
        )
      ),
      __hf4.h(Callouts, { f, cam }),
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 120, top: 104 } },
        __hf4.h(
          "div",
          { style: { opacity: ramp(f, 140, 14, EASE.out) } },
          __hf4.h(ShotcraftWordmark, { size: 30, tone: "light", markScale: 1.6, gap: 14 })
        ),
        __hf4.h(
          "div",
          { style: { ...type(96, 780), color: L.ink, marginTop: 18 } },
          __hf4.h(TextReveal, { text: "Built in layers.", by: "word", variant: "rise", start: 144, each: 18, gap: 5 })
        ),
        __hf4.h("div", { style: { ...type(36, 450), color: L.ink2, marginTop: 22, opacity: ramp(f, 156, 14, EASE.out), transform: `translateY(${(1 - ramp(f, 156, 14, EASE.out)) * 16}px)` } }, "Every part, shown in one place.")
      )
    );
  };
  var COL = { L: 470, R: 1450 };
  var Callouts = ({ f, cam }) => {
    const items = LAYERS.map((ly, i) => {
      const z = ly.z * layerP(f, i) + 2;
      const cs = [[ly.x, ly.y], [ly.x + ly.w, ly.y], [ly.x, ly.y + ly.h], [ly.x + ly.w, ly.y + ly.h]].map(([x, y]) => project(cam, x, y, z));
      cs.sort((u, v) => ly.side === "L" ? u.x - v.x : v.x - u.x);
      const a = { x: (cs[0].x + cs[1].x) / 2, y: (cs[0].y + cs[1].y) / 2 };
      return { ly, i, a };
    });
    const placed = [];
    ["L", "R"].forEach((sd) => {
      const col = items.filter((it) => it.ly.side === sd).sort((u, v) => u.a.y - v.a.y);
      const ys = [];
      col.forEach((it, k) => {
        ys[k] = k === 0 ? Math.max(150, it.a.y) : Math.max(ys[k - 1] + 140, it.a.y);
      });
      const over = (ys[ys.length - 1] ?? 0) - 940;
      col.forEach((it, k) => placed.push({ it, y: ys[k] - Math.max(0, over) }));
    });
    return __hf4.h(AbsoluteFill, { style: { pointerEvents: "none" } }, placed.map(({ it, y: ly }) => {
      const start = 52 + it.i * 6;
      const draw = ramp(f, start, 8, EASE.out);
      const rise = ramp(f, start + 6, 12, EASE.snappy);
      const out = ramp(f, 104 + (N - 1 - it.i) * 2, 8, EASE.exit);
      if (draw <= 0 || out >= 1)
        return null;
      const L_ = it.ly.side === "L";
      const ax = it.a.x, ay = it.a.y;
      const ex = L_ ? COL.L + 24 : COL.R - 24;
      const kx = L_ ? Math.min(ax - 40, ex + 70) : Math.max(ax + 40, ex - 70);
      const len = Math.abs(kx - ax) + Math.hypot(ex - kx, ly - ay);
      const lab = it.ly.label;
      return __hf4.h(
        React4.Fragment,
        { key: it.ly.key },
        __hf4.h(
          "svg",
          { width: 1920, height: 1080, style: { position: "absolute", inset: 0, opacity: 1 - out } },
          __hf4.h("path", { d: `M${ax},${ay} L${kx},${ay} L${ex},${ly}`, fill: "none", stroke: L.accent, strokeWidth: 2.5, strokeDasharray: `${len} ${len}`, strokeDashoffset: len * (1 - draw), strokeLinejoin: "round" }),
          __hf4.h("circle", { cx: ax, cy: ay, r: 9 * Math.min(1, draw * 3), fill: L.accent, stroke: "#fff", strokeWidth: 4 })
        ),
        __hf4.h(
          "div",
          { style: {
            position: "absolute",
            top: ly - 34,
            opacity: rise * (1 - out),
            ...L_ ? { right: 1920 - COL.L, textAlign: "right" } : { left: COL.R },
            transform: `translateY(${(1 - rise) * 22 + out * -10}px)`
          } },
          __hf4.h(
            "div",
            { style: { display: "flex", alignItems: "baseline", gap: 14, justifyContent: L_ ? "flex-end" : "flex-start" } },
            __hf4.h("span", { style: { ...type(26, 700, { mono: true }), color: L.accent } }, lab.n),
            __hf4.h("span", { style: { ...type(44, 760), color: L.ink } }, lab.t)
          ),
          __hf4.h("div", { style: { ...type(30, 450), color: L.ink2, marginTop: 6, whiteSpace: "nowrap" } }, lab.d)
        )
      );
    }));
  };

  HFScene = ExplodedView;
})();

const HFMediaMap={};
return {native:HFNative,component:HFScene,assets:HFMediaMap};
};
