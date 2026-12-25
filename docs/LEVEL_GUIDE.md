# 关卡开发指南

这份指南面向两种读者：第一次参与开发的队友，以及被要求“做第 N 关”的 AI。关卡应该像一个插件：**放进自己的文件夹就能被框架发现，拿走也只影响自己**。

开始前请先读根目录的 `PROJECT.md`。本指南只解释如何写关卡，不决定正式故事、玩法和美术。

## 1. 创建文件夹

在 `src/levels/` 下复制模板：

```powershell
Copy-Item -Recurse src\levels\_template src\levels\level-02-your-topic
```

目录名必须符合：

- 以 `level-` 开头；
- 两位以上数字，例如 `02`、`10`；
- 后面是小写英文、数字和连字符，例如 `level-02-forest`；
- 不要把模板命名为 `_template` 以外的、会被 `level-*` 匹配的形式。

推荐一个关卡一个主题名，例如 `level-02-forest`，不要使用 `new`、`final`、`test2` 这种以后搞不清含义的名字。

## 2. 修改元数据

打开新文件夹里的 `index.ts`：

```ts
export const metadata: LevelMetadata = {
  id: 'level-02-forest',       // 必须与文件夹名完全一致
  title: '迷雾森林',            // 玩家在 HUD 中看到的名字
  order: 2,                    // 唯一的正整数；越小越靠前
  summary: '用一句话说明玩法。',
};
```

规则：

- `id` 改文件夹名时一起改；发布后不要再改已经上线关卡的 `id`，否则旧存档找不到它。
- `order` 不能与其他关卡重复；想插到两关中间时用 15、25 这类间隔也可以。
- 启动时会自动校验。错误会直接列出文件夹名和原因，不要删除校验逻辑。

## 3. 理解生命周期

每关继承 `LevelScene`。不需要自己启动 Phaser，也不需要写 `new Phaser.Game()`。

```ts
class ForestLevelScene extends LevelScene {
  public constructor() {
    super(metadata.id);
  }

  protected preloadLevel(): void {
    // 可选：加载本关素材
  }

  protected buildLevel(): void {
    // 创建本关的场景、物理、输入和通关条件
  }

  protected teardownLevel(): void {
    // 可选：清理本关自己挂到全局的监听或订阅
  }

  public update(_time: number, _delta: number): void {
    // 可选：每帧更新
  }
}
```

不要覆盖 `init()`、`preload()` 或 `create()`。框架用它们注入运行时上下文、清理场景并调用你的钩子。

### 加载素材

把图片、音频、图集等放在本关目录的 `assets/` 中，使用相对路径导入。Vite 会把这些素材一起打包。

```ts
import backgroundUrl from './assets/forest-bg.png';
import stepUrl from './assets/step.wav';

protected preloadLevel(): void {
  this.load.image('forest-bg', backgroundUrl);
  this.load.audio('forest-step', stepUrl);
}
```

加载完成后，在 `buildLevel()` 用同一个 key 创建对象。素材 key 建议加关卡前缀，例如 `forest-player`、`forest-bg`，减少与其他关卡撞名的机会。

## 4. 完成本关

只有调用下面的方法才会告诉框架“本关完成”：

```ts
this.completeLevel();
```

可以附带可选分数：

```ts
this.completeLevel({ score: 120 });
```

当前流程只使用是否完成和用时；分数还没有进入存档或结算展示，若产品需要展示分数，需要另立框架任务。

注意：

- 基类会自动防止同一关重复完成；同一帧里多次调用不会多次进入下一关。
- 不要自己 `scene.start()` 下一关，不要自己播放片尾，不要直接改 `location.href`。
- 不要自己写 `localStorage`。通关、最佳用时和继续游戏由 `ProgressStore` 与 `App` 统一处理。
- 如果本关自己创建了 `window.addEventListener`、全局 `setInterval`、外部事件订阅，在 `teardownLevel()` 里成对移除。Phaser 场景内的对象、键盘插件监听和 `this.time` 计时器通常随场景自动清理。
- 如果本关有一个“返回/放弃”按钮，可调用 `this.abandonLevel()`；它会返回标题，不记录通关。正常玩家仍可使用顶部 HUD 的退出按钮。

## 5. 输入、物理和独立测试

框架创建了 Arcade Physics，默认全局重力为 `{ x: 0, y: 1500 }`，逻辑画布为 1280 × 720，缩放模式为 `FIT`。这些是初始值，不是所有关卡必须使用的玩法；需要不同重力可在本关物理世界中调整，但不要修改全局设置去影响别人的关卡。

示例关卡 `src/levels/level-01-demo/index.ts` 演示了键盘输入、静态碰撞体、玩家移动、跳跃判定和到达终点通关，可以作为代码参考。示例中的按键只是演示关卡的输入，不代表整个游戏最终键位。

开发时运行：

```powershell
npm run dev
```

然后打开：

```text
http://127.0.0.1:5173/?level=level-02-forest
```

把 `level-02-forest` 换成自己的 ID。只有开发服务器支持这个直达参数，生产网站不会开启跳关。开发直达完成后仍会记录进度并进入后续关卡。

至少检查：

- 页面直接进入本关时没有报错，背景、文字和素材显示正常；
- 本关目标能够达成，通关后只前进一关；
- 重新开始后上一轮对象与计时不会重复生效；
- 正常从标题、片头或继续游戏进入本关也能玩；
- 本关完成时若为最后一关，会进入片尾/结尾区域。

## 6. 冲突与边界

关卡任务只修改自己的文件夹。以下情况先停下来和主负责人确认，而不是顺手改公共层：

- 需要修改 `LevelScene` 增加新的生命周期钩子；
- 需要流程层提供暂停、计时暂停、关卡内结算动画、返回值、收集品统计；
- 需要新增公共角色控制器、通用相机、全局音频总线；
- 需要更改画布尺寸、缩放策略、全局物理设置或页面样式。

如果多个关卡确实要共用一套能力，应由主负责人把它设计成 `src/game/` 或 `src/shared/` 的公共能力，并补测试，再让各关使用；不要让一个关卡直接 import 另一个关卡的内部文件。

## 7. 提交前检查清单

```powershell
npm run check
npm run test:e2e
```

并确认：

- `metadata.id` 与文件夹名一致，`order` 唯一；
- 所有素材都在本关文件夹或 `public/` 中，路径不依赖你的电脑；
- 没有改公共文件和其他关卡；
- 浏览器控制台无未处理错误；
- 关卡的完成条件、失败/重试逻辑和你的设计说明一致；
- 文档不需要改，或已同步说明新增的公共接口。

当前完整流程测试为了稳定只驱动演示关卡，不会自动验证你新增关卡的玩法；新关卡仍必须在浏览器中真人或使用新增的测试实际通关。
