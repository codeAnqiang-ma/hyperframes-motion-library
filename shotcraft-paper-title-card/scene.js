(() => {
  var __hf = window.HFNative;
  var React = __hf.React;
  var AbsoluteFill = __hf.AbsoluteFill;
  var interpolate = window.HFFrameMath.interpolate;
  var useCurrentFrame = __hf.getFrame;
  var Easing = window.HFFrameMath.Easing;
  var PAPER_TITLE_CARD_DURATION = 55;
  var SERIF = 'ui-serif, Georgia, "Times New Roman", serif';
  var MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
  var WORDS = [
    { text: "Direct" },
    { text: "the" },
    { text: "film.", br: true },
    { text: "Let" },
    { text: "the" },
    { text: "agent" },
    { text: "shoot", accent: true },
    { text: "it." }
  ];
  var SUB = "shots rendered today";
  var SUB_DIGITS = "12";
  var DIGITS = "0123456789";
  var DigitColumn = ({ ch, delay, lineH, color }) => {
    const frame = useCurrentFrame();
    if (ch < "0" || ch > "9") {
      return __hf.h("span", { style: { fontSize: 26, lineHeight: `${lineH}px`, color } }, ch);
    }
    const target = DIGITS.indexOf(ch);
    const t = interpolate(frame, [delay, delay + 22], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0.8, 0.25, 1)
    });
    const offset = (10 + target) * t * lineH;
    return __hf.h(
      "span",
      { style: { display: "inline-block", height: lineH } },
      __hf.h("span", { style: { display: "block", transform: `translateY(${-offset}px)` } }, (DIGITS + DIGITS).split("").map((d, j) => __hf.h("span", { key: j, style: {
        display: "block",
        fontSize: 26,
        lineHeight: `${lineH}px`,
        color,
        fontVariantNumeric: "tabular-nums"
      } }, d)))
    );
  };
  var DigitRoll = ({ value, delay, color }) => {
    const lineH = 26 * 1.15;
    return __hf.h("span", { style: { display: "inline-flex", overflow: "hidden", height: lineH, verticalAlign: "bottom" } }, value.split("").map((c, i) => __hf.h(DigitColumn, { key: i, ch: c, delay: delay + i * 4, lineH, color })));
  };
  var PaperTitleCard = () => {
    const frame = useCurrentFrame();
    const duration = PAPER_TITLE_CARD_DURATION;
    const fadeOut = interpolate(frame, [duration - 8, duration], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const underline = interpolate(frame, [16, 34], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.3, 0, 0.2, 1)
    });
    const subT = interpolate(frame, [10, 22], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    return __hf.h(
      AbsoluteFill,
      { style: {
        backgroundColor: "oklch(97.5% 0.008 82)",
        justifyContent: "center",
        alignItems: "center",
        opacity: fadeOut,
        backgroundImage: "radial-gradient(1100px 750px at 50% 42%, oklch(99.3% 0.014 88 / 0.85), transparent 65%)"
      } },
      __hf.h(
        "div",
        { style: { textAlign: "center", maxWidth: 1500 } },
        __hf.h("div", { style: {
          fontFamily: SERIF,
          fontSize: 116,
          fontWeight: 600,
          lineHeight: 1.14,
          color: "oklch(18% 0.006 82)",
          letterSpacing: "-0.012em",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: "0.26em"
        } }, WORDS.map((w, i) => {
          const delay = 4 + i * 4;
          const t = interpolate(frame, [delay, delay + 9], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.2, 0.75, 0.3, 1)
          });
          return __hf.h(
            React.Fragment,
            { key: i },
            __hf.h("span", { style: {
              opacity: t,
              transform: `scale(${1.28 - 0.28 * t})`,
              filter: `blur(${(1 - t) * 7}px)`,
              display: "inline-block",
              fontStyle: w.accent ? "italic" : "normal",
              color: w.accent ? "oklch(52% 0.115 65)" : void 0
            } }, w.text),
            w.br && __hf.h("span", { style: { flexBasis: "100%", height: 0 } })
          );
        })),
        __hf.h("div", { style: {
          height: 6,
          width: 220,
          margin: "38px auto 0",
          borderRadius: 3,
          background: "oklch(52% 0.115 65)",
          transform: `scaleX(${underline})`
        } }),
        __hf.h(
          "div",
          { style: {
            fontFamily: MONO,
            fontSize: 26,
            letterSpacing: "0.12em",
            color: "oklch(50% 0.006 82)",
            marginTop: 34,
            opacity: subT,
            textTransform: "uppercase",
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            gap: "0.5em"
          } },
          __hf.h(DigitRoll, { value: SUB_DIGITS, delay: 12, color: "oklch(52% 0.115 65)" }),
          __hf.h("span", null, SUB)
        )
      )
    );
  };

  window.HFScene = PaperTitleCard;
})();
