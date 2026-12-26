# level-07-haunted-house 素材交接清单

> 统一视觉基线：夜色鬼屋 pixel art。墙面、地板、天花板、幽灵和发光出口墙面均使用独立素材；场景不显示门，第一视角射线仍由代码计算。

- 关卡 ID：`level-07-haunted-house`
- 关卡标题：`鬼屋探险`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-07-haunted-house`
- 正式素材目录：`src/levels/level-07-haunted-house/assets/final/`
- 交接缓存：`art-delivery/level-07-haunted-house/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前实现 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 已接入 | `ceiling` | `level-07-haunted-house:ceiling` | `ceiling.png` | 静态图，PNG | 1280×360 | 左上角铺满上半屏 | 第一视角天花板 | 深色木梁、蛛网与吊灯 | 高 |
| 已接入 | `floor` | `level-07-haunted-house:floor` | `floor.png` | 静态图，PNG | 1280×360 | 左上角铺满下半屏 | 第一视角地板 | 深色木板透视与地毯 | 高 |
| 已接入 | `wall-slice` | `level-07-haunted-house:wall-slice` | `wall-slice.png` | 墙面纹理，PNG | 720×720 | 对应一个墙格；代码按射线命中的 U 坐标裁切竖列，高度随距离变化 | 普通迷宫墙面纹理 | 左侧竖向古典浮雕壁板，右侧大面积平整暗棕旧墙；低饱和深棕、土黄旧雕花、黑褐凹槽，带少量斑驳和划痕 | 高 |
| 已接入 | `exit-wall` | `level-07-haunted-house:exit-wall` | `exit-wall.png` | 墙面纹理，PNG | 720×720 | 对应一个墙格；命中出口墙格时替换普通墙面并按 U 坐标采样 | 出口墙高亮纹理；保持复古木框风格但与普通墙明显区分 | 低饱和旧木框内嵌青绿色发光护墙板 | 高 |
| 已接入 | `ghost` | `level-07-haunted-house:ghost` | `ghost.png` | 透明静态图，PNG | 180×220 | 中心锚点；按距离投影缩放；碰撞半径独立 | 巡逻幽灵立绘 | 白色经典幽灵、黑色眼睛和微笑嘴巴 | 高 |
| 已接入 | `danger-vignette` | `level-07-haunted-house:danger-vignette` | `danger-vignette.png` | 透明覆盖层，PNG | 1280×720 | 左上角铺满；勇气低或撞鬼时淡入 | 危险提示边框 | 红色边缘遮罩 | 中 |
| 保留占位 | `amb-main` | 音频 ID `level-07-haunted-house:amb-main` | `amb-main.mp3` | 环境循环，MP3 | 约 16 秒，首尾无缝循环 | 循环播放 | 进入本关后循环播放，离开关卡即停止；阴森氛围 | 代码合成占位音 | 中 |
| 保留占位 | `amb-heartbeat` | 音频 ID `level-07-haunted-house:amb-heartbeat` | `amb-heartbeat.wav` | 环境循环，WAV 或 MP3 | 约 1 秒，首尾无缝循环 | 循环；音量与速度随幽灵距离变化 | 幽灵靠近时响起，越近越响越快；远离时静音 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-step` | 音频 ID `level-07-haunted-house:sfx-step` | `sfx-step.wav` | 短音效，WAV 或 MP3 | 约 0.1 秒 | 单次触发，不循环 | 前进时每走一段距离播放一次，左右脚音高略有交替 | 代码合成占位音 | 中 |
| 保留占位 | `sfx-ghost-hit` | 音频 ID `level-07-haunted-house:sfx-ghost-hit` | `sfx-ghost-hit.wav` | 短音效，WAV 或 MP3 | 约 0.6 秒 | 单次触发，不循环 | 被幽灵碰到、扣除勇气时播放 | 代码合成占位音 | 高 |

## 音频槽位说明

- 音频与图片一样按槽位管理：玩法只引用 `assets/soundSlots.ts` 导出的稳定 ID，占位合成与正式文件映射都在该文件内，替换音频不改玩法。
- 正式音频交付到 `art-delivery/level-07-haunted-house/`，文件名与上表一致；接入时在 `assets/soundSlots.ts` 对应条目补 `fileUrl`，并把文件放入 `assets/final/`。
- 短音效建议 WAV 或 MP3，背景音乐与环境循环建议 MP3；循环素材首尾必须无缝。正式文件缺失或加载失败时继续播放代码合成占位音，不会中断玩法。
- 流程层共用的按钮、过关、失败与倒计时提示音不属于本关，见 `src/shared/audio/ASSET_SLOTS.md`。

## 代码文本与配置

- 勇气、方向、幽灵警告、出口提示和动态操作引导为代码文本。
- 迷宫地图、幽灵路径、勇气和出口坐标集中在 `config.ts` / `mechanics.ts`。
- 公共 HUD、失败结算和重试属于框架 UI。

## 本关特殊说明

- 已移除底部固定操作说明与独立警告行；底部统一关卡引导会根据勇气、幽灵距离和出口目标更新。
- 采用固定迷宫和第一视角射线投影。
- 键盘：`↑/W` 前进、`←/A` 左转、`→/D` 右转。
- 鼠标：按住后在画面上左右拖动，连续改变人物朝向。
- 幽灵按固定路径巡逻，碰撞额外扣勇气并有冷却。
- 出口不使用门，通过 `exit-wall` 高亮墙面标识；抵达对应出口区域即通关。
- 墙面视觉参考深棕木质老宅大厅：左侧竖向浮雕壁板、右侧大面积留白旧墙，颜色限定为低饱和深棕、土黄旧雕花和黑褐阴影，避免亮金、橙黄或高密度重复花纹。
- 普通墙与出口墙均为 720×720 的完整墙格纹理；射线投影按墙面命中位置裁切竖列，不再把同一窄条横向重复铺满整面墙。
