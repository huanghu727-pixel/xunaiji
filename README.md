# 未命名闯关游戏

一个在浏览器中直接游玩的 2D 闯关游戏框架。技术栈为 Phaser + TypeScript + Vite，包含标题页、片头/片尾视频接入、自动发现关卡、本地续玩、结算页与自动化测试。正式关卡当前尚未实现，标题页会提示先编写关卡设计。

## 立即运行

环境要求：Node.js 22.12 或更高版本、npm。

```powershell
npm install
npm run dev
```

打开终端给出的本地地址（默认 `http://127.0.0.1:5173`）。顶部“开始游戏”会先进入片头；未放视频时显示占位页，点击“继续进入关卡”即可体验演示关。按住 `→` 或 `D` 走到右侧终点就能通关并看到后续流程。

## 放入正式动画

1. 导出网页友好的 MP4：H.264 视频 + AAC 音频，建议开启 fast-start。
2. 片头放到 `public/media/intro.mp4`。
3. 片尾放到 `public/media/outro.mp4`。
4. 路径、片名、备用 WebM 源在 `src/config/story.ts` 调整。

片尾由最后一关完成自动触发，部分浏览器会阻止有声自动播放，页面会提供“播放动画”按钮。片头和片尾都支持跳过。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run check` | 类型检查、单元测试、生产构建 |
| `npm run test:e2e` | 真实浏览器完整流程测试 |
| `npm run test` | 单元测试 + 端到端测试 |
| `npm run build` | 生成可部署的 `dist/` |
| `npm run preview` | 本地预览构建产物 |
| `npm run setup:e2e` | 电脑没有 Chrome/Edge 时安装 Playwright Chromium |

端到端测试会自动选用本机已有的 Chrome 或 Edge；如果都没有，先执行一次 `npm run setup:e2e`。也可以用 `$env:PLAYWRIGHT_CHANNEL='chrome'` 强制指定。

## 开发新关卡

先在 `docs/LEVEL_DESIGNS/` 按 `_TEMPLATE.md` 新建 `level-02-你的主题.md`，把本关设计写清楚；然后主负责人复制 `src/levels/_template/` 为 `src/levels/level-02-你的主题/`，用 `docs/AI_KICKOFF_PROMPT.md` 的“实现一个新关卡”提示词让 AI 阅读设计文件并完成玩法、占位素材、稳定槽位映射和 `assets/ASSET_SLOTS.md`。框架会自动发现，不需要改注册表。

关卡仍需先用代码占位素材跑通玩法；队友只根据 `ASSET_SLOTS.md` 设计正式素材，不修改源码。素材交付到 `art-delivery/<关卡ID>/` 后，主负责人再用“接入队友交付的正式素材”提示词让 AI 替换，替换过程不改关卡玩法、碰撞或胜负条件。

- 实现与接入步骤：[docs/LEVEL_GUIDE.md](docs/LEVEL_GUIDE.md)
- 素材规格、命名与交接：[docs/ASSET_HANDOFF_GUIDE.md](docs/ASSET_HANDOFF_GUIDE.md)

实现正式关卡后，开发模式可用 `http://127.0.0.1:5173/?level=level-02-forest` 直接进入该关；只有开发服务器识别该参数。

## 给其他 AI 的说明

- [AGENTS.md](AGENTS.md)：AI 每次开工必须遵守的简短规则。
- [PROJECT.md](PROJECT.md)：产品范围、流程、架构、协作约定与完成定义，是项目唯一事实来源。
- [docs/LEVEL_DESIGNS/](docs/LEVEL_DESIGNS/README.md)：每个关卡的正式玩法设计文件，先在这里写清“这关怎么玩”。
- [docs/AI_KICKOFF_PROMPT.md](docs/AI_KICKOFF_PROMPT.md)：实现关卡、替换正式素材、改框架、设计素材四类现成提示词。

## Git 协作

主分支保持随时可运行。主负责人和其 AI 从最新 `main` 建分支完成任务，验证后再合并。

- 主负责人负责全部关卡玩法与代码；一次关卡任务只改目标 `src/levels/level-xx-*`。
- 队友只设计并交付素材，不直接修改 `src/`。交付内容先放本机 `art-delivery/<level-id>/` 或通过压缩包/网盘发送；该缓存区不提交 Git，接入后的正式网页文件进入关卡 `assets/final/`。
- 每次提交前运行 `npm run check`；涉及界面或流程改动时再运行 `npm run test:e2e`。
- 最终网页版视频可以进仓库；未剪辑原始素材放 `public/media/raw/`，该目录已被忽略。

## 当前边界

游戏名、故事、核心玩法和总关数尚未确定，目前内容均为演示占位。框架目前面向桌面浏览器和键盘输入，未完成手机触屏、暂停/设置、关卡地图、云存档、多语言与正式发布配置。详细清单见 [PROJECT.md](PROJECT.md)。
