// Each call creates isolated frame state, layout caches and a scene function.
window.HFCardFactories=window.HFCardFactories||{};
window.HFCardFactories["NeonFrameForerunOrbit"]=function(){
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

  var __hf3 = HFNative;
  var React3 = __hf3.React;
  var useId = __hf3.React.useId;
  var AbsoluteFill = __hf3.AbsoluteFill;
  var useCurrentFrame2 = __hf3.getFrame;
  var interpolate = HFFrameMath.interpolate;
  var Easing = HFFrameMath.Easing;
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

  HFScene = NeonFrameForerunOrbit;
})();

const HFMediaMap={};
return {native:HFNative,component:HFScene,assets:HFMediaMap};
};
