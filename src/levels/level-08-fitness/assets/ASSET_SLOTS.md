# level-08-fitness 素材交接清单

> 统一视觉基线：暖色健身房 pixel art。无翼鸟背对镜头站立举杠铃，左侧露出长喙；身体和双臂拆层，以便分别表现呼吸、手臂颤抖、杠铃震动、汗滴和掉落。点击判定由代码固定为整个游戏画面。

- 关卡 ID：`level-08-fitness`
- 关卡标题：`健身`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-08-fitness`
- 正式素材目录：`src/levels/level-08-fitness/assets/final/`
- 交接缓存：`art-delivery/level-08-fitness/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前实现 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 已接入 | `bg-main` | `level-08-fitness:bg-main` | `bg-main.png` | 不透明静态图，PNG | 1280×720 | 左上角铺满 | 健身房环境背景；左侧跑步机、中央哑铃架、右侧窗户和中央训练垫；不得烘焙角色、杠铃和 UI | 暖色块面健身房，窗光和地面分区 | 高 |
| 已接入 | `player-body` | `level-08-fitness:player-body` | `bird-body.png` | 透明静态图，PNG | 460×480 | 底边中心锚点；呼吸时轻微压缩，低体力时身体抖动和泛红 | 无翼鸟身体、头部、长喙、红色训练带和脚，不包含双臂与杠铃；背对镜头、头部朝向左侧 | 棕色像素无翼鸟身体，带汗水和发力纹理 | 高 |
| 已接入 | `player-arm` | `level-08-fitness:player-arm` | `bird-arm.png` | 透明静态图，PNG | 120×240 | 底边中心锚点；左右镜像复用，围绕肩部抖动，点击时向上伸展 | 单条无翼鸟手臂与手爪，不包含身体和杠铃；左右手共用同一素材 | 棕色像素手臂与浅色手部，顶部朝上 | 高 |
| 已接入 | `dumbbell` | `level-08-fitness:dumbbell` | `dumbbell.png` | 透明静态图，PNG | 640×192 | 中心锚点；体力越低抖动越强，点击时上举，失败时旋转坠落 | 独立圆形重片杠铃，双手握持区域的层级高于杠铃 | 深灰圆形重片、金属横杆和高光 | 高 |
| 已接入 | `sweat-drop` | `level-08-fitness:sweat-drop` | `sweat-drop.png` | 透明静态图，PNG | 16×32 | 中心顶部锚点；随机从头部和手臂落下并淡出 | 单颗像素汗滴，仅承担粒子反馈 | 青色汗滴与深色描边 | 中 |
| 已接入 | `click-burst` | `level-08-fitness:click-burst` | `click-burst.png` | 透明静态图，PNG | 160×160 | 点击位置，单次放大淡出 | 点击补充体力反馈 | 青绿色冲击环 | 中 |
| 已接入 | `meter-frame` | `level-08-fitness:meter-frame` | `meter-frame.png` | 透明静态图，PNG | 340×30 | 左侧锚点，固定宽度 | 体力条外框 | 深墨槽框 | 高 |
| 已接入 | `meter-fill` | `level-08-fitness:meter-fill` | `meter-fill.png` | 透明静态图，PNG | 340×18 | 左侧锚点；宽度由真实体力决定，低体力时脉冲 | 可染色体力填充条 | 白色可染色填充 | 高 |
| 已接入 | `danger-vignette` | `level-08-fitness:danger-vignette` | `danger-vignette.png` | 透明覆盖层，PNG | 1280×720 | 左上角铺满，体力低时脉冲淡入 | 低体力警告边框 | 红色边缘遮罩 | 中 |
| 保留占位 | `bgm-main` | 音频 ID `level-08-fitness:bgm-main` | `bgm-main.mp3` | 背景音乐，MP3 | 约 7 秒，首尾无缝循环 | 循环播放 | 进入本关后循环播放，离开关卡即停止；节奏强烈的健身氛围 | 代码合成占位音 | 中 |
| 保留占位 | `amb-heartbeat` | 音频 ID `level-08-fitness:amb-heartbeat` | `amb-heartbeat.wav` | 环境循环，WAV 或 MP3 | 约 1 秒，首尾无缝循环 | 循环；音量与速度随体力变化 | 体力偏低时响起，越低越响越快；体力充足时静音 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-lift` | 音频 ID `level-08-fitness:sfx-lift` | `sfx-lift.wav` | 短音效，WAV 或 MP3 | 约 0.1 秒 | 单次触发，不循环 | 每次点击发力时播放；体力越足音高越高 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-drop` | 音频 ID `level-08-fitness:sfx-drop` | `sfx-drop.wav` | 短音效，WAV 或 MP3 | 约 1.3 秒 | 单次触发，不循环 | 体力耗尽、杠铃落地时播放 | 代码合成占位音 | 高 |

## 音频槽位说明

- 音频与图片一样按槽位管理：玩法只引用 `assets/soundSlots.ts` 导出的稳定 ID，占位合成与正式文件映射都在该文件内，替换音频不改玩法。
- 正式音频交付到 `art-delivery/level-08-fitness/`，文件名与上表一致；接入时在 `assets/soundSlots.ts` 对应条目补 `fileUrl`，并把文件放入 `assets/final/`。
- 短音效建议 WAV 或 MP3，背景音乐与环境循环建议 MP3；循环素材首尾必须无缝。正式文件缺失或加载失败时继续播放代码合成占位音，不会中断玩法。
- 流程层共用的按钮、过关、失败与倒计时提示音不属于本关，见 `src/shared/audio/ASSET_SLOTS.md`。

## 动画分工

- 杠铃、双臂和身体使用独立显示对象，不制作成一张烘焙动画图。
- 身体呼吸、手臂颤抖、杠铃震动、汗滴掉落、点击上举和失败坠落全部由真实体力值驱动。
- 本轮不要求 spritesheet；后续若替换为帧动画，需要先确认新的帧规格和触发状态，不能直接改变现有锚点与层级。
- 低体力时红色边缘脉冲和 HUD 体力条脉冲必须同步，不能只播放装饰动画而不反映体力数值。

## 代码文本与配置

- 坚持时间、体力数值和动态操作引导为代码文本。
- 体力变化、点击冷却、动画速度、抖幅与汗滴间隔集中在 `config.ts`。
- 公共 HUD、失败结算和重试属于框架 UI。

## 本关特殊说明

- 初始体力为 50，最大 100。
- 体力以每秒 16 点持续下降。
- 每次有效点击恢复 8 点体力，冷却 90ms。
- 体力在 10 秒前降到 0 时，杠铃旋转坠落并失败。
- 坚持到 10 秒即通关。
- 按住鼠标不会连续恢复，每次点击只结算一次。
- 本关没有跳过。
- 已移除左上角常驻提示面板；顶部只保留无底板的坚持时间、体力和体力条。
- 底部统一关卡引导会根据体力比例和剩余时间提示点击操作。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`bg-main`、`player-body`、`player-arm`、`dumbbell`、`sweat-drop`、`click-burst`、`meter-frame`、`meter-fill`、`danger-vignette`
- 暂缺槽位：音频槽位 `bgm-main`、`amb-heartbeat`、`sfx-lift`、`sfx-drop` 均为代码合成占位，等待正式音频
- 与规格不同的文件及原因：无
- 需要主负责人决定的事项：无
