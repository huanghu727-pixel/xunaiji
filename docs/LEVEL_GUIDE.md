# 关卡实现与素材接入指南

这份指南面向主负责人和负责编码的 AI。主负责人负责所有关卡的玩法、代码与最终整合；队友只设计和交付素材，不直接改代码。队友具体如何交付素材见 `docs/ASSET_HANDOFF_GUIDE.md`。

开始前先读根目录 `PROJECT.md`。关卡应该像一个插件：**有自己的目录、自己的素材槽位和自己的玩法，不依赖其他关卡的内部实现。**

## 1. 创建关卡目录

在 `src/levels/` 下复制模板：

```powershell
Copy-Item -Recurse src\levels\_template src\levels\level-02-your-topic
```

目录名规则：

- 以 `level-` 开头；
- 两位以上数字，例如 `02`、`10`；
- 后面只使用小写英文、数字和连字符，例如 `level-02-forest`；
- 只有 `level-*/index.ts` 会被自动发现，`_template` 不会进入游戏。

## 2. 修改元数据

```ts
export const metadata: LevelMetadata = {
  id: 'level-02-forest',       // 必须与文件夹名完全一致
  title: '迷雾森林',            // HUD 中显示的名称
  order: 2,                    // 唯一的正整数；越小越靠前
  summary: '用一句话说明玩法。',
};
```

- 发布后不要修改已上线关卡的 `id`，否则已有本地存档无法对应。
- `order` 不能与其他关卡重复；可在中间插入 15、25 等序号。
- 启动时会自动校验，错误会列出文件夹名与原因；不要删除校验逻辑。

## 3. 场景生命周期

每关继承 `LevelScene`。不需要自己创建 `Phaser.Game`。

```ts
class ForestLevelScene extends LevelScene {
  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    // 准备本关素材：占位纹理或正式资源
  }

  protected buildLevel(): void {
    // 创建场景对象、物理碰撞、输入与通关条件
  }

  protected teardownLevel(): void {
    // 可选：清理本关自己挂在全局的监听或订阅
  }

  public update(_time: number, _delta: number): void {
    // 可选：每帧更新
  }
}
```

不要覆盖 `init()`、`preload()` 或 `create()`。框架用它们注入运行时上下文、清理场景并调用你的钩子。

只有调用下面的方法才会告诉框架“本关完成”：

```ts
this.completeLevel();
```

可附带可选分数 `this.completeLevel({ score: 120 })`，但当前流程和存档只使用完成状态与用时，不展示分数。基类会忽略重复完成；前七关完成后流程层显示公共“本关完成”页，由玩家点击“下一关”，第八关通关后会直接自动播放专属结局。

关卡判定失败时调用 `this.failLevel({ title, message, allowSkip?, allowRetry? })`，流程层会显示原生 DOM 失败结算。元数据显式设置 `skipAfterFailure: true` 是显示“跳过”的总开关；本次失败的 `allowSkip` 可继续限制它，`allowRetry: false` 可隐藏重试。失败后的重试会以 `isRetryAttempt === true` 重新进入，顶部“重新开始”会以普通首次进入重置。跳过资格和“保存为已完成再进入下一关”的顺序由流程层统一处理，关卡不要自行调用下一关。第四关及以后必须保持跳过总开关关闭。

注意：

- 不要自己 `scene.start()` 下一关、播放片尾、修改 `location.href` 或操作结算页。
- 不要自己写 `localStorage`；进度由 `ProgressStore` 与 `App` 统一管理。
- Phaser 会自动清理本场景的显示对象、物理对象和 `this.time` 计时器；自己挂到 `window`、全局事件总线或 `setInterval` 上的东西必须在 `teardownLevel()` 里移除。
- 关卡若提供“放弃”按钮，可调用 `this.abandonLevel()`；顶部 HUD 始终提供重新开始与退出。

## 4. 可替换素材层（必做）

每个正式关卡都不能把占位图形和玩法逻辑揉在一起。实现时至少采用以下结构：

```text
src/levels/level-02-forest/
  index.ts                         玩法
  assets/
    ASSET_SLOTS.md                 队员看的交付清单
    assetCatalog.ts                槽位 ID、Phaser key、当前加载入口
    placeholderAssets.ts           占位纹理
    soundSlots.ts                  可听槽位 ID、占位合成与正式音频映射
    final/                         接入后的正式素材
```

### 4.1 稳定槽位

`assetCatalog.ts` 负责导出稳定 key，例如：

```ts
export const ASSET_KEYS = {
  background: 'level-02-forest:bg-main',
  player: 'level-02-forest:player-idle',
  platform: 'level-02-forest:platform-ground',
  goal: 'level-02-forest:goal-gate',
  jumpSfx: 'level-02-forest:sfx-jump',
} as const;
```

玩法代码只引用 `ASSET_KEYS.player` 这类标识，不要把 `'player'`、`'hero.png'`、`'forest-bg'` 等字符串散落在多个函数中。占位阶段和最终素材阶段必须使用同一个 key。

可听槽位同理放在 `assets/soundSlots.ts`：导出 `SOUND_SLOTS`（以关卡 ID 为前缀的稳定 ID）和 `LEVEL_SOUNDS`（每个槽位的类型、音量、占位合成与可选的正式文件 `fileUrl`）。玩法只用 `sound.play(SOUND_SLOTS.jump)`、`sound.startLoop(SOUND_SLOTS.bgm)`、`sound.setLoop(...)`、`sound.stopLoop(...)` 触发，不接触文件名或合成细节。循环音乐与环境音在 `teardownLevel()` 中停止；流程层离开关卡时也会统一兜底停止。

### 4.2 占位与正式素材隔离

占位阶段在 `placeholderAssets.ts` 中生成可辨认的纹理，例如 `scene.make.graphics(...).generateTexture(key, width, height)`；把 `prepareLevelAssets(scene)` 或 `loadLevelAssets(scene)` 作为 `preloadLevel()` 中的统一入口。

接入正式素材时，只改 `assets/` 内实现：

- 在 `final/` 放入网页优化后的文件；
- 在素材模块中 `import` 文件并用同一个 key 注册；
- 音频在 `soundSlots.ts` 对应条目补 `fileUrl`；引擎优先播放文件，缺失或加载失败时回退到占位合成；
- 不改关卡坐标、物理重力、碰撞体、触发区、输入、胜负条件和流程。

如果新素材必须改变布局或机制，接入 AI 应停止并报告影响，得到主负责人同意后再改玩法。

### 4.3 尺寸、锚点与碰撞

- 碰撞体与可见图像分开设置。示例：玩家贴图可以是 96×96，但 `body.setSize(34, 48)` 与 offset 由玩法明确给出，不能依赖图片透明边界自动裁剪碰撞。
- 平台、危险物和拾取区的判定范围由玩法数值决定；素材略大或略小不应改变手感和通关路线。
- 为每张图写明预期展示尺寸、原点/锚点、是否按比例缩放。背景目标为 1280×720 并铺满；独立实体透明背景。
- 背景只画环境，不把角色、可交互物品、危险物或独立滚动的前景烘焙进去；需要分层的分别建槽位。
- 动画若需要，采用横向 spritesheet，并在清单中明确帧数、单帧宽高、帧率、循环和触发状态。没有动画规划时先提供静态槽位，不要临时让队友猜帧规格。
- 音频槽位要区分背景音乐、循环环境音、单次短音效；占位可以静音，但不能因为文件缺失导致运行时报错。

### 4.4 `ASSET_SLOTS.md`

从真实玩法推导并填写所有槽位，模板位于 `src/levels/_template/assets/ASSET_SLOTS.md`。要求：

- 每个可见或可听的外部元素有唯一槽位；
- 代码用到的每个外部素材 key 都在清单中，清单中每个 `已接入` 槽位都能找到对应文件；
- 背景、玩家、每种平台、障碍/敌人/机关、拾取物、终点、需要独立运动的前景、音效/BGM 按实际需要拆开；
- 代码直接绘制的文字/UI要说明“代码文本，不是素材”，不要假造槽位；
- 当前没有正式文件时状态是 `待设计` 或 `保留占位`，正式放入后变 `已接入`。

队友不需要读 `index.ts`。`ASSET_SLOTS.md` 写得是否自足，直接决定她能否顺畅设计素材。

## 5. 输入、物理与独立测试

框架创建 Arcade Physics，初始全局重力 `{ x: 0, y: 1500 }`，逻辑画布 1280×720，`FIT` 缩放。需要不同重力或世界边界可在本关物理世界中调整，不要修改全局设置影响其他关卡。

当前没有内置演示关卡。新关卡应以 `src/levels/_template/` 和上一节的素材槽位约定为参考，不要把一次性代码绘制当成正式素材结构。

开发测试：

```powershell
npm run dev
```

打开：

```text
http://127.0.0.1:5173/?level=level-02-forest
```

只有开发服务器识别该直达参数，生产构建不开放跳关。至少检查：

- 开发直达能进入关卡，控制台无未处理错误；
- 目标能达成，通关后只推进一关；
- 重新开始后计时器、输入监听和对象不会叠加；
- 从标题、片头或继续游戏进入也正常；
- 进入每一关前会先播放对应的 `level-01-intro.mp4` 至 `level-08-intro.mp4`；第四关和第六关会先播放阶段引入，再播放关卡开场；
- 最后一关完成会先进入第八关专属结局，再进入正式结尾 CG；
- 每个占位都能在 `ASSET_SLOTS.md` 找到对应槽位。

## 6. 接入队友交付的正式素材

队友把文件放在 `art-delivery/<level-id>/` 并附 `DELIVERY.md`。具体交付规则见 `docs/ASSET_HANDOFF_GUIDE.md`。

接入时使用 `docs/AI_KICKOFF_PROMPT.md` 的素材接入提示词，按以下顺序：

1. 读清单与 `DELIVERY.md`，核对文件是否存在、格式/尺寸/帧数/音频时长是否符合。
2. 对符合的素材，把最终网页文件放入该关卡 `assets/final/`，在素材模块里映射到原 key；音频在 `assets/soundSlots.ts` 对应条目补 `fileUrl`。
3. 缺失或规格不符的继续用占位并在报告/清单注明，不勉强拉伸或替换。
4. 不修改玩法逻辑；若画面需要改变碰撞/坐标，先向主负责人报告。
5. 在浏览器打开目标关卡，对照替换前后检查层级、透明边缘、文字可读性、音效触发与循环；运行 `npm run check`，并按改动范围运行 `npm run test:e2e`。
6. 更新清单中的状态和最终文件名。

## 7. 边界与冲突

实现某一关时只改目标 `src/levels/level-xx-*`。以下情况先停下来和主负责人确认：

- 需要修改 `LevelScene` 增加新生命周期、返回值或计时暂停；
- 需要流程层提供暂停/设置、关卡内结算或收集统计；
- 需要改变画布尺寸、全局缩放、全局物理设置或页面样式；
- 需要接入影响玩法布局的新素材；
- 发现另一关已经占用同一 `order` 或出现校验错误。

若多个关卡确实需要共用能力，由主负责人把它放进 `src/game/` 或 `src/shared/`，补测试和文档，再由各关使用；不要让一个关卡直接 import 另一个关卡的内部文件。

全局声音总线已由框架提供（`src/shared/audio/soundEngine.ts`），关卡直接使用即可。若需要总线没有的能力（例如分音量、混响、音频可视化），先和主负责人确认。

## 8. 检查清单

玩法占位版完成：

- [ ] 文件夹与 `metadata.id` 一致，`order` 唯一；
- [ ] `assets/ASSET_SLOTS.md`、稳定 key、占位实现与正式素材入口齐全；
- [ ] 玩法逻辑不散落原始素材字符串，不依赖占位图的自然像素尺寸；
- [ ] 所有可见/可听元素在清单中，清单中的用途与画面一致；
- [ ] 声音槽位登记在 `assets/soundSlots.ts` 并与清单一致；循环音乐与环境音在离开关卡时停止。
- [ ] 浏览器实际通关，重新开始、失败/重试和退出行为正确；
- [ ] 只修改了目标关卡目录，`npm run check` 通过，并按范围运行 `npm run test:e2e`。

正式素材接入完成：

- [ ] 只用符合规格的交付文件，缺失项仍保留占位并记录；
- [ ] 玩法操作、碰撞、坐标、胜负条件未因换素材改变；
- [ ] 真实浏览器画面无拉伸、错位、层级/透明问题或不可读文字；
- [ ] 真实浏览器中音效触发时机正确、循环素材首尾无缝、缺失音频不影响玩法；
- [ ] `ASSET_SLOTS.md` 状态已更新，最终文件位于 `assets/final/`；
- [ ] `npm run check` 通过，并按范围运行 `npm run test:e2e` 与目标关卡实际试玩。
