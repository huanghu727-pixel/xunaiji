# level-05-wealth 素材交接清单

> 统一视觉基线：参考片尾 CG 的暖色像素风，使用棕色无翼鸟、粗黑描边、米白、砖红、橄榄绿和石灰灰，避免霓虹渐变与圆润玻璃拟态。以下占位和最终素材都按此方向交付。


- 关卡 ID：`level-05-wealth`
- 关卡标题：`成为大款`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-05-wealth`
- 正式素材目录：`src/levels/level-05-wealth/assets/final/`
- 交接缓存：`art-delivery/level-05-wealth/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前占位 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 待设计 | `bg-main` | `level-05-wealth:bg-main` | `bg-main.png` | 不透明静态图，PNG/WebP | 1280×720 | 左上角铺满 | 左右分栏购物环境背景；不得烘焙商品、角色或数值 UI | 米白双栏购物界面与砖红色块 | 高 |
| 待设计 | `product-card` | `level-05-wealth:product-card` | `product-card.png` | 透明或静态图，PNG/WebP | 250×150 | 中心锚点；四张卡复用，点击区固定 250×150 | 商品卡片底图，商品文字由配置和代码叠加；不使用透明边缘做点击判定 | 深蓝卡片与青色商品轮廓 | 高 |
| 待设计 | `status-panel` | `level-05-wealth:status-panel` | `status-panel.png` | 透明静态图，PNG/WebP | 390×500 | 中心锚点，位于右栏 | 角色与负债/生命状态面板底图，不包含数值 | 深色圆角面板 | 高 |
| 待设计 | `icon-debt` | `level-05-wealth:icon-debt` | `icon-debt.png` | 透明静态图，PNG/WebP | 42×42 | 中心锚点，位于负债条上方 | 负债图标，需与生命图标明显区分 | 珊瑚色账单 | 中 |
| 待设计 | `icon-life` | `level-05-wealth:icon-life` | `icon-life.png` | 透明静态图，PNG/WebP | 42×42 | 中心锚点，位于生命条上方 | 生命图标 | 青色心形 | 中 |
| 待设计 | `meter-frame` | `level-05-wealth:meter-frame` | `meter-frame.png` | 透明静态图，PNG/WebP | 320×26 | 左侧锚点；横向固定宽度 | 负债和生命共用的数值条框 | 深色圆角槽框 | 高 |
| 待设计 | `meter-fill` | `level-05-wealth:meter-fill` | `meter-fill.png` | 透明静态图，PNG/WebP | 300×16 | 左侧锚点；宽度按真实数值比例缩放，颜色由 tint 区分 | 两根数值条的填充层；不得用视觉长度替代内部判定 | 白色可染色填充条 | 高 |
| 待设计 | `meter-fill` | `level-05-wealth:meter-fill` | `meter-fill.png` | 透明静态图，PNG/WebP | 300×16 | 左侧锚点；宽度按真实数值比例缩放，颜色由 tint 区分 | 两根数值条的填充层；不得用视觉长度替代内部判定 | 白色可染色填充条 | 高 |
| 待设计 | `purchase-burst` | `level-05-wealth:purchase-burst` | `purchase-burst.png` | 透明静态图，PNG/WebP | 150×150 | 商品中心，单次放大淡出 | 商品购买点击反馈；不包含文字 | 金色圆环 | 中 |
| 保留占位 | `player-shared-idle` | `shared:wingless-bird:player-idle` | 不向本关单独交付 | 共享角色静态图，PNG/WebP | 本关显示 80×88 | 中心锚点，位于右栏 | 无翼鸟主角，等待共享素材库统一替换 | 棕色无翼鸟像素轮廓 | 高（共享库） |

## 代码文本与配置

- 商品名称和数量位于 `content.ts`；当前四个商品均为明确占位。
- 负债、生命、剩余时间和购买反馈为代码文本。
- 公共 HUD、失败结算和重试均为框架 UI，不是本关素材。
- 当前无可听元素，因此无音频槽位。

## 本关特殊说明

- 本关没有“跳过”，失败结算只有“重试”。
- 商品点击必须同时让负债 +12、生命 +12；内部数值与显示条长度分离。
- 本关维持 20 秒；负债达到 100 或生命降到 0 即失败。
- 商品点击区固定为 250×150，不支持按住连续购买。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`待填写`
- 暂缺槽位：`待填写`
- 与规格不同的文件及原因：`待填写`
- 需要主负责人决定的事项：`待填写`