import type { LevelDefinition } from '../game/contracts';

export const WORLD_SCENE_KEY = 'world:exploration';

export const WORLD_PHASES = [
  {
    id: 'phase-1',
    order: 1,
    buildingName: '第一阶段馆',
    shortName: '启程',
    levelIds: ['level-01-jump', 'level-02-storytelling', 'level-03-sleep'],
    mapX: 225,
    mapY: 275,
    width: 255,
    height: 280,
    color: 0xc86f58,
    corridorColor: 0x4b3448,
  },
  {
    id: 'phase-2',
    order: 2,
    buildingName: '第二阶段馆',
    shortName: '现实',
    levelIds: ['level-04-performance', 'level-05-wealth'],
    mapX: 665,
    mapY: 280,
    width: 250,
    height: 250,
    color: 0xd6a84f,
    corridorColor: 0x4a3527,
  },
  {
    id: 'phase-3',
    order: 3,
    buildingName: '第三阶段馆',
    shortName: '周末',
    levelIds: ['level-06-racing', 'level-07-haunted-house', 'level-08-fitness'],
    mapX: 1035,
    mapY: 310,
    width: 285,
    height: 270,
    color: 0x6f9f62,
    corridorColor: 0x263849,
  },
] as const satisfies readonly {
  readonly id: string;
  readonly order: number;
  readonly buildingName: string;
  readonly shortName: string;
  readonly levelIds: readonly string[];
  readonly mapX: number;
  readonly mapY: number;
  readonly width: number;
  readonly height: number;
  readonly color: number;
  readonly corridorColor: number;
}[];

export type PhaseId = (typeof WORLD_PHASES)[number]['id'];
export type PhaseDefinition = (typeof WORLD_PHASES)[number];

export const PHASE_INTRO_VIDEO: Partial<Record<PhaseId, 'phaseTwoIntro' | 'phaseThreeIntro'>> = {
  'phase-2': 'phaseTwoIntro',
  'phase-3': 'phaseThreeIntro',
};

export function getPhaseDefinition(phaseId: PhaseId): PhaseDefinition {
  const phase = WORLD_PHASES.find((candidate) => candidate.id === phaseId);
  if (!phase) {
    throw new Error(`未知阶段：${phaseId}`);
  }
  return phase;
}

export function getPhaseForLevel(levelId: string): PhaseDefinition | null {
  return WORLD_PHASES.find((phase) => phase.levelIds.includes(levelId as never)) ?? null;
}

export function getOrderedLevelsForPhase(
  phase: PhaseDefinition,
  levels: readonly LevelDefinition[],
): readonly LevelDefinition[] {
  return phase.levelIds
    .map((levelId) => levels.find((level) => level.metadata.id === levelId))
    .filter((level): level is LevelDefinition => Boolean(level));
}
