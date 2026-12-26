# level-06-racing 素材交接清单

> 统一视觉基线：暖橙黄昏赛车场 pixel art。砖石看台、格纹广告牌、彩旗、红白护栏和暖色赛道；角色不烘焙进背景，车辆、道路和终点保持独立分层。

- 关卡 ID：`level-06-racing`
- 关卡标题：`飙车`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-06-racing`
- 正式素材目录：`src/levels/level-06-racing/assets/final/`
- 交接缓存：`art-delivery/level-06-racing/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前实现 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 已接入 | `bg-main` | `level-06-racing:bg-main` | `bg-main.png` | 不透明静态图，PNG | 1280×720 | 左上角铺满 | 黄昏天空、左右砖石看台、人群和场外地面；不得烘焙道路、车辆、终点或文字 | 暖橙天空、格纹广告牌、看台和红白护栏 | 高 |
| 已接入 | `track-banner` | `level-06-racing:track-banner` | `track-banner.png` | 透明静态图，PNG | 1280×200 | 左上角铺满宽度，覆盖赛道顶部 | 赛道上方悬挂的三角彩旗；不得包含车辆或文字 | 奶油、珊瑚、黄色与蓝灰彩旗 | 中 |
| 已接入 | `road-segment` | `level-06-racing:road-segment` | `road-segment.png` | 静态图，PNG | 480×32 | 中心锚点；垂直重复组成笔直赛道 | 单段沥青路面，含红白路肩；不含车道虚线和车辆 | 暖灰沥青和红白相间路肩 | 高 |
| 已接入 | `lane-mark` | `level-06-racing:lane-mark` | `lane-mark.png` | 透明静态图，PNG | 8×76 | 中心锚点，可复用滚动 | 车道虚线；滚动位置由速度驱动 | 淡奶油色短线 | 中 |
| 已接入 | `player-car` | `level-06-racing:player-car` | `player-car.png` | 透明静态图，PNG | 76×132 | 中心锚点；碰撞固定为 55×100 | 玩家红色双门跑车俯视图，需与黄色交通车明显区分 | 红色运动跑车、黑色车窗与黄色车灯 | 高 |
| 已接入 | `traffic-car` | `level-06-racing:traffic-car` | `traffic-car.png` | 透明静态图，PNG | 68×120 | 中心锚点；碰撞固定约 49×90 | 其他车辆，至少一种；与玩家车颜色轮廓区分 | 黄色紧凑车、蓝灰车窗 | 高 |
| 已接入 | `finish-line` | `level-06-racing:finish-line` | `finish-line.png` | 静态图，PNG | 480×60 | 中心锚点；接近终点时从上方移向玩家 | 黑白格终点带；不得包含文字 | 双排黑白格纹终点线 | 高 |
| 已接入 | `collision-flash` | `level-06-racing:collision-flash` | `collision-flash.png` | 透明静态图，PNG | 180×180 | 玩家车辆中心，单次放大淡出 | 撞车瞬间视觉反馈；碰撞本身立即判定失败 | 黄白珊瑚色像素冲击爆点 | 中 |
| 保留占位 | `bgm-main` | 音频 ID `level-06-racing:bgm-main` | `bgm-main.mp3` | 背景音乐，MP3 | 约 7 秒，首尾无缝循环 | 循环播放 | 进入本关后循环播放，离开关卡即停止；D 大调黄昏兜风主题，旋律用柔和拨弦音色 | 代码合成占位音 | 中 |
| 保留占位 | `amb-engine` | 音频 ID `level-06-racing:amb-engine` | `amb-engine.wav` | 环境循环，WAV 或 MP3 | 约 0.5 秒，首尾无缝循环 | 循环；播放速率与音量随车速变化 | 引擎声；只用低次谐波叠成圆润低鸣，车速越高音调越高、声音越大 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-crash` | 音频 ID `level-06-racing:sfx-crash` | `sfx-crash.wav` | 短音效，WAV 或 MP3 | 约 0.7 秒 | 单次触发，不循环 | 撞上其他车辆失败时播放 | 代码合成占位音 | 高 |

## 音频槽位说明

- 音频与图片一样按槽位管理：玩法只引用 `assets/soundSlots.ts` 导出的稳定 ID，占位合成与正式文件映射都在该文件内，替换音频不改玩法。
- 正式音频交付到 `art-delivery/level-06-racing/`，文件名与上表一致；接入时在 `assets/soundSlots.ts` 对应条目补 `fileUrl`，并把文件放入 `assets/final/`。
- 短音效建议 WAV 或 MP3，背景音乐与环境循环建议 MP3；循环素材首尾必须无缝。正式文件缺失或加载失败时继续播放代码合成占位音，不会中断玩法。
- 流程层共用的按钮、过关、失败与倒计时提示音不属于本关，见 `src/shared/audio/ASSET_SLOTS.md`。

## 代码文本与配置

- 比赛用时、车速、赛程进度、超车次数和动态操作引导为代码文本。
- 当前没有直接显示无翼鸟；本关画面只表现驾驶和车流。
- 失败结算、重试和顶部 HUD 属于公共流程，不是本关素材。

## 本关特殊说明

- 本关没有“跳过”，失败结算只有“重试”。
- 车速会随时间自动提高，按住 W/↑ 会额外加速。
- 撞到任何其他车辆都会立即失败，失败结算只提供重试。
- 赛道 180 单位、基础速度 2.4、最高速度 9；自然提速、按键加速、转向、碰撞减速与超车统计集中在 `config.ts` / `index.ts`。
- 左右移动、加速和碰撞判定全部集中在 `config.ts`，视觉尺寸不参与判定。
- 赛道由多段 `road-segment` 垂直排列组成笔直赛道；转向只改变位置和车身角度，不改变固定碰撞体。
- 当前玩法为无倒计时冲刺赛，撞到其他车辆立即失败；车流生成间隔和下落速度随时间持续加快。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`bg-main`、`track-banner`、`road`、`lane-mark`、`player-car`、`traffic-car`、`finish-line`、`collision-flash`
- 已移除底部固定操作说明；关卡引导会根据车流、车速和终点状态更新。
- 暂缺槽位：音频槽位 `bgm-main`、`amb-engine`、`sfx-crash` 均为代码合成占位，等待正式音频
- 与规格不同的文件及原因：`traffic-car.png` 为 68×120，游戏内显示高度仍按配置缩放
- 需要主负责人决定的事项：无
