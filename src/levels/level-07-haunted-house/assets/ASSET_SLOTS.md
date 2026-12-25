# level-07-haunted-house 素材交接清单

- 关卡 ID：`level-07-haunted-house`
- 关卡标题：`鬼屋探险`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-07-haunted-house`
- 正式素材目录：`src/levels/level-07-haunted-house/assets/final/`
- 交接缓存：`art-delivery/level-07-haunted-house/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前占位 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 待设计 | `ceiling` | `level-07-haunted-house:ceiling` | `ceiling.png` | 静态图，PNG/WebP | 1280×360 | 左上角铺满上半屏 | 第一视角天花板环境层，不含幽灵和出口 | 深紫天花板纹理 | 高 |
| 待设计 | `floor` | `level-07-haunted-house:floor` | `floor.png` | 静态图，PNG/WebP | 1280×360 | 左上角铺满下半屏 | 第一视角地板/透视环境层 | 暗色地板透视网格 | 高 |
| 待设计 | `wall-slice` | `level-07-haunted-house:wall-slice` | `wall-slice.png` | 可纵向拉伸纹理，PNG/WebP | 8×720 | 中心锚点；每列宽度约 8px、高度随射线距离变化 | 普通迷宫墙面的单列纹理。不得依赖图片尺寸计算碰撞 | 暗紫砖墙列 | 高 |
| 待设计 | `exit-wall` | `level-07-haunted-house:exit-wall` | `exit-wall.png` | 可纵向拉伸纹理，PNG/WebP | 8×720 | 中心锚点；命中出口墙面时替换普通墙列 | 出口墙面的单列高亮纹理，必须一眼识别 | 青绿色发光墙列 | 高 |
| 待设计 | `ghost` | `level-07-haunted-house:ghost` | `ghost.png` | 透明静态图，PNG/WebP | 140×180 | 中心锚点；按距离投影缩放；碰撞固定半径 0.4 迷宫单位 | 巡逻幽灵立绘。不要依赖透明边缘判定碰撞 | 半透明白色幽灵 | 高 |
| 待设计 | `danger-vignette` | `level-07-haunted-house:danger-vignette` | `danger-vignette.png` | 透明覆盖层，PNG/WebP | 1280×720 | 左上角铺满；勇气低或撞鬼时透明度上升 | 危险提示边框，不包含文字 | 红色渐隐边框 | 中 |

## 代码文本与配置

- 勇气数值、方向提示、幽灵警告和出口提示由代码文本显示。
- 迷宫地图、幽灵巡逻参数、视角、移动速度、勇气和出口坐标集中在 `config.ts` / `mechanics.ts`。
- 公共 HUD、失败结算和重试属于框架 UI，不是本关素材。
- 当前无可听元素，因此无音频槽位。

## 本关特殊说明

- 本关没有“跳过”，失败结算只有“重试”。
- 采用固定 8×8 迷宫与第一视角射线投影，不是俯视迷宫。
- 操作固定为 `↑/W` 前进、`←/A` 左转、`→/D` 右转，不提供后退键。
- 幽灵按固定正弦路径巡逻，碰撞额外扣勇气并有冷却。
- 勇气归零失败，抵达出口通关。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`待填写`
- 暂缺槽位：`待填写`
- 与规格不同的文件及原因：`待填写`
- 需要主负责人决定的事项：`待填写`