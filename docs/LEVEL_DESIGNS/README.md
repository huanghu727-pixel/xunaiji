# 关卡设计总目录

这个目录存放主负责人为每个正式关卡写好的玩法设计提示词。它不是给队友的素材清单，而是给编码 AI 的“这一关要做什么”的正式输入。

## 使用方式

- 每个关卡一个 Markdown 文件，文件名与未来的关卡 ID 保持一致：`level-02-forest.md`。
- 复制 `_TEMPLATE.md` 填写；`_` 开头文件只是模板，不当作关卡。
- 实现某一关时，让 AI 阅读 `docs/LEVEL_DESIGNS/COMMON.md`、`docs/LEVEL_DESIGNS/<关卡ID>.md`，并遵守 `docs/AI_KICKOFF_PROMPT.md` 第 2 节的通用实现规则。
- 设计里不要提前把最终美术/音效定死；美术方向写“创作方向”即可。真正需要队友交付的素材规格，由编码 AI 从玩法反推写入 `src/levels/<关卡ID>/assets/ASSET_SLOTS.md`。

## 状态说明

| 状态 | 含义 |
| --- | --- |
| 草案 | 还没最终确认，AI 不应直接实现 |
| 已确认 | 玩法设计已经确定，可以开始实现 |
| 实现中 | 关卡代码或占位素材正在开发 |
| 已完成 | 占位玩法与素材槽位已交付 |
| 已接入素材 | 队友正式素材已经替换进关卡 |

## 关卡列表

| 设计文件 | 关卡 ID | 排序 order | 标题 | 设计状态 | 代码状态 | 素材状态 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [level-01-jump.md](level-01-jump.md) | `level-01-jump` | 1 | 跳跃 | 已确认 | 未实现 | 未交付 | 不可正常通关；伤痕达 3 的失败结算出现跳过 |
| [level-02-storytelling.md](level-02-storytelling.md) | `level-02-storytelling` | 2 | 学讲故事 | 已确认 | 未实现 | 未交付 | 每次选择失败；尝试完四个选项后的结算出现跳过 |
| [level-03-sleep.md](level-03-sleep.md) | `level-03-sleep` | 3 | 戒掉久睡 | 已确认 | 未实现 | 未交付 | 不可正常通关；保持睁眼超过 30 秒后的失败结算出现跳过 |
| [level-04-performance.md](level-04-performance.md) | `level-04-performance` | 4 | 业绩第一 | 已确认 | 未实现 | 未交付 | 维持文件高度在安全区间 30 秒通关；无跳过 |
| [level-05-wealth.md](level-05-wealth.md) | `level-05-wealth` | 5 | 成为大款 | 已确认 | 未实现 | 未交付 | 商品同时影响负债和生命；维持达标一段时间通关；无跳过 |
| [level-06-racing.md](level-06-racing.md) | `level-06-racing` | 6 | 飙车 | 已确认 | 未实现 | 未交付 | 倒计时内避开车辆到达终点；撞车减速；无跳过 |
| [level-07-haunted-house.md](level-07-haunted-house.md) | `level-07-haunted-house` | 7 | 鬼屋探险 | 已确认 | 未实现 | 未交付 | 第一视角迷宫；勇气归零前到达出口；无跳过 |
| [level-08-fitness.md](level-08-fitness.md) | `level-08-fitness` | 8 | 健身 | 已确认 | 未实现 | 未交付 | 点击压住腿部颤抖，坚持 30 秒通关；无跳过 |

通用设定见 [COMMON.md](COMMON.md)。填完设计文件后，在表格里补一行，方便查看整体进度。
