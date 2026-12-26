# level-04-performance 素材交接清单

> 统一视觉基线：暖色书房办公像素风。场景使用木桌、书架、台灯、散落纸张和正在工作的共享无翼鸟；文件堆、单条安全线和唯一“做工作”按钮保持独立图层。

- 关卡 ID：`level-04-performance`
- 关卡标题：`业绩第一`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-04-performance`
- 正式素材目录：`src/levels/level-04-performance/assets/final/`
- 交接缓存：`art-delivery/level-04-performance/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前实现 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 已接入 | `bg-main` | `level-04-performance:bg-main` | `bg-main.png` | 不透明静态图，PNG | 1280×720 | 左上角铺满 | 暖色办公环境。不得烘焙文件堆、角色、按钮、安全线或 UI | 书架、木桌、台灯、咖啡杯和散落纸张 | 高 |
| 已接入 | `file-sheet` | `level-04-performance:file-sheet` | `file-sheet.png` | 透明静态图，PNG | 430×14 | 中心锚点；文件堆按固定层间距显示，数量由内部高度决定 | 单张工作文件。不能依赖图片边界决定高度判定 | 米白纸张、红色标签和纸张纹理 | 高 |
| 已接入 | `safety-line` | `level-04-performance:safety-line` | `safety-line.png` | 透明静态图，PNG | 460×10 | 中心锚点；横向放在安全线高度 | 唯一的安全线。不得包含安全区色块或第二危险线 | 深墨边框与砖红警示虚线 | 高 |
| 已接入 | `button-work` | `level-04-performance:button-work` | `button-work.png` | 静态图，PNG | 280×130 | 中心锚点；点击区固定 280×130 | 唯一的“做工作”按钮底图，文字由代码叠加 | 深木框、暖纸便笺和红色侧标 | 高 |
| 保留占位 | `player-shared-idle` | `shared:wingless-bird:player-idle` | 不向本关单独交付 | 共享角色静态图，PNG | 本关显示 150×165 | 底边中心锚点，位于工作桌左侧 | 正在工作的无翼鸟，不重新定稿角色外观 | `shared/assets/placeholder/wingless-bird-idle.png` 精细共享占位 | 高（共享库） |
| 保留占位 | `bgm-main` | 音频 ID `level-04-performance:bgm-main` | `bgm-main.mp3` | 背景音乐，MP3 | 约 7 秒，首尾无缝循环 | 循环播放 | 进入本关后循环播放，离开关卡即停止；节奏紧凑的办公氛围 | 代码合成占位音 | 中 |
| 保留占位 | `sfx-work` | 音频 ID `level-04-performance:sfx-work` | `sfx-work.wav` | 短音效，WAV 或 MP3 | 约 0.15 秒 | 单次触发，不循环 | 每次点击“做工作”播放；文件堆越低音高越高 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-warning` | 音频 ID `level-04-performance:sfx-warning` | `sfx-warning.wav` | 短音效，WAV 或 MP3 | 约 0.25 秒 | 单次触发，可重复 | 文件堆接近安全线时约每半秒重复一次 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-overflow` | 音频 ID `level-04-performance:sfx-overflow` | `sfx-overflow.wav` | 短音效，WAV 或 MP3 | 约 0.9 秒 | 单次触发，不循环 | 文件越过安全线失败时播放 | 代码合成占位音 | 高 |

## 音频槽位说明

- 音频与图片一样按槽位管理：玩法只引用 `assets/soundSlots.ts` 导出的稳定 ID，占位合成与正式文件映射都在该文件内，替换音频不改玩法。
- 正式音频交付到 `art-delivery/level-04-performance/`，文件名与上表一致；接入时在 `assets/soundSlots.ts` 对应条目补 `fileUrl`，并把文件放入 `assets/final/`。
- 短音效建议 WAV 或 MP3，背景音乐与环境循环建议 MP3；循环素材首尾必须无缝。正式文件缺失或加载失败时继续播放代码合成占位音，不会中断玩法。
- 流程层共用的按钮、过关、失败与倒计时提示音不属于本关，见 `src/shared/audio/ASSET_SLOTS.md`。

## 代码文本与配置

- 保持时间、工作文件百分比、零文件加速状态和动态操作引导均为代码文本。
- 工作文件高度是统一内部 `0–1` 数值，纸张数量只做视觉映射。
- 失败结算、重试按钮和顶部 HUD 属于公共流程，不是本关素材。

## 本关特殊说明

- 工作文件始终持续增加。
- 文件高度为 `0` 时，自动增长倍率提高。
- 点击唯一按钮“做工作”会减少文件，最低减到 `0`。
- 文件越过安全线立即失败。
- 文件不超过安全线并保持 `10` 秒后正常通关。
- 不再存在安全区间、下限、加文件按钮、减文件按钮或第二危险边界。
- 自动增长、零文件加速、每次做工作的扣减量、安全线和 10 秒目标全部集中在 `config.ts`。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`bg-main`、`file-sheet`、`safety-line`、`button-work`
- 已移除左上角常驻提示面板；顶部只保留无底板的保持时间和文件高度状态。
- 底部统一关卡引导会根据文件高度提示点击“做工作”和安全线风险。
- 暂缺槽位：`player-shared-idle` 继续使用共享占位，等待共享素材库定稿；音频槽位 `bgm-main`、`sfx-work`、`sfx-warning`、`sfx-overflow` 均为代码合成占位，等待正式音频
- 与规格不同的文件及原因：无
- 需要主负责人决定的事项：共享无翼鸟最终外观和动作
