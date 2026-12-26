import {
  LEVEL_ID_PATTERN,
  type LevelDefinition,
  type LevelMetadata,
} from '../game/contracts';

export interface LevelCandidate {
  readonly folder: string;
  readonly definition: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readMetadata(definition: unknown): LevelMetadata | null {
  if (!isRecord(definition) || !isRecord(definition.metadata)) {
    return null;
  }

  const raw = definition.metadata;
  if (
    typeof raw.id !== 'string' ||
    typeof raw.title !== 'string' ||
    typeof raw.order !== 'number'
  ) {
    return null;
  }
  if (raw.summary !== undefined && typeof raw.summary !== 'string') {
    return null;
  }
  if (raw.skipAfterFailure !== undefined && typeof raw.skipAfterFailure !== 'boolean') {
    return null;
  }

  return {
    id: raw.id,
    title: raw.title,
    order: raw.order,
    ...(raw.summary === undefined ? {} : { summary: raw.summary }),
    ...(raw.skipAfterFailure === undefined
      ? {}
      : { skipAfterFailure: raw.skipAfterFailure }),
  };
}

/**
 * 在游戏启动时检查所有自动发现的关卡。
 * 出错时一次性列出全部问题，方便非程序背景的关卡作者定位。
 */
export function validateLevelDefinitions(
  candidates: readonly LevelCandidate[],
): LevelDefinition[] {
  const errors: string[] = [];
  const valid: LevelDefinition[] = [];
  const seenIds = new Set<string>();
  const seenOrders = new Map<number, string>();

  for (const candidate of candidates) {
    const definition = candidate.definition;
    const metadata = readMetadata(definition);
    const errorsBefore = errors.length;

    if (!isRecord(definition) || typeof definition.sceneClass !== 'function') {
      errors.push(`${candidate.folder}: 未导出合法的关卡对象（需要 metadata 和 sceneClass）。`);
      continue;
    }
    if (!metadata) {
      errors.push(
        `${candidate.folder}: metadata 必须包含字符串 id/title 和数字 order，summary 和 skipAfterFailure 可选。`,
      );
      continue;
    }
    if (!LEVEL_ID_PATTERN.test(metadata.id)) {
      errors.push(
        `${candidate.folder}: id "${metadata.id}" 格式不对，应类似 level-02-forest（小写字母、数字和连字符）。`,
      );
    }
    if (metadata.id !== candidate.folder) {
      errors.push(
        `${candidate.folder}: metadata.id 必须与文件夹名完全一致，当前为 "${metadata.id}"。`,
      );
    }
    if (!metadata.title.trim()) {
      errors.push(`${candidate.folder}: title 不能为空。`);
    }
    if (!Number.isInteger(metadata.order) || metadata.order < 1) {
      errors.push(`${candidate.folder}: order 必须是大于等于 1 的整数。`);
    }
    if (seenIds.has(metadata.id)) {
      errors.push(`${candidate.folder}: 关卡 id "${metadata.id}" 重复。`);
    }
    const sameOrder = seenOrders.get(metadata.order);
    if (sameOrder) {
      errors.push(
        `${candidate.folder}: order ${metadata.order} 已被 ${sameOrder} 使用，请换一个数字。`,
      );
    }

    seenIds.add(metadata.id);
    seenOrders.set(metadata.order, candidate.folder);

    if (errors.length === errorsBefore) {
      valid.push(definition as unknown as LevelDefinition);
    }
  }

  if (candidates.length === 0) {
    return [];
  }

  if (errors.length > 0) {
    throw new Error(`关卡加载失败：\n- ${errors.join('\n- ')}`);
  }

  return valid.sort(
    (left, right) =>
      left.metadata.order - right.metadata.order ||
      left.metadata.id.localeCompare(right.metadata.id),
  );
}