import Phaser from 'phaser';
import {
  levelSceneKey,
  type LevelAttemptMode,
  type LevelFailureInput,
  type LevelResultInput,
  type LevelRuntime,
  type LevelStartData,
} from './contracts';

/**
 * 所有关卡场景的共同基类。
 *
 * 子类只需要：
 * 1. 用 metadata.id 调用 super(metadata.id)；
 * 2. 可选实现 preloadLevel() 加载本关素材；
 * 3. 实现 buildLevel() 搭出本关内容；
 * 4. 通关时调用 this.completeLevel()。
 *
 * 请勿在子类覆盖 init/preload/create 来绕过这套生命周期；
 * update(time, delta) 可以正常覆盖。
 */
export abstract class LevelScene extends Phaser.Scene {
  private runtime: LevelRuntime | null = null;
  private settled = false;
  private attemptMode: LevelAttemptMode = 'fresh';
  private failures = 0;

  protected constructor(levelId: string) {
    super({ key: levelSceneKey(levelId) });
  }

  public init(data: LevelStartData): void {
    this.runtime = data.runtime;
    this.attemptMode = data.attemptMode;
    this.failures = Math.max(0, data.failureCount);
    this.settled = false;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
  }

  public preload(): void {
    this.preloadLevel();
  }

  public create(): void {
    // 关卡统一使用纵向重力；探索场景会在创建时临时切换为 0。
    this.physics.world.gravity.y = 1_500;
    this.buildLevel();
  }

  private handleShutdown(): void {
    this.teardownLevel();
    this.runtime = null;
  }

  /** 可选：在 create 之前用 this.load.* 加载本关使用的图片、音频等资源。 */
  protected preloadLevel(): void {}

  /** 在本方法中创建本关的场景、物理对象、输入。 */
  protected abstract buildLevel(): void;

  /** 本次进入是否来自失败结算中的“重试”。 */
  protected get isRetryAttempt(): boolean {
    return this.attemptMode === 'retry';
  }

  /** 本关在当前存档中连续失败的次数；首次进入为 0。 */
  protected get failureCount(): number {
    return this.failures;
  }
  /** 可选：清理本关自己创建的全局监听、计时器或外部订阅。 */
  protected teardownLevel(): void {}

  /** 完成本关并交还给流程控制器；重复调用会被忽略。 */
  protected completeLevel(result?: LevelResultInput): void {
    if (this.settled || !this.runtime) {
      return;
    }
    this.settled = true;
    this.runtime.complete(result);
  }

  /** 进入失败结算；是否允许跳过由关卡元数据和本次失败共同决定。 */
  protected failLevel(failure: LevelFailureInput): void {
    if (this.settled || !this.runtime) {
      return;
    }
    this.settled = true;
    this.runtime.fail(failure);
  }

  /** 请求跳过本关；流程层会校验当前是否处于允许跳过的失败结算。 */
  protected skipLevel(): void {
    if (this.settled || !this.runtime) {
      return;
    }
    this.settled = true;
    this.runtime.skip();
  }

  /** 主动退出本关，返回标题界面；重复调用会被忽略。 */
  protected abandonLevel(): void {
    if (this.settled || !this.runtime) {
      return;
    }
    this.settled = true;
    this.runtime.exit();
  }
}
