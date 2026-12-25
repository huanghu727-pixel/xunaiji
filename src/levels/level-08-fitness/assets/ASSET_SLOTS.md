# level-08-fitness 素材交接清单

> 统一视觉基线：参考片尾 CG 的暖色像素风，使用棕色无翼鸟、粗黑描边、米白、砖红、橄榄绿和石灰灰，避免霓虹渐变与圆润玻璃拟态。以下占位和最终素材都按此方向交付。


- 关卡 ID：`level-08-fitness`
- 关卡标题：`健身`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-08-fitness`
- 正式素材目录：`src/levels/level-08-fitness/assets/final/`
- 交接缓存：`art-delivery/level-08-fitness/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前占位 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 待设计 | `bg-main` | `level-08-fitness:bg-main` | `bg-main.png` | 不透明静态图，PNG/WebP | 1280×720 | 左上角铺满 | 健身房环境背景；不得烘焙角色、器械、腿、哑铃和 UI | 米白健身房与砖红/橄榄绿像素色块 | 高 |
| 待设计 | `bench` | `level-08-fitness:bench` | `bench.png` | 透明静态图，PNG/WebP | 650×140 | 中心锚点，位于画面中部 | 健身躺椅；不要包含角色 | 灰色训练椅 | 中 |
| 待设计 | `leg` | `level-08-fitness:leg` | `leg.png` | 透明静态图，PNG/WebP | 140×70 | 中心锚点；左右复用，位置和角度由颤抖数值驱动 | 无翼鸟腿部与脚部；正式版应与共享角色一致 | 青绿色腿部与黄色脚 | 高 |
| 待设计 | `dumbbell` | `level-08-fitness:dumbbell` | `dumbbell.png` | 透明静态图，PNG/WebP | 280×70 | 中心锚点；随腿部颤抖并独立掉落 | 哑铃，必须与脚部动作分离 | 灰白哑铃 | 高 |
| 待设计 | `click-burst` | `level-08-fitness:click-burst` | `click-burst.png` | 透明静态图，PNG/WebP | 160×160 | 点击位置，单次放大淡出 | 快速点击反馈，不含文字 | 青色圆环 | 中 |
| 待设计 | `meter-frame` | `level-08-fitness:meter-frame` | `meter-frame.png` | 透明静态图，PNG/WebP | 360×30 | 左侧锚点，固定宽度 | 颤抖危险条外框 | 深色圆角槽框 | 高 |
| 待设计 | `meter-fill` | `level-08-fitness:meter-fill` | `meter-fill.png` | 透明静态图，PNG/WebP | 340×18 | 左侧锚点，宽度由真实颤抖值决定 | 颤抖数值填充层，颜色由 tint 区分 | 白色可染色填充条 | 高 |
| 待设计 | `danger-vignette` | `level-08-fitness:danger-vignette` | `danger-vignette.png` | 透明覆盖层，PNG/WebP | 1280×720 | 左上角铺满，危险值升高时淡入 | 危险提示边框，不包含文字 | 红色渐隐边框 | 中 |
| 保留占位 | `player-shared-idle` | `shared:wingless-bird:player-idle` | 不向本关单独交付 | 共享角色静态图，PNG/WebP | 本关显示 140×100 | 中心锚点，旋转后表现躺姿 | 无翼鸟身体，等待共享素材库；腿部独立 | 棕色无翼鸟像素轮廓 | 高（共享库） |

## 代码文本与配置

- 坚持时间、颤抖数值和操作提示为代码文本。
- 公共 HUD、失败结算和重试属于框架 UI，不是本关素材。
- 当前没有可听元素，因此无音频槽位。

## 本关特殊说明

- 本关没有“跳过”，失败结算只有“重试”。
- 抖动动画严格由内部 `tremor` 数值驱动，视觉幅度不能脱离真实失败判定。
- 点击降低 7 点，冷却 120ms；按住不会连续触发。
- 30 秒前达到 100 点时先播放 600ms 哑铃掉落，再进入失败结算。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`待填写`
- 暂缺槽位：`待填写`
- 与规格不同的文件及原因：`待填写`
- 需要主负责人决定的事项：`待填写`