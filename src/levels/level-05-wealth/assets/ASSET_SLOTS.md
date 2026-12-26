# level-05-wealth 素材交接清单

> 统一视觉基线：暖色精品商店 pixel art。左侧商品区使用独立商品卡和商品图标，右侧为无翼鸟、生命面板与负债面板。所有素材通过稳定槽位接入，点击区和判定值不依赖图片边界。

- 关卡 ID：`level-05-wealth`
- 关卡标题：`成为大款`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-05-wealth`
- 正式素材目录：`src/levels/level-05-wealth/assets/final/`
- 交接缓存：`art-delivery/level-05-wealth/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前实现 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 已接入 | `bg-main` | `level-05-wealth:bg-main` | `bg-main.png` | 不透明静态图，PNG | 1280×720 | 左上角铺满 | 精品商店环境背景。不得烘焙商品卡、角色和数值 UI | 暖色货架、陈列窗和木地板 | 高 |
| 已接入 | `product-card` | `level-05-wealth:product-card` | `product-card.png` | 透明或静态图，PNG | 250×150 | 中心锚点；四张卡复用，点击区固定 250×150 | 商品卡片底图，文字由代码叠加 | 米白纸卡、深墨边框和金色角标 | 高 |
| 已接入 | `product-jacket` | `level-05-wealth:product-jacket` | `product-jacket.png` | 透明静态图，PNG | 116×112 | 商品卡左侧固定显示 | 外套商品图标 | 砖红像素外套 | 高 |
| 已接入 | `product-mug` | `level-05-wealth:product-mug` | `product-mug.png` | 透明静态图，PNG | 116×112 | 商品卡左侧固定显示 | 水杯商品图标 | 米白陶瓷杯 | 高 |
| 已接入 | `product-bag` | `level-05-wealth:product-bag` | `product-bag.png` | 透明静态图，PNG | 116×112 | 商品卡左侧固定显示 | 提包商品图标 | 棕色通勤包 | 高 |
| 已接入 | `product-towel` | `level-05-wealth:product-towel` | `product-towel.png` | 透明静态图，PNG | 116×112 | 商品卡左侧固定显示 | 毛巾商品图标 | 橄榄绿折叠毛巾 | 高 |
| 已接入 | `status-panel` | `level-05-wealth:status-panel` | `status-panel.png` | 透明静态图，PNG | 390×500 | 中心锚点，位于右栏 | 角色、生命与负债状态面板，不包含数值 | 深木框、暖纸内页和金色底部标签 | 高 |
| 已接入 | `icon-health` | `level-05-wealth:icon-health` | `icon-health.png` | 透明静态图，PNG | 42×42 | 中心锚点，位于生命条上方 | 生命图标 | 暖红像素爱心 | 高 |
| 已接入 | `icon-debt` | `level-05-wealth:icon-debt` | `icon-debt.png` | 透明静态图，PNG | 42×42 | 中心锚点，位于负债条上方 | 负债图标 | 红色账单图标 | 中 |
| 已接入 | `meter-frame` | `level-05-wealth:meter-frame` | `meter-frame.png` | 透明静态图，PNG | 320×26 | 左侧锚点；生命条和负债条复用，固定宽度 | 生命与负债数值条框 | 深墨槽框和米白内边 | 高 |
| 已接入 | `meter-fill` | `level-05-wealth:meter-fill` | `meter-fill.png` | 透明静态图，PNG | 300×16 | 左侧锚点；生命条和负债条复用，宽度分别按真实数值缩放，颜色由 tint 控制 | 可染色生命/负债填充条 | 白色可染色填充条 | 高 |
| 已接入 | `purchase-burst` | `level-05-wealth:purchase-burst` | `purchase-burst.png` | 透明静态图，PNG | 150×150 | 商品中心，单次放大淡出 | 购买点击反馈；不包含文字 | 金色冲击环 | 中 |
| 保留占位 | `player-shared-idle` | `shared:wingless-bird:player-idle` | 不向本关单独交付 | 共享角色静态图，PNG | 本关显示 120×132 | 中心锚点，位于右栏 | 无翼鸟主角 | `shared/assets/placeholder/wingless-bird-idle.png` | 高（共享库） |
| 保留占位 | `bgm-main` | 音频 ID `level-05-wealth:bgm-main` | `bgm-main.mp3` | 背景音乐，MP3 | 约 9 秒，首尾无缝循环 | 循环播放 | 进入本关后循环播放，离开关卡即停止；轻快的购物氛围 | 代码合成占位音 | 中 |
| 保留占位 | `amb-heartbeat` | 音频 ID `level-05-wealth:amb-heartbeat` | `amb-heartbeat.wav` | 环境循环，WAV 或 MP3 | 约 1 秒，首尾无缝循环 | 循环；音量与速度随生命值变化 | 生命偏低时响起，越低越响越快；健康时静音 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-buy` | 音频 ID `level-05-wealth:sfx-buy` | `sfx-buy.wav` | 短音效，WAV 或 MP3 | 约 0.6 秒 | 单次触发，不循环 | 每次购买商品时播放 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-warning` | 音频 ID `level-05-wealth:sfx-warning` | `sfx-warning.wav` | 短音效，WAV 或 MP3 | 约 0.3 秒 | 单次触发，可重复 | 负债接近上限时约每 0.6 秒重复一次 | 代码合成占位音 | 中 |
| 保留占位 | `sfx-debt-crash` | 音频 ID `level-05-wealth:sfx-debt-crash` | `sfx-debt-crash.wav` | 短音效，WAV 或 MP3 | 约 0.8 秒 | 单次触发，不循环 | 负债达到上限失败时播放 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-collapse` | 音频 ID `level-05-wealth:sfx-collapse` | `sfx-collapse.wav` | 短音效，WAV 或 MP3 | 约 0.9 秒 | 单次触发，不循环 | 生命耗尽失败时播放 | 代码合成占位音 | 高 |

## 音频槽位说明

- 音频与图片一样按槽位管理：玩法只引用 `assets/soundSlots.ts` 导出的稳定 ID，占位合成与正式文件映射都在该文件内，替换音频不改玩法。
- 正式音频交付到 `art-delivery/level-05-wealth/`，文件名与上表一致；接入时在 `assets/soundSlots.ts` 对应条目补 `fileUrl`，并把文件放入 `assets/final/`。
- 短音效建议 WAV 或 MP3，背景音乐与环境循环建议 MP3；循环素材首尾必须无缝。正式文件缺失或加载失败时继续播放代码合成占位音，不会中断玩法。
- 流程层共用的按钮、过关、失败与倒计时提示音不属于本关，见 `src/shared/audio/ASSET_SLOTS.md`。

## 代码文本与配置

- 商品名称、图标顺序和单次负债增量位于 `content.ts` / `assetCatalog.ts`。
- 生命数字、负债数字、安全保持时间、购买反馈和动态操作引导均为代码文本。
- 公共 HUD、失败结算和重试属于框架 UI。

## 本关特殊说明

- 生命从 50 开始，每秒减少 6 点；购买恢复 18 点生命，上限 100。
- 生命降到 0 立即失败。
- 负债随时间缓慢下降；每次购买会增加 6 点负债。
- 负债达到 20 也会立即失败。
- 生命大于 0 且负债低于 20 并连续保持 10 秒通关。
- 商品点击区固定为 250×150，不支持按住连续购买。
- 本关没有跳过，失败结算只有重试。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`bg-main`、`product-card`、四张商品图标、`status-panel`、`icon-health`、`icon-debt`、`meter-frame`、`meter-fill`、`purchase-burst`
- 已移除左上角商品操作提示和底部固定规则说明；购买结果与资源风险统一显示在底部关卡引导中。
- 右侧状态面板仅展示核心生命与负债数值，不作为常驻提示面板。
- 暂缺槽位：`player-shared-idle` 继续使用共享占位；音频槽位 `bgm-main`、`amb-heartbeat`、`sfx-buy`、`sfx-warning`、`sfx-debt-crash`、`sfx-collapse` 均为代码合成占位，等待正式音频
- 与规格不同的文件及原因：无
- 需要主负责人决定的事项：共享无翼鸟最终外观
