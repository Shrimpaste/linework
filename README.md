# Linework

[在线体验](https://shrimpaste.github.io/linework/) · [Studio](https://shrimpaste.github.io/linework/#studio) · [下载 React 套件](https://shrimpaste.github.io/linework/linework.zip) · [六款动画 SVG](https://shrimpaste.github.io/linework/linework-loaders.zip) · [单文件版](https://shrimpaste.github.io/linework/Linework.html)

18 个手绘 React 组件、一个可编辑的 SVG 画板，以及组件源码浏览器。页面静音，默认配色为 Clay。线条用五组独立轮廓循环重描，文字和布局保持静止。设计参照、发布片取样位置和具体取舍见[调研记录](docs/research.md)。

## 本地运行

本项目用 Node.js 24.13 和 npm 验证。以下命令在项目根目录的 PowerShell 中运行。macOS 和 Linux 可将 `npm.cmd` 写成 `npm`。

```powershell
npm.cmd ci
npm.cmd run dev -- --port 5173 --strictPort
```

启动后访问 [本地预览](http://127.0.0.1:5173/)。下表中的链接直接打开线上示例。

| 页面 | 可以试的操作 |
| --- | --- |
| [Components](https://shrimpaste.github.io/linework/#components) | 直接操作控件。点击图版下的名称查看 React 示例，点击 React 跳到对应的源码文件。 |
| [Studio](https://shrimpaste.github.io/linework/#studio) | 展开 Layers → Loop → Curve 03，移动节点，拖动 Split 分隔线对照同一笔画的墨线和像素。 |
| [Source](https://shrimpaste.github.io/linework/#source) | 试试 `ls src/examples`、`open pen.ts`、`preview slider` 和 `help`。控制台只读取组件包中的内容，不执行系统命令。 |
| [About](https://shrimpaste.github.io/linework/#about) | 查看沸腾线原理、套件使用方式和参考来源。浏览器后退可返回原页面和源码文件。 |

页眉色样可切换 Clay、Pine 和 Indigo。用 `?ink=clay#studio` 这样的地址分享指定配色。Line boil 可暂停或选取 2、4、6、8、12、16 fps。启用系统的“减少动态效果”后，页面默认停止重描并取消界面过渡。

## 组件款式

![放射、圆环、墨点、波线、轨道和像素六款 Loader](docs/loaders.gif)

[Loader](https://shrimpaste.github.io/linework/?ink=clay#components/loader) 图版底部有六幅小图。点击切换，或用 Tab 聚焦后按左右方向键选择。

点中央图形暂停或继续。左右拖动图形，或在图形上按左右方向键，逐帧检查笔画。点图版下方的 **Loader** 可调整全站帧率、复制当前款式的 React 示例，或按当前配色和帧率下载完整动画 SVG。

Button、Switch、Slider、Favorite、Progress 各有三款。切换款式保留当前值。也可以在 Source 控制台用 `preview loader orbit` 预览轨道，或用 `open slider ruler` 打开刻度尺的示例代码。

![按钮、开关、滑杆的三种画法与交互](docs/controls.gif)

## Studio

在 Pencil、Orbit、Ridge 和空白画布间切换。每张画独立保留最多 80 个历史状态。切换站内页面会保留编辑，刷新或关掉标签页会重置画布。需要留存时，请先用 **Export SVG** 导出。

| 快捷键 | 动作 |
| --- | --- |
| V / A / B | 选择图层、编辑节点、用笔绘制 |
| 方向键 / Shift + 方向键 | 微移所选图层 1 或 10 个画布单位 |
| Ctrl + Z / Ctrl + Shift + Z 或 Ctrl + Y | 撤销、重做。macOS 可用 Command 代替 Ctrl |
| Delete 或 Backspace | 移除所选图层 |
| 空格 | 播放或暂停，焦点在交互控件上时优先操作控件 |

点帧条可以停在一帧。导出使用当前配色、可见图层、视图和分隔位置，尺寸为 720 × 420。播放时导出自带动画的 SVG，暂停或重描强度为零时导出静帧。不支持 SVG 动画的查看器会显示首帧。导出的图像用于展示，不含可重新载入的编辑历史。

## 构建与复用

```powershell
npm.cmd run build
npm.cmd run preview
```

[Pages 工作流](.github/workflows/pages.yml) 在 `main` 收到推送时运行单元测试和构建。两者通过后，GitHub Pages 发布 `dist` 目录。也可以在 Actions 中手动运行 **Publish Linework**。

- `dist/Linework.html` 可直接双击离线打开，包含字体、代码高亮和可下载的组件包。About 页的 **animated SVGs** 可下载六款 Loader 合集。
- `dist/index.html` 与 `dist/assets` 用于静态站点。部署时保留同目录中的 ZIP、图标和 `notices.txt`。
- `dist/linework.zip` 是独立的 React 和 TypeScript 起步工程。18 个组件的默认示例在 `src/examples`，另 15 个款式在 `src/variants`。解压后进 `linework` 文件夹，运行 `npm.cmd install` 和 `npm.cmd run dev`。单独接入组件的方式见[套件说明](src/kit/README.md)。
- `dist/linework-loaders.zip` 含六个独立动画 SVG，采用 Clay 配色，默认每秒八帧。可以直接作为图片使用，启用“减少动态效果”时仅显示第一帧。
- 完整示例网站的画板在 `src/studio`，源码浏览器在 `src/source`，原始插画路径在 `src/studies.ts`。运行时依赖与字体许可保存在 `dist/notices.txt`，离线版内嵌了同一份说明。

## 验证

```powershell
npm.cmd test
npm.cmd run test:ui
```

第一条命令直接使用 Node 的 TypeScript 支持。第二条会构建页面并在独立的本地端口运行 Playwright，检查控件、窗口动画、导航历史、触屏和键盘、响应式排版、导出 SVG、离线 HTML 与 axe 自动化检查。截图和样例文件写入 `.qa/release`。

Windows 默认使用已安装的 Microsoft Edge。其他系统默认使用 Playwright 的 Chromium，可先运行 `npx playwright install chromium`。也可将环境变量 `LINEWORK_BROWSER` 设为已安装的 Playwright 浏览器通道名。
