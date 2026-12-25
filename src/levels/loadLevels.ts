import type { LevelDefinition } from '../game/contracts';
import { validateLevelDefinitions, type LevelCandidate } from './validateLevels';

// Vite 会在构建时自动收集所有 level-*/index.ts。
// 新关卡无需修改这个文件，也不会与队友共同编辑同一个注册表。
const modules = import.meta.glob<unknown>('./level-*/index.ts', {
  eager: true,
  import: 'default',
});

const candidates: LevelCandidate[] = Object.entries(modules).map(([path, definition]) => {
  const match = /^\.\/([^/]+)\/index\.ts$/.exec(path);
  if (!match?.[1]) {
    throw new Error(`无法识别关卡路径：${path}`);
  }
  return { folder: match[1], definition };
});

export function loadLevels(): LevelDefinition[] {
  return validateLevelDefinitions(candidates);
}
