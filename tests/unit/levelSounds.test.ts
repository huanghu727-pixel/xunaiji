import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLOW_SOUNDS } from '../../src/shared/audio/flowSounds';
import { getPartBeats, type LoopSpec } from '../../src/shared/audio/synth';
import type { SoundDefinition } from '../../src/shared/audio/types';

const projectRoot = path.resolve(__dirname, '..', '..');
const SAMPLE_RATE = 22_050;

interface LevelSoundModule {
  readonly LEVEL_SOUNDS: readonly SoundDefinition[];
  readonly BGM_LOOP?: LoopSpec;
  readonly AMBIENCE_LOOP?: LoopSpec;
}

const modules = import.meta.glob<LevelSoundModule>(
  '../../src/levels/level-*/assets/soundSlots.ts',
  { eager: true },
);

const entries = Object.entries(modules).map(([modulePath, module]) => {
  const levelId = /level-[^/]+\//.exec(modulePath)?.[0].replace(/\/$/, '') ?? modulePath;
  return { levelId, module };
});

function expectPlayable(definition: SoundDefinition): void {
  const samples = definition.render(SAMPLE_RATE);
  let peak = 0;
  let finite = true;
  for (const value of samples) {
    if (!Number.isFinite(value)) {
      finite = false;
    }
    peak = Math.max(peak, Math.abs(value));
  }
  expect(finite, `${definition.id} 含有非有限采样`).toBe(true);
  expect(peak, `${definition.id} 是静音`).toBeGreaterThan(0.05);
  expect(peak, `${definition.id} 超过满幅`).toBeLessThanOrEqual(1);

  const seconds = samples.length / SAMPLE_RATE;
  if (definition.kind === 'sfx') {
    expect(seconds).toBeGreaterThan(0.03);
    expect(seconds).toBeLessThanOrEqual(3.5);
  } else {
    expect(seconds).toBeGreaterThanOrEqual(0.4);
  }
}

describe('level sound slots', () => {
  it('至少覆盖全部八个关卡', () => {
    expect(entries.map((entry) => entry.levelId).sort()).toEqual([
      'level-01-jump',
      'level-02-storytelling',
      'level-03-sleep',
      'level-04-performance',
      'level-05-wealth',
      'level-06-racing',
      'level-07-haunted-house',
      'level-08-fitness',
    ]);
  });

  it('槽位 ID 以关卡 ID 为前缀且全局唯一', () => {
    const seen = new Set<string>();
    for (const { levelId, module } of entries) {
      expect(module.LEVEL_SOUNDS.length).toBeGreaterThan(0);
      for (const definition of module.LEVEL_SOUNDS) {
        expect(definition.id.startsWith(`${levelId}:`)).toBe(true);
        expect(seen.has(definition.id)).toBe(false);
        seen.add(definition.id);
      }
    }
  });

  it('每个槽位都能渲染出可播放的占位音', () => {
    for (const { module } of entries) {
      for (const definition of module.LEVEL_SOUNDS) {
        expectPlayable(definition);
      }
    }
    for (const definition of FLOW_SOUNDS) {
      expectPlayable(definition);
    }
  });

  it('失败提示音保持简短', () => {
    const fail = FLOW_SOUNDS.find((definition) => definition.id === 'flow:level-fail');
    expect(fail).toBeDefined();
    const seconds = (fail?.render(SAMPLE_RATE).length ?? 0) / SAMPLE_RATE;
    expect(seconds).toBeLessThanOrEqual(1);
  });

  it('每关都有循环音乐或环境音，且各声部与循环长度一致', () => {
    for (const { levelId, module } of entries) {
      expect(
        module.LEVEL_SOUNDS.some((definition) => definition.kind !== 'sfx'),
        `${levelId} 缺少循环音乐或环境音`,
      ).toBe(true);

      const loop = module.BGM_LOOP ?? module.AMBIENCE_LOOP;
      expect(loop, `${levelId} 没有导出循环定义`).toBeDefined();
      if (!loop) {
        continue;
      }
      for (const part of loop.parts) {
        expect(getPartBeats(part), `${levelId} 的 ${part.instrument} 声部长度`).toBe(loop.beats);
      }
    }
  });

  it('每个槽位都登记在对应的素材清单里', () => {
    for (const { levelId, module } of entries) {
      const slots = readFileSync(
        path.join(projectRoot, 'src', 'levels', levelId, 'assets', 'ASSET_SLOTS.md'),
        'utf8',
      );
      for (const definition of module.LEVEL_SOUNDS) {
        const slotId = definition.id.slice(levelId.length + 1);
        expect(slots.includes(`\`${slotId}\``), `${definition.id} 未写入素材清单`).toBe(true);
      }
    }

    const flowSlots = readFileSync(
      path.join(projectRoot, 'src', 'shared', 'audio', 'ASSET_SLOTS.md'),
      'utf8',
    );
    for (const definition of FLOW_SOUNDS) {
      const slotId = definition.id.slice('flow:'.length);
      expect(flowSlots.includes(`\`${slotId}\``), `${definition.id} 未写入共享清单`).toBe(true);
    }
  });
});