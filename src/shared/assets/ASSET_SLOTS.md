# 共享素材槽位

> 无翼鸟是八关共用角色。关卡不得各自定义第二套角色 key；正式共享素材到位后，应保持稳定 key 不变并优先于各关代码占位加载。

| 状态 | 槽位 ID | Phaser key | 当前文件 | 类型与格式 | 尺寸 | 用途与限制 |
| --- | --- | --- | --- | --- | --- | --- |
| 保留占位 | `wingless-bird-idle` | `shared:wingless-bird:player-idle` | `src/shared/assets/placeholder/wingless-bird-idle.png` | 透明背景像素图，PNG | 80×88 | 朝右待机形态；脚底对齐，游戏内按 80×88 显示。它是共享占位，不是最终鸟形象定稿 |
| 保留占位 | `wingless-bird-head` | `shared:wingless-bird:head` | `src/shared/assets/placeholder/wingless-bird-head.png` | 透明背景像素图，PNG | 400×260 | 第三关躺床头部基底，朝左、只包含头部，不含脖子、眼睛和眼皮；眼窝供独立眼睛状态和黑眼圈层叠加。不是最终鸟形象定稿 |

## 替换规则

- 正式文件未来放在 `src/shared/assets/final/wingless-bird-idle.png` 和 `src/shared/assets/final/wingless-bird-head.png`。
- 替换时必须保留 `shared:wingless-bird:player-idle` 与 `shared:wingless-bird:head` 两个稳定 key。
- 显示尺寸、物理体尺寸和脚底对齐由各关明确配置，不根据图片透明边界计算。
- 若正式素材需要改变角色比例或动作，应先确认会受影响的关卡和碰撞偏移。
