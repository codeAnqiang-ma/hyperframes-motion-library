// Each call creates isolated frame state, layout caches and a scene function.
window.HFCardFactories=window.HFCardFactories||{};
window.HFCardFactories["PaletteThemeRipple"]=function(){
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
  var rgbOf = (hex) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
  };
  var alpha = (hex, a) => `rgba(${rgbOf(hex)},${a})`;
  var springAt = (frame, start, opts = {}) => spring({ frame: frame - start, fps: 30, config: { damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 170, mass: opts.mass ?? 1 } });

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
  var useCurrentFrame3 = __hf4.getFrame;
  var PALETTE_THEME_RIPPLE_DURATION = 156;
  var DIM0 = 10;
  var PANEL_IN = 12;
  var TYPE_FRAMES = [24, 28, 31, 37];
  var ENTER = 46;
  var SQUASH = 48;
  var LINE = 52;
  var DOT = 56;
  var RIPPLE = 61;
  var RIPPLE_END = 95;
  var ORIGIN = { x: 960, y: 452 };
  var MAX_R = 1260;
  var QUERY = "dark";
  var LIGHT = {
    dark: false,
    bg: "#f1f2f4",
    side: "#e8eaed",
    surface: "#ffffff",
    chip: "#e3e6ea",
    line: "rgba(15,20,30,0.08)",
    ink: "#0f1217",
    ink2: "#5a616e",
    ink3: "#9aa1ad",
    accent: "#f2483a",
    bar: "rgba(248,249,250,0.92)"
  };
  var DARK = {
    dark: true,
    bg: "#0b0d10",
    side: "#08090b",
    surface: "#15181c",
    chip: "#1b1f24",
    line: "rgba(255,255,255,0.07)",
    ink: "#f3f4f6",
    ink2: "#939aa7",
    ink3: "#59606c",
    accent: "#ff5f48",
    bar: "rgba(16,18,22,0.94)"
  };
  var ArtLowTide = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "linear-gradient(180deg, #0f2747 0%, #1d5f74 58%, #e7a874 100%)" } },
    __hf4.h("div", { style: { position: "absolute", left: "30%", top: "30%", width: "40%", height: "40%", borderRadius: "50%", background: "radial-gradient(circle at 50% 40%, #ffe6bd, #f7b57a)", boxShadow: "0 0 40px rgba(255,200,140,0.6)" } }),
    __hf4.h("div", { style: { position: "absolute", left: 0, right: 0, top: "62%", bottom: 0, background: "repeating-linear-gradient(180deg, rgba(10,30,55,0.92) 0px, rgba(10,30,55,0.92) 7px, rgba(255,200,150,0.35) 7px, rgba(255,200,150,0.35) 9px)" } })
  );
  var ArtPaperMoons = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "#f1d8c2" } },
    __hf4.h("div", { style: { position: "absolute", left: "12%", top: "18%", width: "52%", height: "52%", borderRadius: "50%", background: "#e46a4e" } }),
    __hf4.h("div", { style: { position: "absolute", left: "36%", top: "34%", width: "52%", height: "52%", borderRadius: "50%", background: "#253a63", mixBlendMode: "multiply" } }),
    __hf4.h("div", { style: { position: "absolute", left: "58%", top: "12%", width: "22%", height: "22%", borderRadius: "50%", background: "#f4b23e" } })
  );
  var ArtNeonOrchard = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "linear-gradient(150deg, #ff2f7d 0%, #ff8a3a 100%)", overflow: "hidden" } },
    __hf4.h(
      "svg",
      { viewBox: "0 0 100 100", width: "100%", height: "100%", style: { position: "absolute", inset: 0 } },
      Array.from({ length: 9 }, (_, i) => __hf4.h("line", { key: `h${i}`, x1: 0, x2: 100, y1: 55 + i * i * 0.6, y2: 55 + i * i * 0.6, stroke: "rgba(255,255,255,0.45)", strokeWidth: 0.5 })),
      Array.from({ length: 11 }, (_, i) => __hf4.h("line", { key: `v${i}`, x1: 50, y1: 55, x2: -50 + i * 20, y2: 100, stroke: "rgba(255,255,255,0.45)", strokeWidth: 0.5 })),
      __hf4.h("circle", { cx: 50, cy: 38, r: 17, fill: "#ffe14d" }),
      [0, 1, 2, 3].map((i) => __hf4.h("rect", { key: i, x: 30, y: 40 + i * 4, width: 40, height: 1.6, fill: "#ff4f6e" }))
    )
  );
  var ArtStaticBloom = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, #2c5a3e, #142b1f)" } },
    __hf4.h(
      "svg",
      { viewBox: "0 0 100 100", width: "100%", height: "100%", style: { position: "absolute", inset: 0 } },
      Array.from({ length: 8 }, (_, i) => {
        const a = i / 8 * Math.PI * 2;
        return __hf4.h("circle", { key: i, cx: 50 + Math.cos(a) * 17, cy: 50 + Math.sin(a) * 17, r: 13, fill: "#9fe48c", opacity: 0.85, style: { mixBlendMode: "screen" } });
      }),
      __hf4.h("circle", { cx: 50, cy: 50, r: 9, fill: "#f4f8cc" })
    )
  );
  var ArtNightSwim = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "#060a14", overflow: "hidden" } },
    __hf4.h("div", { style: { position: "absolute", inset: "-20%", transform: "rotate(-28deg)", background: "repeating-linear-gradient(90deg, rgba(70,120,255,0.0) 0px, rgba(70,120,255,0.0) 16px, rgba(70,140,255,0.75) 16px, rgba(70,140,255,0.75) 22px)" } }),
    __hf4.h("div", { style: { position: "absolute", right: "16%", top: "14%", width: "16%", height: "16%", borderRadius: "50%", background: "#eef3ff", boxShadow: "0 0 24px rgba(220,230,255,0.8)" } })
  );
  var ArtGlassHarbor = () => __hf4.h(
    "div",
    { style: { position: "absolute", inset: 0, background: "linear-gradient(160deg, #19c3b4 0%, #2a3d9e 100%)" } },
    __hf4.h("svg", { viewBox: "0 0 100 100", width: "100%", height: "100%", style: { position: "absolute", inset: 0 } }, [14, 24, 34, 44].map((r) => __hf4.h("circle", { key: r, cx: 30, cy: 70, r, fill: "none", stroke: "rgba(255,255,255,0.4)", strokeWidth: 1.2 })))
  );
  var ALBUMS = [
    { t: "Horizon Push", a: "Camera · 2.5D", glow: "#f2a46e", Art: ArtLowTide },
    { t: "Ink Press", a: "Opening", glow: "#e46a4e", Art: ArtPaperMoons },
    { t: "Neon Marquee", a: "Outro", glow: "#ff5a6a", Art: ArtNeonOrchard },
    { t: "Glow Bloom", a: "Effects", glow: "#7ed67a", Art: ArtStaticBloom },
    { t: "Whip Pan", a: "Transition", glow: "#5c8cff", Art: ArtNightSwim }
  ];
  var ROW2 = [
    { Art: ArtNightSwim, hue: 140 },
    { Art: ArtStaticBloom, hue: -60 },
    { Art: ArtLowTide, hue: 40 },
    { Art: ArtNeonOrchard, hue: 160 },
    { Art: ArtPaperMoons, hue: 180 }
  ];
  var SIDE_W = 350;
  var MAIN_X = 430;
  var MAIN_W = 1920 - MAIN_X - 112;
  var TILE_GAP = 36;
  var TILE = (MAIN_W - TILE_GAP * 4) / 5;
  var ROW1_Y = 300;
  var ROW2_Y = ROW1_Y + TILE + 130;
  var BAR_H = 124;
  var Ic = ({ d, color, size = 28, w = 1.6 }) => __hf4.h("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", style: { display: "block", flex: "none" } }, d.map((p, i) => __hf4.h("path", { key: i, d: p, stroke: color, strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round" })));
  var I = {
    play: ["M5 3.5v9l7-4.5z"],
    grid: ["M2.5 2.5h4.5v4.5h-4.5z", "M9 2.5h4.5v4.5h-4.5z", "M2.5 9h4.5v4.5h-4.5z", "M9 9h4.5v4.5h-4.5z"],
    radio: ["M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z", "M4.8 4.8a4.5 4.5 0 0 0 0 6.4", "M11.2 4.8a4.5 4.5 0 0 1 0 6.4"],
    lib: ["M3 2.5v11", "M6 2.5v11", "M9 3l3.5 10"],
    sliders: ["M2.5 4.5h11", "M2.5 11.5h11", "M5.5 2.5v4", "M10.5 9.5v4"],
    list: ["M2.5 4h11", "M2.5 8h11", "M2.5 12h7"],
    moon: ["M13 9.6A5.5 5.5 0 1 1 6.4 3a4.4 4.4 0 0 0 6.6 6.6z"],
    half: ["M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z", "M8 2.5v11"],
    gear: ["M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1"],
    search: ["M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z", "m10.5 10.5 3 3"],
    prev: ["M4 3.5v9", "M12.5 3.5v9l-6.5-4.5z"],
    next: ["M12 3.5v9", "M3.5 3.5v9l6.5-4.5z"]
  };
  var App = ({ th, frame, artGlow }) => {
    const prog = 0.34 + frame * 9e-4;
    return __hf4.h(
      "div",
      { style: { position: "absolute", inset: 0, background: th.bg, fontFamily: FONT.sans, color: th.ink, overflow: "hidden" } },
      __hf4.h(
        "div",
        { style: { position: "absolute", left: 0, top: 0, bottom: 0, width: SIDE_W, background: th.side, borderRight: `1px solid ${th.line}`, padding: "64px 0 0 104px", boxSizing: "border-box" } },
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 14, marginBottom: 64 } },
          __hf4.h(ShotcraftMark, { size: 44, tone: th.dark ? "dark" : "light" }),
          __hf4.h("span", { style: { fontFamily: BRAND.font, fontSize: 34, fontWeight: 700, letterSpacing: "0.01em" } }, BRAND.short)
        ),
        [
          { l: "Home", i: I.play },
          { l: "Shot cards", i: I.grid },
          { l: "Workbench", i: I.sliders },
          { l: "Gallery", i: I.lib, on: true },
          { l: "Renders", i: I.list }
        ].map((n) => __hf4.h(
          "div",
          { key: n.l, style: {
            display: "flex",
            alignItems: "center",
            gap: 18,
            height: 64,
            marginLeft: -18,
            marginRight: 34,
            paddingLeft: 18,
            borderRadius: 14,
            background: n.on ? th.dark ? "rgba(255,255,255,0.06)" : "rgba(15,20,30,0.06)" : "transparent",
            color: n.on ? th.ink : th.ink2,
            fontSize: 28,
            fontWeight: n.on ? 650 : 500
          } },
          __hf4.h(Ic, { d: n.i, color: n.on ? th.accent : th.ink3 }),
          n.l
        ))
      ),
      __hf4.h("div", { style: { position: "absolute", left: MAIN_X, top: 70, fontSize: 112, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1 } }, "Gallery"),
      __hf4.h("div", { style: { position: "absolute", left: MAIN_X, top: 208, display: "flex", gap: 12 } }, ["All shots", "Camera", "Outro", "Made for you"].map((c, i) => __hf4.h("div", { key: c, style: {
        padding: "10px 24px",
        borderRadius: 999,
        fontSize: 26,
        fontWeight: i === 0 ? 650 : 500,
        background: i === 0 ? th.ink : th.chip,
        color: i === 0 ? th.bg : th.ink2
      } }, c))),
      __hf4.h("div", { style: { position: "absolute", right: 112, top: 222, fontSize: 26, color: th.ink3, fontWeight: 500 } }, "1080p · 30fps · sorted by recent"),
      ALBUMS.map((al, i) => {
        const x = MAIN_X + i * (TILE + TILE_GAP);
        return __hf4.h(
          React4.Fragment,
          { key: al.t },
          th.dark && __hf4.h("div", { style: {
            position: "absolute",
            left: x - 90,
            top: ROW1_Y - 30,
            width: TILE + 180,
            height: TILE + 170,
            background: `radial-gradient(ellipse 50% 50% at 50% 55%, ${alpha(al.glow, 0.5 * artGlow)} 0%, ${alpha(al.glow, 0)} 70%)`
          } }),
          __hf4.h(
            "div",
            { style: {
              position: "absolute",
              left: x,
              top: ROW1_Y,
              width: TILE,
              height: TILE,
              borderRadius: 18,
              overflow: "hidden",
              boxShadow: th.dark ? "inset 0 0 0 1px rgba(255,255,255,0.08), 0 20px 40px -18px rgba(0,0,0,0.9)" : "0 1px 2px rgba(15,20,30,0.08), 0 18px 36px -18px rgba(15,20,30,0.35)"
            } },
            __hf4.h(al.Art, null)
          ),
          __hf4.h("div", { style: { position: "absolute", left: x, top: ROW1_Y + TILE + 22, fontSize: 30, fontWeight: 650, letterSpacing: "-0.02em" } }, al.t),
          __hf4.h("div", { style: { position: "absolute", left: x, top: ROW1_Y + TILE + 62, fontSize: 25, color: th.ink2 } }, al.a)
        );
      }),
      ROW2.map((r, i) => __hf4.h(
        "div",
        { key: i, style: {
          position: "absolute",
          left: MAIN_X + i * (TILE + TILE_GAP),
          top: ROW2_Y,
          width: TILE,
          height: TILE,
          borderRadius: 18,
          overflow: "hidden",
          filter: `hue-rotate(${r.hue}deg) saturate(0.85)`
        } },
        __hf4.h(r.Art, null)
      )),
      __hf4.h(
        "div",
        { style: {
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: BAR_H,
          background: th.bar,
          borderTop: `1px solid ${th.line}`,
          display: "flex",
          alignItems: "center",
          padding: "0 104px 0 104px",
          boxSizing: "border-box",
          boxShadow: th.dark ? "0 -20px 40px rgba(0,0,0,0.5)" : "0 -16px 40px rgba(15,20,30,0.06)"
        } },
        __hf4.h(
          "div",
          { style: { position: "relative", width: 76, height: 76, borderRadius: 12, overflow: "hidden", flex: "none" } },
          __hf4.h(ArtGlassHarbor, null)
        ),
        __hf4.h(
          "div",
          { style: { marginLeft: 22, width: 330 } },
          __hf4.h("div", { style: { fontSize: 28, fontWeight: 650, letterSpacing: "-0.02em" } }, "Launch Film"),
          __hf4.h("div", { style: { fontSize: 23, color: th.ink2, marginTop: 4 } }, "Preview · Shot 04")
        ),
        __hf4.h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 34, marginLeft: 120 } },
          __hf4.h(Ic, { d: I.prev, color: th.ink2, size: 30, w: 1.8 }),
          __hf4.h(
            "div",
            { style: { width: 66, height: 66, borderRadius: 33, background: th.ink, display: "flex", alignItems: "center", justifyContent: "center" } },
            __hf4.h(
              "svg",
              { width: 26, height: 26, viewBox: "0 0 16 16" },
              __hf4.h("rect", { x: 4, y: 3, width: 2.6, height: 10, rx: 1, fill: th.bg }),
              __hf4.h("rect", { x: 9.4, y: 3, width: 2.6, height: 10, rx: 1, fill: th.bg })
            )
          ),
          __hf4.h(Ic, { d: I.next, color: th.ink2, size: 30, w: 1.8 })
        ),
        __hf4.h(
          "div",
          { style: { marginLeft: 70, flex: 1, display: "flex", alignItems: "center", gap: 20, fontSize: 22, color: th.ink3, fontVariantNumeric: "tabular-nums" } },
          __hf4.h("span", null, `0:${String(Math.floor(22 + frame / 30)).padStart(2, "0")}`),
          __hf4.h(
            "div",
            { style: { position: "relative", flex: 1, height: 6, borderRadius: 3, background: th.chip } },
            __hf4.h("div", { style: { position: "absolute", left: 0, top: 0, bottom: 0, width: `${prog * 100}%`, borderRadius: 3, background: th.accent, boxShadow: th.dark ? `0 0 12px ${alpha(th.accent, 0.6)}` : "none" } })
          ),
          __hf4.h("span", { style: { marginRight: 4 } }, "0:48")
        )
      )
    );
  };
  var Kbd = ({ children, on = 0, press = 0 }) => __hf4.h("span", { style: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 40,
    height: 40,
    padding: "0 10px",
    boxSizing: "border-box",
    borderRadius: 9,
    fontSize: 21,
    fontWeight: 600,
    color: on > 0.5 ? "#ffffff" : "#7a818d",
    background: on > 0.5 ? "rgba(255,255,255,0.22)" : "#eef0f3",
    boxShadow: on > 0.5 ? `inset 0 ${-2 + press * 2}px 0 rgba(0,0,0,0.18)` : "inset 0 -2px 0 rgba(15,20,30,0.08), inset 0 0 0 1px rgba(15,20,30,0.06)",
    transform: `translateY(${(press * 2).toFixed(2)}px)`
  } }, children);
  var RIPPLE_EASE = bezier(0.2, 0.55, 0.3, 1);
  var PaletteThemeRipple = () => {
    const f = useCurrentFrame3();
    const dim = ramp(f, DIM0, 8, EASE.out) * (1 - ramp(f, SQUASH, DOT - SQUASH, EASE.swift));
    const drop = f < PANEL_IN ? 0 : springAt(f, PANEL_IN, { damping: 17, stiffness: 190 });
    const sy = f < SQUASH ? 1 : mix(1, 0.012, ramp(f, SQUASH, LINE - SQUASH, EASE.exit));
    const sx = f < LINE ? 1 : mix(1, 8e-3, ramp(f, LINE, DOT - LINE, EASE.exit));
    const collapsing = f >= SQUASH;
    const contentO = 1 - ramp(f, SQUASH, 3, EASE.linear);
    const glare = ramp(f, SQUASH, LINE - SQUASH, EASE.linear);
    const panelMounted = f >= PANEL_IN && f < DOT;
    const typed = TYPE_FRAMES.filter((t) => f >= t).length;
    const charIn = (i) => ramp(f, TYPE_FRAMES[i], 4, EASE.snappy);
    const selT = ramp(f, TYPE_FRAMES[3], 5, EASE.out);
    const enterPress = ramp(f, ENTER, 2, EASE.linear) * (1 - ramp(f, ENTER + 2, 4, EASE.out));
    const caretOn = f < TYPE_FRAMES[3] + 2 ? true : Math.floor((f - TYPE_FRAMES[3]) / 8) % 2 === 1 ? false : true;
    const dotOn = f >= LINE + 2 && f < RIPPLE + 4;
    const dotA = f < DOT ? ramp(f, LINE + 2, DOT - LINE - 2, EASE.linear) : 1 - ramp(f, RIPPLE, 4, EASE.linear);
    const dotPulse = 1 + 0.18 * Math.sin(Math.max(0, f - DOT) * 0.9) * (f >= DOT && f < RIPPLE ? 1 : 0);
    const rAt = (fr, start) => mix(6, MAX_R, ramp(fr, start, RIPPLE_END - RIPPLE, RIPPLE_EASE));
    const r = rAt(f, RIPPLE);
    const r2 = rAt(f, RIPPLE + 4) * 0.96;
    const rippling = f >= RIPPLE && f < RIPPLE_END;
    const darkOn = f >= RIPPLE;
    const done = f >= RIPPLE_END;
    const ringO = 1 - ramp(f, RIPPLE + 6, RIPPLE_END - RIPPLE - 6, EASE.out);
    const darkScale = mix(1.035, 1, ramp(f, RIPPLE, 26, EASE.snappy));
    const artGlow = ramp(f, RIPPLE_END, 17, EASE.out);
    const push = ramp(f, PANEL_IN, ENTER - PANEL_IN, EASE.swift);
    const exhale = ramp(f, RIPPLE, 30, EASE.smooth);
    const holdPush = ramp(f, RIPPLE_END, PALETTE_THEME_RIPPLE_DURATION - RIPPLE_END, EASE.swift);
    const z = 1 + 0.03 * push * (1 - exhale) + 0.012 * holdPush;
    const rows = [
      { icon: I.moon, label: "Switch to dark appearance", hint: "⇧⌘D" },
      { icon: I.half, label: "Match system appearance", hint: "Theme" },
      { icon: I.gear, label: "Appearance settings…", hint: "Settings" }
    ];
    const label0 = (txt) => {
      const at = txt.indexOf(QUERY);
      return __hf4.h(
        __hf4.Fragment,
        null,
        txt.slice(0, at),
        QUERY.split("").map((c, i) => __hf4.h("span", { key: i, style: { fontWeight: i < typed ? 750 : 500, color: i < typed ? selT > 0.5 ? "#ffffff" : "#0f1217" : void 0 } }, c)),
        txt.slice(at + QUERY.length)
      );
    };
    const PW = 980;
    const PH = 420;
    const panelY = mix(-46, 0, drop);
    const panelS = mix(0.94, 1, drop);
    return __hf4.h(
      AbsoluteFill,
      { style: { background: DARK.bg, overflow: "hidden" } },
      __hf4.h(
        "div",
        { style: { position: "absolute", inset: 0, transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`, transform: `scale(${z.toFixed(4)})` } },
        !done && __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, filter: dim > 0.01 ? `blur(${(dim * 7).toFixed(2)}px) saturate(${(1 - 0.25 * dim).toFixed(3)})` : void 0 } },
          __hf4.h(App, { th: LIGHT, frame: f, artGlow: 0 }),
          __hf4.h("div", { style: { position: "absolute", inset: 0, opacity: dim, background: "radial-gradient(ellipse 70% 70% at 50% 42%, rgba(18,22,32,0.30) 0%, rgba(12,14,22,0.55) 100%)" } })
        ),
        darkOn && __hf4.h(
          "div",
          { style: { position: "absolute", inset: 0, clipPath: done ? void 0 : `circle(${r.toFixed(1)}px at ${ORIGIN.x}px ${ORIGIN.y}px)` } },
          __hf4.h(
            "div",
            { style: { position: "absolute", inset: 0, transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`, transform: darkScale !== 1 ? `scale(${darkScale.toFixed(4)})` : void 0 } },
            __hf4.h(App, { th: DARK, frame: f, artGlow })
          )
        ),
        rippling && __hf4.h(
          __hf4.Fragment,
          null,
          __hf4.h("div", { style: {
            position: "absolute",
            left: ORIGIN.x - r2,
            top: ORIGIN.y - r2,
            width: r2 * 2,
            height: r2 * 2,
            borderRadius: "50%",
            boxSizing: "border-box",
            border: "1.5px solid rgba(255,190,170,0.5)",
            opacity: ringO * 0.6
          } }),
          __hf4.h("div", { style: {
            position: "absolute",
            left: ORIGIN.x - r,
            top: ORIGIN.y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            boxSizing: "border-box",
            border: "3px solid rgba(255,246,240,0.95)",
            opacity: ringO,
            boxShadow: `0 0 34px 6px ${alpha(DARK.accent, 0.55)}, 0 0 90px 20px ${alpha(DARK.accent, 0.22)}, inset 0 0 30px rgba(255,255,255,0.3)`
          } })
        ),
        dotOn && __hf4.h(
          __hf4.Fragment,
          null,
          __hf4.h("div", { style: {
            position: "absolute",
            left: ORIGIN.x - 420,
            top: ORIGIN.y - 3,
            width: 840,
            height: 6,
            borderRadius: 3,
            opacity: dotA * 0.8,
            background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, ${alpha(DARK.accent, 0.5)} 30%, rgba(255,250,245,0.95) 50%, ${alpha(DARK.accent, 0.5)} 70%, rgba(255,255,255,0) 100%)`,
            transform: `scaleX(${(0.4 + 0.6 * (1 - ramp(f, DOT, RIPPLE - DOT + 4, EASE.out))).toFixed(3)})`,
            filter: "blur(1.5px)"
          } }),
          __hf4.h("div", { style: {
            position: "absolute",
            left: ORIGIN.x - 13,
            top: ORIGIN.y - 13,
            width: 26,
            height: 26,
            borderRadius: 13,
            background: "#ffffff",
            opacity: dotA,
            transform: `scale(${dotPulse.toFixed(3)})`,
            boxShadow: `0 0 0 5px rgba(255,255,255,0.35), 0 0 36px 14px ${alpha(DARK.accent, 0.75)}, 0 0 120px 40px rgba(255,255,255,0.4)`
          } })
        ),
        panelMounted && __hf4.h(
          "div",
          { style: {
            position: "absolute",
            left: ORIGIN.x - PW / 2,
            top: ORIGIN.y - PH / 2 + (collapsing ? 0 : panelY),
            width: PW,
            height: PH,
            transformOrigin: "50% 50%",
            transform: `scale(${(collapsing ? sx : panelS).toFixed(4)}, ${(collapsing ? sy : panelS).toFixed(4)})`,
            opacity: ramp(f, PANEL_IN, 4, EASE.linear),
            borderRadius: collapsing ? 22 * Math.min(1, sy * 6) : 22,
            overflow: "hidden",
            background: collapsing ? `rgba(${Math.round(mix(255, 255, glare))},${Math.round(mix(255, 250, glare))},${Math.round(mix(255, 246, glare))},1)` : "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(250,251,252,0.97))",
            boxShadow: collapsing ? `0 0 ${(30 + 60 * glare).toFixed(1)}px ${(6 + 10 * glare).toFixed(1)}px rgba(255,255,255,${(0.4 + 0.4 * glare).toFixed(3)}), 0 0 120px 20px ${alpha(DARK.accent, 0.35 * glare)}` : "inset 0 1px 0 #ffffff, 0 0 0 1px rgba(15,20,30,0.08), 0 50px 100px -30px rgba(6,8,14,0.6), 0 18px 40px -12px rgba(6,8,14,0.35)",
            fontFamily: FONT.sans,
            color: "#0f1217"
          } },
          __hf4.h(
            "div",
            { style: { opacity: contentO } },
            __hf4.h(
              "div",
              { style: { height: 104, display: "flex", alignItems: "center", gap: 22, padding: "0 34px", borderBottom: "1px solid rgba(15,20,30,0.07)" } },
              __hf4.h(Ic, { d: I.search, color: "#9aa1ad", size: 34, w: 1.7 }),
              __hf4.h(
                "div",
                { style: { display: "flex", alignItems: "center", fontSize: 46, fontWeight: 550, letterSpacing: "-0.025em" } },
                QUERY.split("").map((c, i) => __hf4.h("span", { key: i, style: {
                  display: f >= TYPE_FRAMES[i] ? "inline-block" : "none",
                  opacity: charIn(i),
                  transform: `translateY(${((1 - charIn(i)) * 10).toFixed(2)}px)`
                } }, c)),
                __hf4.h("span", { style: { width: 3, height: 50, marginLeft: 3, borderRadius: 2, background: LIGHT.accent, opacity: caretOn ? 1 : 0 } }),
                typed === 0 && __hf4.h("span", { style: { color: "#a7adb8", marginLeft: 10, fontWeight: 450 } }, "Search commands…")
              ),
              __hf4.h(
                "span",
                { style: { marginLeft: "auto" } },
                __hf4.h(Kbd, null, "esc")
              )
            ),
            __hf4.h("div", { style: { padding: "14px 16px", display: "flex", flexDirection: "column", gap: 6 } }, rows.map((row, i) => {
              const on = i === 0 ? selT : 0;
              const dimRow = i === 0 ? 0 : 0.4 * Math.min(1, typed / 4);
              return __hf4.h(
                "div",
                { key: i, style: {
                  position: "relative",
                  height: 82,
                  borderRadius: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "0 20px",
                  background: on > 0 ? `rgba(242,72,58,${(on * (0.94 + 0.06 * enterPress)).toFixed(3)})` : "transparent",
                  boxShadow: on > 0.5 ? `0 10px 24px -10px ${alpha(LIGHT.accent, 0.7)}${enterPress > 0 ? `, 0 0 0 ${(4 * enterPress).toFixed(1)}px ${alpha(LIGHT.accent, 0.25)}` : ""}` : "none",
                  color: on > 0.5 ? "#ffffff" : "#262b33",
                  opacity: 1 - dimRow,
                  fontSize: 32,
                  fontWeight: 520,
                  letterSpacing: "-0.015em"
                } },
                __hf4.h(
                  "div",
                  { style: {
                    width: 50,
                    height: 50,
                    borderRadius: 13,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: "none",
                    background: on > 0.5 ? "rgba(255,255,255,0.2)" : "#eef0f3"
                  } },
                  __hf4.h(Ic, { d: row.icon, color: on > 0.5 ? "#ffffff" : "#5a616e", size: 28, w: 1.7 })
                ),
                __hf4.h("span", null, i === 0 ? label0(row.label) : row.label),
                __hf4.h("span", { style: { marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" } }, i === 0 ? __hf4.h(
                  __hf4.Fragment,
                  null,
                  __hf4.h(Kbd, { on }, "⇧⌘D"),
                  __hf4.h(Kbd, { on, press: enterPress }, "↵")
                ) : __hf4.h("span", { style: { fontSize: 23, color: "#9aa1ad" } }, row.hint))
              );
            })),
            __hf4.h(
              "div",
              { style: { position: "absolute", left: 0, right: 0, bottom: 0, height: 52, borderTop: "1px solid rgba(15,20,30,0.06)", background: "#f7f8f9", display: "flex", alignItems: "center", padding: "0 34px", gap: 26, fontSize: 21, color: "#9aa1ad" } },
              __hf4.h("span", null, "↑↓ Navigate"),
              __hf4.h("span", null, "↵ Run"),
              __hf4.h("span", { style: { marginLeft: "auto" } }, "Brand Commands")
            )
          )
        )
      ),
      __hf4.h(Vignette, { strength: mix(0.12, 0.42, ramp(f, RIPPLE, 24, EASE.out)), color: "#06080c", inner: 0.5 }),
      __hf4.h(Grain, { opacity: 0.05, blend: "overlay" })
    );
  };

  HFScene = PaletteThemeRipple;
})();

const HFMediaMap={};
return {native:HFNative,component:HFScene,assets:HFMediaMap};
};
