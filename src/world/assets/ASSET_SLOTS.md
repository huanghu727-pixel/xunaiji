# world 素材交接清单

> 当前为选关地图与建筑通道初版。地图、建筑、门和小物件由 Phaser 代码绘制占位；后续接入正式素材时保持碰撞、交互半径和触发逻辑不变。

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 建议文件名 | 规格 | 用途与限制 |
| --- | --- | --- | --- | --- | --- |
| 保留占位 | `world-player-idle` | `world:kiwi-idle` | `kiwi-world-idle.png` | 静态图 PNG，本关显示 74×82 | 世界地图和建筑通道共用的 Kiwi 静态占位，继续使用共享棕色小鸟形象；碰撞体固定 42×58 |
| 待设计 | `world-map-bg` | `world:map-bg` | `map-bg.png` | 1280×720，不透明 | 世界地图地面、道路和环境背景；不得烘焙建筑和角色 |
| 待设计 | `phase-building-base` | `world:phase-building` | 三张阶段建筑底图 | 270×270，透明或独立建筑图 | 三个阶段建筑底图；锁定、可进入、已完成状态由代码叠加 |
| 待设计 | `corridor-bg-phase-1` | `world:corridor-phase-1` | `corridor-phase-1.png` | 1280×720，不透明 | 第一阶段通道背景 |
| 待设计 | `corridor-bg-phase-2` | `world:corridor-phase-2` | `corridor-phase-2.png` | 1280×720，不透明 | 第二阶段通道背景 |
| 待设计 | `corridor-bg-phase-3` | `world:corridor-phase-3` | `corridor-phase-3.png` | 1280×720，不透明 | 第三阶段通道背景 |
| 待设计 | `level-gate` | `world:level-gate` | `level-gate.png` | 128×238，透明 | 关卡门底图；完成、可挑战、锁定覆盖层独立 |
| 待设计 | `gate-state-overlay` | `world:gate-state` | 三种状态图 | 128×238，透明 | 门状态、锁和完成标记 |
| 待设计 | `corridor-interactables` | `world:corridor-interactables` | 按阶段拆分的透明小物件 | 建议 48×48 至 64×64 | 关卡主题互动物：练习墩、故事书、闹钟、文件堆、购物袋、方格旗、幽灵灯、小杠铃；点击与说明由代码控制 |
| 待设计 | `gate-easter-egg` | `world:gate-easter-egg` | `gate-easter-egg.png` | 32×40，透明 | 关卡通关后出现在门前的小彩蛋；每关使用 tint 或独立纹理区分 |
| 待设计 | `interactable-sign` | `world:interactable-sign` | `interactable-sign.png` | 64×64，透明 | 路牌 |
| 待设计 | `interactable-mailbox` | `world:interactable-mailbox` | `interactable-mailbox.png` | 64×64，透明 | 邮箱 |
| 待设计 | `interactable-bench` | `world:interactable-bench` | `interactable-bench.png` | 80×64，透明 | 长椅 |
| 待设计 | `interactable-fountain` | `world:interactable-fountain` | `interactable-fountain.png` | 96×96，透明 | 许愿池 |

## 当前代码占位

- 地图建筑、通道、关卡门和小物件均为 Phaser 图形绘制；路牌、邮箱、长椅、许愿池及八个关卡主题互动物按名称绘制独立造型。
- 建筑状态和关卡门状态由 `worldState.ts` 计算，不依赖图片外观。
- 建筑进入半径固定；关卡门使用整身进入矩形范围判定，不随图片边界改变。交互提示使用道具上方的小气泡，包含 `E` 键帽、名称和弹出动画，离开后隐藏。
- 已通关关卡不会自动重复触发，整身进入门口范围后按 `E / Enter` 再次挑战。
- 关卡结果页只显示成功/失败、首次彩蛋名称和“按任意键回到建筑”，不提供重试按钮。
- world:map-bg、建筑和门素材接入前，现有代码占位应继续可运行。
- 第一阶段建筑使用破损、倾斜和轻微摇晃表现；第二阶段使用脚手架、修补布和警示条；第三阶段使用完整屋顶、立柱、灯光和装饰。
- 通道互动物只展示关卡主题和轻量文字，不解锁关卡、不改变完成状态。
- 通关彩蛋只在该关卡被视为通关后出现；第一阶段 skipped 记录同样显示彩蛋。