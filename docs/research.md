# Linework · 视觉取样与设计记录

观察日期 2026-12-17（香港时间）。这是独立制作的 React 示例和组件。页面不加载第三方图像、视频或品牌字体。下面给出取样位置，便于把观察与自己的设计取舍分开。

## 01　产品、研究与阅读

| 一手页面 | 实际观察 | 在 Linework 中的取舍 |
| --- | --- | --- |
| [Claude 产品总览](https://claude.com/product/overview) | 1440 像素宽的浏览器中，主标题为 72 / 79.2 像素的衬线体。菜单和选项小得多。浅底上，主操作用近黑底白字。往下滚动有彩色叠纸和局部演示。 | 让标题和插画在同一个纸面上。导航、筛选、下载按钮使用直立无衬线体和明确的点击区域。 |
| [Claude Code](https://claude.com/product/claude-code) 与 [教育产品](https://claude.com/solutions/education) | 同宽下 H1 分别取 64 / 70.4 和 112 / 123.2 像素。在 Code 的更新列表旁，只有一个小线描礼花，正文仍然排得很直。 | 按版心调整字号。线条可以有笔压、停顿和不对称，正文基线和焦点框保持不动。 |
| [Anthropic 研究索引](https://www.anthropic.com/research)、[可解释性分区](https://www.anthropic.com/research/team/interpretability) | 实测页面色为 #faf9f5，文字为 #141413。索引有团队、筛选、列表和图集层次。缩略图里有一根跨越方格纸与山景的黑线，也有在浅绿、陶土色底上用不规整轮廓重复的小方块。 | 色面承担分组，统一图版大小。细线和短标题组织目录。把曲线的变化放在控件上，保留大片纯色。 |
| [研究正文](https://www.anthropic.com/research/tracing-thoughts-language-model) 与 [新闻页](https://www.anthropic.com/news) | 正文较窄，以行间距组织阅读。新闻索引里的线条、元数据和粗标题形成更紧凑的层次。 | 首页以操作为主，说明留在按需打开的介绍和组件详情里。 |

这些是一次访问的样本。官网会改版，上表字号不是通用设计规范。Claude 当前首页也有实拍镜头，选取手绘部分是这次创作的明确偏好。

## 02　笔触与纸片

- [Cowork 产品指南，第 7 页](https://assets.claude.com/ea738626e8e62361b11c53310fcbe4067e34f314.pdf#page=7) 在灰绿色底纸上用一条黑色回折线概括手指，用留白交代物体。指尖转折处较厚，手腕没有封口。这是主插画取舍线条密度的参照。
- [How Anthropic teams use Claude Code，封面](https://assets.claude.com/58284b19e702b49db9302d5b6f135ad8871e7658.pdf#page=1) 用陶土色、白色投影幕和黑色记号笔叠出动作。幕布两侧几乎全靠色差成立。将同样的图底关系放在按钮、开关和白色纸片中。
- [Legal team 指南，第 9 页](https://assets.claude.com/c95395f754f3ca24d46eb352f0c0a71266c36c13.pdf#page=9) 的锤子斜穿白色爆裂形。黑线在图形内外都保持清楚。借用这种尺度差，画短促的响应笔画。
- [设计师 Sarah Lynch 的 Claude 广告项目](https://sarahlynch.design/project/claude-illustrated-ads) 有灯塔、手、信封和一组开关的解法。每个小图只表现一个动作，省掉材质建模和写实阴影。
- [The Subtext 对 Anthropic 品牌团队的采访](https://www.thesubtext.online/all/anthropic-interview) 中，Tim Belonax 谈到书籍感的衬线、另一种更理性的无衬线体、陶土的颜色与随手涂鸦的线条。界面文案因此只保留名称、动作、状态和必要说明。

## 03　发布视频

用公开视频版本抽取连续帧和间隔帧，观察开场、按下、反馈和停顿。下列时间为近似位置。抽样不用于推断原片的绘制软件或实际帧率。

| 片段 | 能在画面中看到什么 | 交互决定 |
| --- | --- | --- |
| [Introducing Claude for Chrome](https://launchcuts.app/films/anthropic/claude-for-chrome) · [产品说明](https://claude.com/resources/articles/claude-for-chrome) | 对开场每 0.12 秒取样。约 2–3 秒，弯钩旋入，浅色块铺出屏幕，墨线折成光标。随后光标跨出屏幕，位置与浏览器实录接上。静止时边缘也有细微变化。 | 首图用一笔连续轨迹把动作和形状相连。将轮廓重描与整体位移分开，保留动作后的停留。 |
| [Introducing Claude 3.7 Sonnet](https://launchcuts.app/films/anthropic/claude-3-7-sonnet) · [产品发布](https://www.anthropic.com/news/claude-3-7-sonnet) | 取样前 12 秒及随后的界面。约 7–11 秒，镜头集中到选项的一行、勾、发送键。其余区域压低对比度。 | 选中时先给落点和短笔画。选项和背景保持稳定，减少无关运动。 |
| [Introducing Claude Design](https://www.youtube.com/watch?v=t_LBECIQQqs) · [分镜版本](https://launchcuts.app/films/anthropic/claude-design) · [发布页](https://www.anthropic.com/news/claude-design-anthropic-labs) | 片头每 0.28 秒取样。约 0.7 秒悬停出现柔和底色，约 1.5–2.5 秒控件原位展开成输入面板。后续镜头放大滑杆、开关和按钮分别演示。 | 提供原位试玩、参数调节和放大查看。焦点是用户正在动的那一个控件。 |

## 04　文件、工具调用与终端

| 观察位置 | 画面和顺序 | 在组件里的处理 |
| --- | --- | --- |
| [Claude Code 产品页](https://claude.com/product/claude-code) 的桌面与终端示例 | 桌面视图有浅色的固定项和最近列表，阅读结果、文件和差异标志在同一列上接续。终端示例用深炭底、暖色提示符和灰色的树枝字符对齐输出。 | Source 的文件树浅、控制台深。文件和内容共享一个工作区。输入条和输出用等宽字，彩色只落在少数提示符与节点上。 |
| [Cowork](https://claude.com/product/cowork) 的[产品演示](https://assets.claude.com/0d948b3a3dbf8e9669c90f8a669af1be99dd2fa0.webm) | 从约 1.7 秒到 3.7 秒每 0.1 秒取样。新增工具名和结果按竖线向下接续，再露出进度区。整个画布没有随每一步跳动。后续镜头能看到点阵转场。 | 连接线分段长出，活动列表按顺序展开。真实工作完成后才给出结果。动效只控制出现顺序。Layers 只在进入和展开时错开各行，点选同级笔画不触发整列重排。 |
| [The making of Claude Code](https://www.anthropic.com/features/making-of-claude-code) | 标题有放大的像素块，内文缩回等宽字，章节标记沿侧边排列。 | 编写五列七行的点阵字形，限用于短标题。源代码单独选用 JetBrains Mono。UI 不拿像素字排长文。 |
| [桌面版设计文章](https://claude.com/resources/articles/claude-code-desktop-redesign) 和[差异面板](https://claude.com/changelog/claude-code-diff-panel) | 一处查看文件和结果，另一处保留工作上下文。 | 用同一份组件压缩包建立树和代码阅读区。预览打开后仍能操作控件、查文件、折起窗口。 |

## 05　这次的原创选择

项目名、图案、曲线坐标、颜色搭配、帧率档位、轮廓扰动和每种控件的反馈均为本项目设计。沸腾线指同一笔画在不同帧里被轻微重画。全局重描可以关闭，控件仍可使用。页面静音。研究截图和取样帧不随项目分发。

- 首页保留握笔的静止构图，取消点击重播。色面有静态颗粒，线条有细微的边缘和笔压差。手掌与笔尖没有整体位移。
- 用同一版心对照了 Clay、Pine 和 Indigo。Clay 下连续黑线在暖色块上依然清晰，最后采用这一版作为默认。另两版可以用页眉的色样切换。
- 把同一张握笔图拆成九层。Studio 的树逐级展示笔画或曲线段。墨线和像素视图读取相同路径，分隔线只改变裁切范围。工作过程里可以选择、修改、暂停、检查与导出。
- 这次重描使用五个姿态、十步循环，默认每秒八步。位移沿曲线法线发生，笔压和轮廓有各自的变化。图层行的间隔约 39 毫秒，窗口伸缩约 235 或 320 毫秒。这些数字是项目实现参数，来自本地交互试验。
- 窄屏主导航沿正文展开。文件列表以左栏为边界，帧率菜单与读数对齐。保留纸面色、一个勾和稳定的文字位置，避免反复用边框强调选择。
- 从首图铅笔下的回环取一笔，作为 Linework 的标记。浏览器标签页用加粗、内孔稍宽的版本，便于在 16 像素下识别。页眉和页脚保留起落笔的压力变化。
- 放射状 Loader 的六笔每十帧收放一次，合计转过 60°。收紧时笔画变短、变厚，转速加快。展开时笔画变长，转速放缓。其余五款分别试验圆弧的笔压、点的落地挤压、波峰移动、圆盘前后的遮挡和点阵拖尾。供切换的小图都保持静止。
