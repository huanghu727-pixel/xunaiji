# level-02-storytelling 素材交接清单

> 统一视觉基线：夜晚图书馆的暖色精细像素风。环境使用深墨色墙面、深木书架和桌面，并用台灯的暖黄光形成局部照明；角色、故事书、题卡和选项保持独立图层。所有正式图按 1280×720 逻辑画布制作，使用硬边像素簇和最近邻过滤；碰撞、点击区和玩法尺寸不依赖图片边界。

- 关卡 ID：`level-02-storytelling`
- 关卡标题：`学讲故事`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-02-storytelling`
- 正式素材目录：`src/levels/level-02-storytelling/assets/final/`
- 交接缓存：`art-delivery/level-02-storytelling/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前实现 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 已接入 | `bg-main` | `level-02-storytelling:bg-main` | `bg-main.png` | 不透明静态图，PNG | 1280×720 | 左上角，铺满画布 | 夜晚故事练习场景背景。不得烘焙角色、故事书、题卡、选项和伤痕 UI | 深色图书馆、木质书架、桌面、椅子和暖黄台灯 | 高 |
| 已接入 | `story-book` | `level-02-storytelling:story-book` | `story-book.png` | 静态图，PNG | 820×380 | 中心锚点，位置固定；不按图像透明边缘计算显示尺寸 | 可替换故事书的书页与插图容器。故事文字由代码按左右页逐行嵌入横线之间，阅读倒计时由底部关卡引导显示，不烘焙正式文本 | 深木书框、双页暖纸、红色书签和角饰 | 高 |
| 已接入 | `question-card` | `level-02-storytelling:question-card` | `question-card.png` | 静态图，PNG | 900×100 | 中心锚点，位置固定 | 单选题题目卡片底框。题目文案由配置和代码文本叠加 | 深木框、暖纸内页和琥珀装饰 | 高 |
| 已接入 | `option-card` | `level-02-storytelling:option-card` | `option-card.png` | 静态图，PNG | 380×130 | 中心锚点；四张卡复用同一素材，点击区固定为 380×130 | 四个选项的统一底卡。正常、悬停和已尝试状态由代码 tint/透明度表现；不烘焙文字 | 深木框、暖纸内页、琥珀左标和砖红侧饰 | 高 |
| 已接入 | `ui-scar` | `level-02-storytelling:ui-scar` | `ui-scar.png` | 透明静态图，PNG | 24×24 | 中心锚点，HUD 中固定 24×24，四枚横排 | 四个选项尝试对应的伤痕计数图标，视觉逻辑与第一关保持一致 | 暖色描边、珊瑚红叉号 | 中 |
| 保留占位 | `player-shared-idle` | `shared:wingless-bird:player-idle` | 不向本关单独交付 | 共享角色静态图，PNG | 共享库统一；本关显示 80×88 | 中心锚点，位置固定在画面右侧；受伤使用统一 tint | 无翼鸟主角，不重新定稿物种外观。正式共享素材到位后由共享库统一替换 | `shared/assets/placeholder/wingless-bird-idle.png` 精细共享占位 | 高（共享库） |
| 保留占位 | `bgm-main` | 音频 ID `level-02-storytelling:bgm-main` | `bgm-main.mp3` | 背景音乐，MP3 | 约 11 秒，首尾无缝循环 | 循环播放 | 进入本关后循环播放，离开关卡即停止；八音盒风格 | 代码合成占位音 | 中 |
| 保留占位 | `sfx-page-open` | 音频 ID `level-02-storytelling:sfx-page-open` | `sfx-page-open.wav` | 短音效，WAV 或 MP3 | 约 0.4 秒 | 单次触发，不循环 | 故事书翻开时播放 | 代码合成占位音 | 中 |
| 保留占位 | `sfx-tick` | 音频 ID `level-02-storytelling:sfx-tick` | `sfx-tick.wav` | 短音效，WAV 或 MP3 | 约 0.1 秒 | 单次触发，不循环 | 故事阅读倒计时每秒播放一次 | 代码合成占位音 | 中 |
| 保留占位 | `sfx-page-turn` | 音频 ID `level-02-storytelling:sfx-page-turn` | `sfx-page-turn.wav` | 短音效，WAV 或 MP3 | 约 0.3 秒 | 单次触发，不循环 | 切换到答题卡时播放 | 代码合成占位音 | 中 |
| 保留占位 | `sfx-wrong` | 音频 ID `level-02-storytelling:sfx-wrong` | `sfx-wrong.wav` | 短音效，WAV 或 MP3 | 约 0.4 秒 | 单次触发，不循环 | 选中一个选项并留下伤痕时播放 | 代码合成占位音 | 高 |

## 音频槽位说明

- 音频与图片一样按槽位管理：玩法只引用 `assets/soundSlots.ts` 导出的稳定 ID，占位合成与正式文件映射都在该文件内，替换音频不改玩法。
- 正式音频交付到 `art-delivery/level-02-storytelling/`，文件名与上表一致；接入时在 `assets/soundSlots.ts` 对应条目补 `fileUrl`，并把文件放入 `assets/final/`。
- 短音效建议 WAV 或 MP3，背景音乐与环境循环建议 MP3；循环素材首尾必须无缝。正式文件缺失或加载失败时继续播放代码合成占位音，不会中断玩法。
- 流程层共用的按钮、过关、失败与倒计时提示音不属于本关，见 `src/shared/audio/ASSET_SLOTS.md`。

## 代码文本与配置

- 故事标题、占位段落、题目和四个选项位于 `content.ts`，是独立可替换内容配置，不是图片素材。
- 倒计时、伤痕数字、尝试进度和动态操作引导均为代码文本，不依赖独立提示面板素材。
- 顶部关卡名、重新开始、退出本关属于框架 HUD；失败结算和“重试/跳过”按钮属于公共流程 UI，不是本关素材。

## 本关特殊说明

- 故事画面固定显示 5 秒；故事文字按左右页分别排版，每行位于书页横线之间，不跨过书脊。文字和选项当前均为明确占位，不得当作文档中的最终剧情。
- 四个选项使用同一张 `option-card`，但每个选项的点击区域由玩法固定为 380×130，不依赖图片透明边界。
- 已尝试选项使用同一底卡的颜色/透明度变化，不额外依赖未来 PNG 的特定像素内容。
- 背景、故事书、题卡、选项和伤痕图标必须分开交付；顶部状态与底部引导完全由代码绘制。
- 无翼鸟必须等待共享素材库；本关不单独制作或定稿正式鸟形象。
- 交付顺序建议：`bg-main`、`story-book`、`question-card`、`option-card`、`ui-scar`。
- 已移除左上角常驻提示面板；顶部只保留简洁的伤痕与尝试进度状态。
- 底部关卡引导会在故事倒计时、首次答题、重试、最后一个选项和失败结算时显示对应操作提示。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`bg-main`、`story-book`、`question-card`、`option-card`、`ui-scar`
- 暂缺槽位：`player-shared-idle` 继续使用共享占位，等待共享素材库定稿；音频槽位 `bgm-main`、`sfx-page-open`、`sfx-tick`、`sfx-page-turn`、`sfx-wrong` 均为代码合成占位，等待正式音频
- 与规格不同的文件及原因：无
- 需要主负责人决定的事项：正式故事文本与插图、共享无翼鸟最终尺寸和动画状态
