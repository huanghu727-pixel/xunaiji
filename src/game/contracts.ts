import type { LevelScene } from './LevelScene';

export const LEVEL_ID_PATTERN = /^level-\d{2,}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface LevelMetadata {
  /** 必须与所在文件夹名一致，例如 level-02-forest。 */
  readonly id: string;
  readonly title: string;
  /** 越小越靠前；每个关卡必须使用不同数字。 */
  readonly order: number;
  readonly summary?: string;
  /** 失败结算中是否允许玩家跳过本关；默认关闭。 */
  readonly skipAfterFailure?: boolean;
}

export interface LevelResultInput {
  /** 可选分数，框架会原样交给上层；第一版流程只要求完成关卡。 */
  readonly score?: number;
}

export interface LevelFailureInput {
  /** 失败结算标题；省略时由流程层使用通用文案。 */
  readonly title?: string;
  readonly message: string;
}

export interface LevelRuntime {
  readonly levelId: string;
  complete(result?: LevelResultInput): void;
  fail(failure: LevelFailureInput): void;
  skip(): void;
  exit(): void;
}

export interface LevelStartData {
  readonly runtime: LevelRuntime;
}

export interface LevelDefinition {
  readonly metadata: LevelMetadata;
  readonly sceneClass: new () => LevelScene;
}

export function levelSceneKey(levelId: string): string {
  return `level:${levelId}`;
}