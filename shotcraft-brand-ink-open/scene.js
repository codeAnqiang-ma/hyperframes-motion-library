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
  var AbsoluteFill = __hf2.AbsoluteFill;
  var interpolate = window.HFFrameMath.interpolate;
  var useCurrentFrame = __hf2.getFrame;
  var Easing = window.HFFrameMath.Easing;
  var BRAND_INK_OPEN_DURATION = 104;
  var SERIF = 'ui-serif, Georgia, "Times New Roman", serif';
  var MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
  var INK = "oklch(18% 0.006 82)";
  var AMBER = "oklch(52% 0.115 65)";
  var INK2 = "oklch(50% 0.006 82)";
  var WORDMARK = BRAND.name;
  var KICKER = PITCH.en.motto;
  var BrandInkOpen = () => {
    const frame = useCurrentFrame();
    const vDraw = interpolate(frame, [0, 9], [100, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.3, 0, 0.2, 1)
    });
    const hDraw = interpolate(frame, [8, 18], [100, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.linear
    });
    const crossFade = interpolate(frame, [24, 34], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const perChar = 0.7;
    const kickStart = 28;
    const kickChars = Math.floor(Math.max(0, frame - kickStart) / perChar);
    const kickDone = kickStart + KICKER.length * perChar;
    const cursorOn = (() => {
      if (frame < kickStart)
        return false;
      if (frame < kickDone)
        return true;
      if (frame > 95)
        return false;
      const b = frame - kickDone;
      return Math.floor(b / 2) % 2 === 0;
    })();
    const brandOut = interpolate(frame, [97, 104], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 0.5, 1)
    });
    const brandOpacity = 1 - brandOut;
    const groupY = -brandOut * 40;
    const groupScale = 1 - brandOut * 0.12;
    return __hf2.h(
      AbsoluteFill,
      { style: { backgroundColor: "#faf7f2", justifyContent: "center", alignItems: "center" } },
      __hf2.h(
        "div",
        { style: { textAlign: "center", opacity: brandOpacity, transform: `translateY(${groupY}px) scale(${groupScale})` } },
        __hf2.h(
          "svg",
          { width: 64, height: 64, viewBox: "0 0 64 64", style: { display: "block", margin: "0 auto 34px", opacity: crossFade } },
          __hf2.h("line", { x1: 32, y1: 2, x2: 32, y2: 62, stroke: AMBER, strokeWidth: 5, strokeLinecap: "round", pathLength: 100, strokeDasharray: 100, strokeDashoffset: vDraw }),
          __hf2.h("line", { x1: 2, y1: 32, x2: 62, y2: 32, stroke: AMBER, strokeWidth: 5, strokeLinecap: "round", pathLength: 100, strokeDasharray: 100, strokeDashoffset: hDraw })
        ),
        __hf2.h("div", { style: {
          fontFamily: SERIF,
          fontSize: 132,
          fontWeight: 600,
          color: INK,
          letterSpacing: "-0.01em",
          lineHeight: 1,
          whiteSpace: "pre",
          display: "inline-flex",
          alignItems: "flex-end"
        } }, WORDMARK.split("").map((ch, i) => {
          const delay = 10 + i * 3;
          const t = interpolate(frame, [delay, delay + 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.2, 0.7, 0.25, 1)
          });
          const glintCenter = delay + 12;
          const glint = interpolate(frame, [glintCenter - 4, glintCenter, glintCenter + 4], [0, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp"
          });
          return __hf2.h(
            "span",
            { key: i, style: {
              position: "relative",
              display: "inline-block",
              opacity: t,
              transform: `scale(${1.6 - 0.6 * t})`,
              transformOrigin: "center bottom",
              filter: `blur(${(1 - t) * 6}px)`
            } },
            ch === " " ? " " : ch,
            __hf2.h("span", { style: {
              position: "absolute",
              left: "50%",
              bottom: -6,
              transform: "translateX(-50%)",
              width: `${glint * 100}%`,
              height: 2,
              background: AMBER,
              opacity: glint,
              borderRadius: 2
            } })
          );
        })),
        __hf2.h(
          "div",
          { style: {
            fontFamily: MONO,
            fontSize: 26,
            letterSpacing: "0.14em",
            color: INK2,
            marginTop: 30,
            textTransform: "uppercase",
            height: 30,
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          } },
          __hf2.h("span", { style: { whiteSpace: "pre" } }, KICKER.slice(0, kickChars)),
          __hf2.h("span", { style: {
            display: "inline-block",
            width: 14,
            height: 24,
            marginLeft: 4,
            background: AMBER,
            opacity: cursorOn ? 0.85 : 0
          } })
        )
      )
    );
  };

  window.HFScene = BrandInkOpen;
})();
