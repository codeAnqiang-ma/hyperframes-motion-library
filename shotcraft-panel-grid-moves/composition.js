// Each call creates isolated frame state, layout caches and a scene function.
window.HFCardFactories=window.HFCardFactories||{};
window.HFCardFactories["ComicPanelSplit"]=function(){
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
  var velocity = (f, frame) => f(frame + 0.5) - f(frame - 0.5);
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

  var __hf2 = HFNative;
  var React2 = __hf2.React;
  var spring = HFFrameMath.spring;
  var useCurrentFrame2 = __hf2.getFrame;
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
  var COMIC_PANEL_SPLIT_DURATION = 156;
  var C = {
    ink: "#0b0607",
    // 墨（缝线边、旁白框描边）
    bg0: "#1c0c0f",
    bg1: "#0f0708",
    bg2: "#070304",
    // 带红相的墨黑舞台
    cream: "#f3eadb",
    // 纸芯 / 刻字 / 标题
    cream2: "#b9ab9a",
    cream3: "#6e625a",
    red: "#ff3346",
    // 朱砂红：红圈、对焦指示、标题一个词
    metal0: "#09090b",
    metal1: "#1b1b1f",
    metal2: "#34333a"
    // 阳极氧化黑铝
  };
  var SPLIT = 20;
  var BEAT = 4;
  var POP = 5;
  var CAP = 7;
  var HOLD0 = SPLIT + 2 * BEAT + POP + 2;
  var EXP0 = 64;
  var EXP_DUR = 16;
  var EXP1 = EXP0 + EXP_DUR;
  var TITLE = 82;
  var SLANT = 230;
  var B1 = 750;
  var B2 = 1405;
  var HALF = 9;
  var CAM_OPEN = { fx: -90, fy: 0, cx: 1040, cy: 560, s: 1.12 };
  var CAM1 = { fx: -90, fy: 0, cx: 360, cy: 590, s: 0.68 };
  var CAM2 = { fx: 0, fy: -240, cx: 1010, cy: 300, s: 2.3 };
  var CAM3 = { fx: 0, fy: 0, cx: 1640, cy: 540, s: 2.2 };
  var CAM_END = { fx: 0, fy: 0, cx: 1360, cy: 540, s: 2.45 };
  var camT = (c) => `translate(${(c.cx - c.s * c.fx).toFixed(2)} ${(c.cy - c.s * c.fy).toFixed(2)}) scale(${c.s.toFixed(4)})`;
  var expandAt = (f) => {
    if (f < EXP0)
      return 0;
    const pre = ramp(f, EXP0, 2, EASE.out);
    const go = ramp(f, EXP0 + 2, EXP_DUR - 2, EASE.snappy);
    return -0.03 * pre * (1 - go) + go;
  };
  var edgeAt = (f) => mix(B2 + 5, -SLANT - 40, expandAt(f));
  var cam3At = (f) => {
    const e = Math.max(0, expandAt(f));
    const hold = ramp(f, HOLD0, EXP0 - HOLD0, EASE.smooth);
    return {
      fx: 0,
      fy: 0,
      cy: 540,
      cx: mix(CAM3.cx, CAM_END.cx, e),
      s: mix(CAM3.s + hold * 0.06, CAM_END.s, e) * (1 + 0.015 * ramp(f, EXP1, 76, EASE.smooth))
    };
  };
  var cam3X = (f) => {
    const c = cam3At(f);
    return c.cx;
  };
  var apertureAt = (f) => ramp(f, HOLD0 - 2, 30, EASE.swift) * (1 - 0.55 * ramp(f, 100, 50, EASE.smooth));
  var focusAt = (f) => -18 + 26 * ramp(f, HOLD0 - 4, 30, EASE.swift);
  var R = 300;
  var DIST = ["0.3", "0.5", "0.7", "1", "2", "5", "∞"];
  var Lens = ({ id, tilt = 0, focus, aperture }) => {
    const th = tilt * Math.PI / 180;
    const cs = Math.cos(th);
    const len = 400 * Math.sin(th);
    const g = (n) => `${n}${id}`;
    const open = mix(128, 74, aperture);
    const blades = 11;
    const rot = aperture * 18;
    const poly = Array.from({ length: blades }, (_, i) => {
      const a = (i / blades * 360 + rot) * (Math.PI / 180);
      return [open * Math.cos(a), open * Math.sin(a)];
    });
    const holePath = poly.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("") + "Z";
    const ridges = [];
    if (tilt > 0) {
      for (let k = -84; k <= 84; k += 5) {
        const ph = k * Math.PI / 180;
        const y = R * Math.sin(ph);
        const xo = -R * cs * Math.cos(ph);
        ridges.push(__hf4.h("line", { key: k, x1: xo - len * 0.32, y1: y, x2: xo - len * 0.7, y2: y, stroke: k % 10 === 0 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.55)", strokeWidth: 2.2 }));
      }
    }
    const arc = (x) => `M${x},${-R} A${R * cs},${R} 0 0 0 ${x},${R}`;
    return __hf4.h(
      "g",
      null,
      __hf4.h(
        "defs",
        null,
        __hf4.h(
          "linearGradient",
          { id: g("side"), x1: "0", y1: -R, x2: "0", y2: R, gradientUnits: "userSpaceOnUse" },
          __hf4.h("stop", { offset: "0", stopColor: C.metal0 }),
          __hf4.h("stop", { offset: "0.16", stopColor: "#4a464e" }),
          __hf4.h("stop", { offset: "0.3", stopColor: C.metal1 }),
          __hf4.h("stop", { offset: "0.72", stopColor: C.metal0 }),
          __hf4.h("stop", { offset: "0.9", stopColor: "#3a1a1e" }),
          __hf4.h("stop", { offset: "1", stopColor: C.metal0 })
        ),
        __hf4.h(
          "radialGradient",
          { id: g("lip"), cx: "-0.25", cy: "-0.35", r: "1.2" },
          __hf4.h("stop", { offset: "0", stopColor: "#4b4950" }),
          __hf4.h("stop", { offset: "0.5", stopColor: C.metal1 }),
          __hf4.h("stop", { offset: "1", stopColor: C.metal0 })
        ),
        __hf4.h(
          "radialGradient",
          { id: g("glass"), cx: "0.42", cy: "0.4", r: "0.7" },
          __hf4.h("stop", { offset: "0", stopColor: "#1a1430" }),
          __hf4.h("stop", { offset: "0.55", stopColor: "#0a0a18" }),
          __hf4.h("stop", { offset: "1", stopColor: "#020206" })
        ),
        __hf4.h(
          "radialGradient",
          { id: g("deep"), cx: "0.5", cy: "0.5", r: "0.5" },
          __hf4.h("stop", { offset: "0", stopColor: "#2a0c1c" }),
          __hf4.h("stop", { offset: "0.6", stopColor: "#0c0612" }),
          __hf4.h("stop", { offset: "1", stopColor: "#040306" })
        ),
        __hf4.h(
          "filter",
          { id: g("soft"), x: "-50%", y: "-50%", width: "200%", height: "200%" },
          __hf4.h("feGaussianBlur", { stdDeviation: "5" })
        ),
        __hf4.h(
          "filter",
          { id: g("soft2"), x: "-50%", y: "-50%", width: "200%", height: "200%" },
          __hf4.h("feGaussianBlur", { stdDeviation: "12" })
        ),
        __hf4.h(
          "clipPath",
          { id: g("iris") },
          __hf4.h("circle", { r: 152 })
        ),
        __hf4.h("path", { id: g("name"), d: "M -186,0 A 186,186 0 1 1 186,0 A 186,186 0 1 1 -186,0" })
      ),
      tilt > 0 && __hf4.h(
        "g",
        null,
        __hf4.h("ellipse", { cx: -len, cy: 0, rx: R * cs, ry: R, fill: `url(#${g("side")})` }),
        __hf4.h("rect", { x: -len, y: -R, width: len, height: 2 * R, fill: `url(#${g("side")})` }),
        __hf4.h("ellipse", { cx: -len, cy: 0, rx: R * cs * 0.9, ry: R * 0.9, fill: "none", stroke: "rgba(0,0,0,0.6)", strokeWidth: 6 }),
        ridges,
        [0.3, 0.72, 0.84].map((t) => __hf4.h("path", { key: t, d: arc(-len * t), fill: "none", stroke: "rgba(0,0,0,0.7)", strokeWidth: 4, transform: `translate(${-R * cs * 0} 0)` })),
        __hf4.h("path", { d: arc(-len * 0.88), fill: "none", stroke: C.red, strokeWidth: 5 })
      ),
      __hf4.h(
        "g",
        { transform: `scale(${cs.toFixed(4)} 1)` },
        __hf4.h("circle", { r: R, fill: `url(#${g("lip")})` }),
        __hf4.h("circle", { r: R - 1, fill: "none", stroke: "rgba(255,255,255,0.14)", strokeWidth: 2 }),
        __hf4.h(
          "g",
          { transform: `rotate(${focus.toFixed(2)})` },
          __hf4.h("circle", { r: 275, fill: "none", stroke: "#141417", strokeWidth: 28 }),
          Array.from({ length: 120 }, (_, i) => __hf4.h("line", { key: i, x1: 0, y1: -288, x2: 0, y2: -263, stroke: i % 2 ? "rgba(0,0,0,0.75)" : "rgba(255,255,255,0.08)", strokeWidth: 3, transform: `rotate(${i * 3})` })),
          __hf4.h("circle", { r: 260, fill: "#101013" }),
          __hf4.h("circle", { r: 260, fill: "none", stroke: "rgba(255,255,255,0.1)", strokeWidth: 1.5 }),
          DIST.map((d, i) => {
            const a = -66 + i * 22;
            return __hf4.h(
              "g",
              { key: d, transform: `rotate(${a})` },
              __hf4.h("line", { x1: 0, y1: -259, x2: 0, y2: -251, stroke: C.cream, strokeWidth: 2.4 }),
              __hf4.h("text", { x: 0, y: -240, textAnchor: "middle", dominantBaseline: "central", fill: d === "∞" ? C.red : C.cream, style: { font: `650 ${d === "∞" ? 24 : 18}px ${FONT.sans}`, fontVariantNumeric: "tabular-nums" } }, d)
            );
          }),
          Array.from({ length: 13 }, (_, i) => __hf4.h("line", { key: `m${i}`, x1: 0, y1: -259, x2: 0, y2: -254, stroke: C.cream2, strokeWidth: 1.4, transform: `rotate(${-66 + i * 11 + 5.5})` }))
        ),
        __hf4.h("path", { d: "M -9,-300 L 9,-300 L 0,-287 Z", fill: C.red }),
        __hf4.h("circle", { r: 226, fill: "#0d0d10" }),
        __hf4.h("circle", { r: 223, fill: "none", stroke: C.red, strokeWidth: 5 }),
        __hf4.h("circle", { r: 219, fill: "#111014" }),
        __hf4.h(
          "text",
          { fill: C.cream2, style: { font: `600 15px ${FONT.sans}`, letterSpacing: "0.32em" } },
          __hf4.h("textPath", { href: `#${g("name")}`, startOffset: "2%" }, `${BRAND.name} 35mm 1:1.2 · BRAND LINE · YOUR LINE HERE · ${BRAND.name} 35mm 1:1.2`)
        ),
        __hf4.h("circle", { r: 170, fill: "#060508" }),
        __hf4.h("circle", { r: 164, fill: `url(#${g("glass")})` }),
        __hf4.h(
          "g",
          { clipPath: `url(#${g("iris")})` },
          __hf4.h("circle", { r: 152, fill: "#0b0a0e" }),
          poly.map((p, i) => {
            const q = poly[(i + 1) % blades];
            const a0 = Math.atan2(p[1], p[0]) + 1.05, a1 = Math.atan2(q[1], q[0]) + 1.05;
            const mid = (a0 + a1) / 2;
            const lit = 0.5 + 0.5 * Math.cos(mid - -2.3);
            const v = Math.round(10 + lit * 30);
            return __hf4.h("path", { key: i, d: `M${p[0]},${p[1]} L${q[0]},${q[1]} L${200 * Math.cos(a1)},${200 * Math.sin(a1)} L${200 * Math.cos(a0)},${200 * Math.sin(a0)} Z`, fill: `rgb(${v},${v - 2},${v + 4})`, stroke: "rgba(255,255,255,0.10)", strokeWidth: 1.4 });
          })
        ),
        __hf4.h("path", { d: holePath, fill: `url(#${g("deep")})` }),
        __hf4.h("circle", { r: open * 0.55, fill: "none", stroke: "rgba(255,80,120,0.22)", strokeWidth: 3 }),
        __hf4.h("circle", { r: open * 0.3, fill: "none", stroke: "rgba(120,255,200,0.16)", strokeWidth: 2 }),
        __hf4.h(
          "g",
          { filter: `url(#${g("soft")})` },
          __hf4.h("path", { d: "M -120,-60 A 135,135 0 0 1 20,-132", fill: "none", stroke: "rgba(255,70,170,0.55)", strokeWidth: 10, strokeLinecap: "round" }),
          __hf4.h("path", { d: "M 70,110 A 130,130 0 0 0 128,20", fill: "none", stroke: "rgba(90,255,190,0.4)", strokeWidth: 8, strokeLinecap: "round" })
        ),
        __hf4.h("path", { d: "M -98,-88 A 132,132 0 0 1 -30,-124", fill: "none", stroke: "rgba(255,255,255,0.75)", strokeWidth: 5, strokeLinecap: "round" }),
        __hf4.h("rect", { x: -40, y: -150, width: 120, height: 46, rx: 20, fill: "rgba(255,255,255,0.07)", transform: "rotate(28)", filter: `url(#${g("soft")})` }),
        __hf4.h("circle", { cx: -62, cy: -60, r: 9, fill: "rgba(255,255,255,0.7)", filter: `url(#${g("soft")})` }),
        __hf4.h("circle", { r: 164, fill: "none", stroke: "rgba(255,255,255,0.12)", strokeWidth: 2 })
      )
    );
  };
  var PanelBg = ({ lx, ly, k = 1 }) => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: `linear-gradient(180deg, ${C.bg0} 0%, ${C.bg1} 55%, ${C.bg2} 100%)` } },
    __hf4.h("div", { style: {
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse 46% 56% at ${lx}px ${ly}px, ${alpha(C.red, 0.34 * k)} 0%, ${alpha(C.red, 0.08 * k)} 45%, ${alpha(C.red, 0)} 75%)`
    } }),
    __hf4.h("div", { style: {
      position: "absolute",
      inset: 0,
      backgroundImage: `radial-gradient(circle, ${alpha(C.red, 0.5)} 1.7px, transparent 2.3px)`,
      backgroundSize: "13px 13px",
      WebkitMaskImage: `radial-gradient(ellipse 60% 70% at ${lx}px ${ly}px, rgba(0,0,0,0.0) 20%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0) 100%)`,
      maskImage: `radial-gradient(ellipse 60% 70% at ${lx}px ${ly}px, rgba(0,0,0,0.0) 20%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0) 100%)`,
      opacity: 0.6 * k
    } })
  );
  var Shot = ({ id, cam, tilt, focus, aperture }) => __hf4.h(
    "svg",
    { width: 1920, height: 1080, viewBox: "0 0 1920 1080", style: { position: "absolute", inset: 0 } },
    __hf4.h(
      "g",
      { transform: camT(cam) },
      __hf4.h("ellipse", { cx: tilt ? -120 : 0, cy: R + 40, rx: R * 1.3, ry: 50, fill: "rgba(0,0,0,0.6)", filter: "blur(20px)" }),
      __hf4.h(Lens, { id, tilt, focus, aperture })
    )
  );
  var Caption = ({ f, at, x, y, kicker, text, tilt, anchor = "left" }) => {
    if (f < at)
      return null;
    const p = ramp(f, at, 9, EASE.overshoot);
    return __hf4.h(
      "div",
      { style: {
        position: "absolute",
        top: y,
        [anchor]: x,
        transform: `rotate(${tilt}deg) scale(${mix(1.25, 1, p).toFixed(3)})`,
        transformOrigin: anchor === "left" ? "0% 0%" : "100% 0%",
        opacity: Math.min(1, ramp(f, at, 3, EASE.linear)),
        background: C.cream,
        border: `4px solid ${C.ink}`,
        boxShadow: `7px 7px 0 ${C.ink}`,
        padding: "14px 22px 16px"
      } },
      __hf4.h("div", { style: { ...type(22, 800, { caps: true }), color: C.red, letterSpacing: "0.16em" } }, kicker),
      __hf4.h("div", { style: { ...type(40, 850), color: C.ink, marginTop: 6, whiteSpace: "nowrap" } }, text)
    );
  };
  var SpeedLines = ({ f, at, cx, cy }) => {
    const t = (f - at) / 12;
    if (t < 0 || t > 1)
      return null;
    return __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", inset: 0, opacity: 1 - EASE.out(t) } }, Array.from({ length: 40 }, (_, i) => {
      const h = Math.sin(i * 91.7) * 43758.5;
      const r = h - Math.floor(h);
      const a = i / 40 * Math.PI * 2 + r * 0.1;
      const r0 = 470 + r * 160 + t * 120;
      return __hf4.h("line", { key: i, x1: cx + Math.cos(a) * r0, y1: cy + Math.sin(a) * r0, x2: cx + Math.cos(a) * 1300, y2: cy + Math.sin(a) * 1300, stroke: i % 3 ? C.cream : C.red, strokeWidth: 2 + r * 4, strokeOpacity: 0.5 });
    }));
  };
  var Headline = ({ f }) => __hf4.h(
    "div",
    { style: { position: "absolute", left: 120, top: 300, color: C.cream } },
    __hf4.h(
      "div",
      { style: { opacity: ramp(f, TITLE - 2, 10, EASE.out) } },
      __hf4.h(ShotcraftWordmark, { size: 30, markScale: 1.7, gap: 16, tone: "dark", color: C.cream })
    ),
    __hf4.h(
      "div",
      { style: { ...type(150, 850), marginTop: 26, lineHeight: 0.98 } },
      __hf4.h(TextReveal, { text: "Your\nline here.", by: "line", variant: "rise", start: TITLE, each: 20, gap: 6, unitStyle: (i) => i === 1 ? { color: C.cream } : {} })
    ),
    __hf4.h(
      "div",
      { style: { ...type(38, 500), color: C.cream2, marginTop: 34, maxWidth: 640 } },
      __hf4.h(TextReveal, { text: "Three angles, cut on the beat.", by: "word", variant: "blur", start: TITLE + 14, each: 14, gap: 3 })
    )
  );
  var ComicPanelSplit = () => {
    const f = useCurrentFrame3();
    const focus = focusAt(f);
    const aperture = apertureAt(f);
    if (f >= EXP1) {
      return __hf4.h(
        AbsoluteFill,
        { style: { background: C.bg2, overflow: "hidden" } },
        __hf4.h(PanelBg, { lx: CAM_END.cx, ly: 540 }),
        __hf4.h(Shot, { id: "end", cam: cam3At(f), focus, aperture }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(90deg, ${alpha(C.bg2, 0.92)} 0%, ${alpha(C.bg2, 0.6)} 34%, ${alpha(C.bg2, 0)} 52%)` } }),
        __hf4.h(Headline, { f }),
        __hf4.h(Vignette, { strength: 0.5, inner: 0.45, color: "#050102" }),
        __hf4.h(Grain, { opacity: 0.08, blend: "soft-light" })
      );
    }
    if (f < SPLIT) {
      const push = ramp(f, 0, SPLIT, EASE.linear);
      return __hf4.h(
        AbsoluteFill,
        { style: { background: C.bg2, overflow: "hidden" } },
        __hf4.h(PanelBg, { lx: 1100, ly: 520 }),
        __hf4.h(Shot, { id: "open", cam: { ...CAM_OPEN, s: CAM_OPEN.s * (1 + 0.04 * push) }, tilt: 38, focus, aperture }),
        __hf4.h(Vignette, { strength: 0.5, inner: 0.45, color: "#050102" }),
        __hf4.h(Grain, { opacity: 0.08, blend: "soft-light" })
      );
    }
    const hold = ramp(f, HOLD0, EXP0 - HOLD0, EASE.smooth);
    const e = edgeAt(f);
    const seamV = velocity(edgeAt, f);
    const contentV = velocity(cam3X, f);
    const cut = (k) => SPLIT + k * BEAT;
    const panels = [
      {
        clip: `polygon(0px 0px, ${B1 - HALF}px 0px, ${B1 - SLANT - HALF}px 1080px, 0px 1080px)`,
        ox: 330,
        bg: { lx: 380, ly: 560 },
        shot: __hf4.h(Shot, { id: "p1", cam: { ...CAM1, s: CAM1.s * (1 + 0.035 * hold) }, tilt: 38, focus, aperture })
      },
      {
        clip: `polygon(${B1 + HALF}px 0px, ${B2 - HALF}px 0px, ${B2 - SLANT - HALF}px 1080px, ${B1 - SLANT + HALF}px 1080px)`,
        ox: 962,
        bg: { lx: 1e3, ly: 900 },
        shot: __hf4.h(Shot, { id: "p2", cam: { ...CAM2, s: CAM2.s * (1 + 0.03 * hold) }, focus, aperture })
      },
      {
        clip: `polygon(${e + HALF}px 0px, 1920px 0px, 1920px 1080px, ${e - SLANT + HALF}px 1080px)`,
        ox: 1610,
        bg: { lx: 1640, ly: 540 },
        shot: __hf4.h(Shot, { id: "p3", cam: cam3At(f), focus, aperture })
      }
    ];
    const seam = (x, at, key) => {
      const d = ramp(f, at - 1, 3, EASE.out);
      if (d <= 0)
        return null;
      const y2 = -20 + 1120 * d;
      const x2 = x - SLANT * ((y2 + 20) / 1080);
      return __hf4.h(
        "g",
        { key },
        __hf4.h("line", { x1: x + 4, y1: -20, x2: x2 + 4, y2, stroke: "rgba(0,0,0,0.55)", strokeWidth: 34, filter: "url(#seamSoft)" }),
        __hf4.h("line", { x1: x, y1: -20, x2, y2, stroke: C.ink, strokeWidth: 2 * HALF + 2 }),
        __hf4.h("line", { x1: x, y1: -20, x2, y2, stroke: C.cream, strokeWidth: 2 * HALF - 7 })
      );
    };
    const capOut = 1 - ramp(f, EXP0 + 1, 6, EASE.exit);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: C.ink, overflow: "hidden" } },
      f < cut(2) + 2 && __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0 } },
        __hf4.h(PanelBg, { lx: 1100, ly: 520 }),
        __hf4.h(Shot, { id: "under", cam: { ...CAM_OPEN, s: CAM_OPEN.s * 1.04 }, tilt: 38, focus, aperture }),
        __hf4.h("div", { style: { position: "absolute", inset: 0, background: C.ink, opacity: 0.72 } })
      ),
      panels.map((p, i) => {
        if (f < cut(i))
          return null;
        const pop = ramp(f, cut(i), POP, EASE.snappy);
        const flash = 1 - ramp(f, cut(i), 4, EASE.out);
        return __hf4.h(
          "div",
          { key: i, style: {
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            clipPath: p.clip,
            zIndex: i === 2 ? 3 : 1,
            transform: `scale(${mix(1.07, 1, pop).toFixed(4)})`,
            transformOrigin: `${p.ox}px 540px`
          } },
          __hf4.h(PanelBg, { lx: p.bg.lx, ly: p.bg.ly }),
          i === 2 ? __hf4.h(SpeedBlur, { vx: contentV, amount: 0.14, max: 20 }, p.shot) : p.shot,
          i === 2 && __hf4.h(SpeedLines, { f, at: cut(2), cx: CAM3.cx, cy: 540 }),
          flash > 0.01 && __hf4.h("div", { style: { position: "absolute", inset: 0, background: C.cream, opacity: 0.55 * flash } }),
          i === 0 && __hf4.h(Caption, { f, at: cut(0) + CAP, x: 88, y: 96, kicker: "Shot 01 · Wide", text: "Brand line.", tilt: -2 }),
          i === 1 && __hf4.h(Caption, { f, at: cut(1) + CAP, x: 800, y: 810, kicker: "Shot 02 · Close", text: "0.3 m → ∞", tilt: 1.5 }),
          i === 2 && __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, opacity: capOut } },
            __hf4.h(Caption, { f, at: cut(2) + CAP, x: 92, y: 96, kicker: "Shot 03 · Macro", text: "f/1.2", tilt: -1.5, anchor: "right" })
          )
        );
      }),
      __hf4.h(
        "svg",
        { width: 1920, height: 1080, style: { position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" } },
        __hf4.h(
          "defs",
          null,
          __hf4.h(
            "filter",
            { id: "seamSoft", x: "-50%", y: "-10%", width: "200%", height: "120%" },
            __hf4.h("feGaussianBlur", { stdDeviation: "8" })
          )
        ),
        e > B1 + HALF && seam(B1, cut(1), "s1")
      ),
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" } },
        __hf4.h(
          SpeedBlur,
          { vx: seamV, amount: 0.1, max: 18 },
          __hf4.h("svg", { width: 1920, height: 1080, style: { position: "absolute", inset: 0, overflow: "visible" } }, f < EXP0 ? seam(B2, cut(2), "s2") : seam(e, cut(2), "s2"))
        )
      ),
      __hf4.h(Vignette, { strength: 0.5, inner: 0.45, color: "#050102", style: { zIndex: 7 } }),
      __hf4.h(Grain, { opacity: 0.08, blend: "soft-light", style: { zIndex: 8 } })
    );
  };

  HFScene = ComicPanelSplit;
})();

const HFMediaMap={};
return {native:HFNative,component:HFScene,assets:HFMediaMap};
};
