# level-03-sleep 素材交接清单

> 统一视觉基线：延续第二关的夜晚像素风。场景是一座深色木质卧室，台灯提供局部暖光；画面中央是一张纵向摆放的木床；无翼鸟头部枕在床头的枕头上，身体藏在被子下。头部、分帧眼睛和黑眼圈保持独立图层，闭眼进度由代码控制。

- 关卡 ID：`level-03-sleep`
- 关卡标题：`戒掉久睡`
- 逻辑画布：`1280 × 720`
- 参考画面：运行 `npm run dev` 后打开 `http://127.0.0.1:5173/?level=level-03-sleep`
- 正式素材目录：`src/levels/level-03-sleep/assets/final/`
- 交接缓存：`art-delivery/level-03-sleep/`
- 状态枚举：`待设计` / `已交付` / `已接入` / `保留占位`

## 槽位清单

| 状态 | 槽位 ID | Phaser key | 交付文件名 | 类型与格式 | 尺寸/时长 | 锚点、定位与动画 | 用途、画面内容与限制 | 当前实现 | 优先级 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 已接入 | `bg-main` | `level-03-sleep:bg-main` | `bg-main.png` | 不透明静态图，PNG | 1280×720 | 左上角铺满 | 夜晚卧室环境。不得烘焙床架、被子、角色头部、眼睛、眼皮、黑眼圈和 UI | 深色墙面、星夜窗、书架、床头柜和暖黄台灯 | 高 |
| 已接入 | `bed-base` | `level-03-sleep:bed-base` | `bed-base.png` | 透明静态图，PNG | 520×520 | 底边中心锚点；纵向放在画面中央 | 纵向床架、顶部床头板、床垫和枕头；不包含角色和被子 | 深木床头板、米白枕头、纵向床垫和床腿 | 高 |
| 已接入 | `blanket-body` | `level-03-sleep:blanket-body` | `blanket-body.png` | 透明静态图，PNG | 420×320 | 底边中心锚点，纵向覆盖床垫下半段 | 盖住无翼鸟身体的被子；不包含头部、眼睛或文字 | 砖红拼布被、缝线和被沿 | 高 |
| 保留占位 | `player-head-shared` | `shared:wingless-bird:head` | 不向本关单独交付 | 共享头部静态图，PNG | 400×260 | 中心锚点；显示 400×260，朝左枕在床上 | 无翼鸟头部基底，与共享角色库保持同一设定；眼窝留给独立层，不烘焙眼睛、眼皮和黑眼圈 | `shared/assets/placeholder/wingless-bird-head.png` | 高（共享库） |
| 已接入 | `eye-states` | `level-03-sleep:eye-states` | `eye-states.png` | 横向 spritesheet，PNG | 1008×78；8 帧，单帧 126×78 | 中心锚点，固定在头部眼窝；按闭合进度切换帧 | 从全睁、眯眼到完全闭眼的 8 帧眼睛状态。上下眼皮都绘制在眼裂内部，不再使用矩形眼皮层；不包含黑眼圈 | 8 帧暖白眼白、金棕虹膜和逐步合拢的眼皮 | 高 |
| 已接入 | `dark-circle` | `level-03-sleep:dark-circle` | `dark-circle.png` | 透明静态图，PNG | 160×100 | 中心锚点；位于眼球后方，尺寸随阶段轻微放大 | 眼周黑眼圈层。透明度由阶段控制，不得烘焙进头部或背景 | 深紫黑眼圈像素层 | 高 |
| 已接入 | `click-burst` | `level-03-sleep:click-burst` | `click-burst.png` | 透明静态图，PNG | 180×180 | 眼睛中心锚点；单次放大淡出 | 点击撑眼反馈；不要包含文字 | 金色像素光环和放射线 | 中 |
| 保留占位 | `bgm-main` | 音频 ID `level-03-sleep:bgm-main` | `bgm-main.mp3` | 背景音乐，MP3 | 约 15 秒，首尾无缝循环 | 循环播放 | 进入本关后循环播放，离开关卡即停止；缓慢的摇篮曲风格 | 代码合成占位音 | 中 |
| 保留占位 | `amb-heartbeat` | 音频 ID `level-03-sleep:amb-heartbeat` | `amb-heartbeat.wav` | 环境循环，WAV 或 MP3 | 约 1 秒，首尾无缝循环 | 循环；音量与速度随眼皮闭合程度变化 | 眼皮闭合超过四成后逐渐响起，完全闭合前最响 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-eye-pop` | 音频 ID `level-03-sleep:sfx-eye-pop` | `sfx-eye-pop.wav` | 短音效，WAV 或 MP3 | 约 0.1 秒 | 单次触发，不循环 | 每次点击撑开眼皮时播放；音高随闭合程度降低 | 代码合成占位音 | 高 |
| 保留占位 | `sfx-yawn` | 音频 ID `level-03-sleep:sfx-yawn` | `sfx-yawn.wav` | 短音效，WAV 或 MP3 | 约 0.9 秒 | 单次触发，不循环 | 黑眼圈阶段每升一级播放一次 | 代码合成占位音 | 中 |
| 保留占位 | `sfx-fall-asleep` | 音频 ID `level-03-sleep:sfx-fall-asleep` | `sfx-fall-asleep.wav` | 短音效，WAV 或 MP3 | 约 1.1 秒 | 单次触发，不循环 | 眼睛完全闭上、进入失败结算时播放 | 代码合成占位音 | 高 |

## 音频槽位说明

- 音频与图片一样按槽位管理：玩法只引用 `assets/soundSlots.ts` 导出的稳定 ID，占位合成与正式文件映射都在该文件内，替换音频不改玩法。
- 正式音频交付到 `art-delivery/level-03-sleep/`，文件名与上表一致；接入时在 `assets/soundSlots.ts` 对应条目补 `fileUrl`，并把文件放入 `assets/final/`。
- 短音效建议 WAV 或 MP3，背景音乐与环境循环建议 MP3；循环素材首尾必须无缝。正式文件缺失或加载失败时继续播放代码合成占位音，不会中断玩法。
- 流程层共用的按钮、过关、失败与倒计时提示音不属于本关，见 `src/shared/audio/ASSET_SLOTS.md`。

## 代码文本与配置

- 睁眼时间、眼皮闭合百分比、黑眼圈阶段和动态操作引导由代码文本显示，不是图片素材。
- 顶部关卡名、重新开始和退出属于框架 HUD；失败结算和按钮属于公共流程 UI。

## 本关特殊说明

- `eye-states` 的帧序号由统一的 `closure` 数值控制；黑眼圈透明度由阶段数值控制，不得只做静态动画。
- 点击降低闭合值的幅度、冷却、闭合速度和黑眼圈阶段全部集中在 `config.ts`。
- 到达 15 秒时会强制完成最终闭眼并进入失败结算，玩家不能无限点击把计时继续拖延；15 秒只决定失败结算是否出现“跳过”。
- 无翼鸟头部必须等待共享素材库，本关不单独定稿物种外观。
- 床架与被子可分开替换；被子图层必须盖住头部下方，画面只露出头部。视觉调整不得改变闭眼判定、计时和点击逻辑。
- 交付顺序建议：`bg-main`、纵向 `bed-base`、`blanket-body`、`eye-states`、黑眼圈、点击反馈，最后由共享库提供头部。
- 已移除左上角常驻提示面板；顶部只保留无底板的睁眼时间与眼皮状态。
- 底部统一关卡引导会根据闭眼进度、黑眼圈阶段和目标时间更新提示。

## 交付回执（队友或接入 AI 填写）

- 已交付槽位：`bg-main`、`bed-base`、`blanket-body`、`eye-states`、`dark-circle`、`click-burst`
- 暂缺槽位：`player-head-shared` 继续使用共享占位，等待共享素材库定稿；音频槽位 `bgm-main`、`amb-heartbeat`、`sfx-eye-pop`、`sfx-yawn`、`sfx-fall-asleep` 均为代码合成占位，等待正式音频
- 与规格不同的文件及原因：无
- 需要主负责人决定的事项：共享无翼鸟最终头部尺寸、表情和动画状态
