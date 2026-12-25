# HyperFrames 动效特效库

一套可以直接用在 HyperFrames 视频工程里的动效特效，共 156 个，全部改写自开源项目 video-shotcraft。每个特效一个文件夹，单独就能预览，也能整个复制进自己的工程，换文字、换素材、换配色后使用。

## 每个特效文件夹里有什么

● `template.json`：说明书。写着特效的名字、一句话描述（画面里发生了什么动作）、类别、什么时候用、什么时候别用、能换什么、时长、结束时停在什么状态。
● `index.html`：动画本体（以 `template.json` 的 `entry` 为准）。
● `sheet.jpg`：联系图，每秒一帧、标着时间，不用播放就能看出这个特效做了什么。
● `thumbnail.jpg`：缩略图。
● `assets/`：特效用到的图片和字体。
● `source-info.json`：上游项目、上游文件、提交号和改动说明。
● `SHOTCRAFT-LICENSE.txt`：上游项目的许可证原文。

## 类别

特效覆盖宣传片常用的镜头语法：开场与品牌、运镜与空间、转场、文字入场、界面登场与陈列、交互演示、数据与指标、光效与强调、节奏与蒙太奇、结尾。每个特效的类别写在 `template.json` 的 `category` 里。

## 怎么用

1. 打开 `sheet.jpg` 或用浏览器打开特效的 `index.html`，看动作是不是想要的。
2. 读 `template.json` 的「什么时候用」「什么时候别用」和能换的内容。
3. 把整个特效文件夹复制进自己的 HyperFrames 工程，改文字和配色，在根工程里挂载。
4. 给 AI 用时，可以直接说「从特效库里找一个能表达某某动作的特效，看它的联系图和说明书，改成我的内容」。

## 来源与许可

● 上游项目：[Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)，许可证 Apache License 2.0，版权声明 `Copyright 2026 Wei Yihao`。
● 上游的镜头是用 Remotion（React）写的。本库把每个镜头改写成 HyperFrames 合成：保留原镜头的动作和数值，JSX 改成原生 DOM，用暂停的 GSAP 时间轴按帧驱动，不再依赖 Remotion 的播放器和渲染器。
● 插值、弹簧、缓动和颜色这几个数值函数（`assets/frame-math.js`）由本库独立编写，不包含 Remotion 的代码。
● 每个特效里的 `gsap.min.js` 是 GSAP 的文件，使用 GSAP 自己的许可证，版权声明在文件开头。
● 本库采用 Apache License 2.0，见 `LICENSE`。
● 每个文件夹里保留了上游许可证原文 `SHOTCRAFT-LICENSE.txt`；`source-info.json` 记录了上游文件路径、提交号和改动说明（例如上游的品牌标志、字标和文案已换成中性占位）。
