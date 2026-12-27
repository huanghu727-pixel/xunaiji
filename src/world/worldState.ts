import type { CompletionKind } from '../services/ProgressStore';
import { WORLD_PHASES, type PhaseDefinition, type PhaseId } from './config';

export type BuildingStatus = 'locked' | 'available' | 'completed';
export type GateStatus = 'locked' | 'available' | 'completed';

export type CompletionKindLookup = (levelId: string) => CompletionKind | null;

export function isLevelCleared(
  phaseId: PhaseId,
  completionKind: CompletionKind | null,
): boolean {
  if (!completionKind) {
    return false;
  }
  return completionKind === 'completed' || phaseId === 'phase-1';
}

export function isPhaseCompleted(
  phase: PhaseDefinition,
  lookup: CompletionKindLookup,
): boolean {
  return phase.levelIds.every((levelId) => isLevelCleared(phase.id, lookup(levelId)));
}

export function getBuildingStatuses(
  lookup: CompletionKindLookup,
): Readonly<Record<PhaseId, BuildingStatus>> {
  const statuses = {} as Record<PhaseId, BuildingStatus>;
  let previousCompleted = true;

  for (const phase of WORLD_PHASES) {
    if (isPhaseCompleted(phase, lookup)) {
      statuses[phase.id] = 'completed';
    } else if (previousCompleted) {
      statuses[phase.id] = 'available';
    } else {
      statuses[phase.id] = 'locked';
    }
    previousCompleted = statuses[phase.id] === 'completed';
  }

  return statuses;
}

export function getGateStatuses(
  phaseId: PhaseId,
  lookup: CompletionKindLookup,
): readonly GateStatus[] {
  const phase = WORLD_PHASES.find((candidate) => candidate.id === phaseId);
  if (!phase) {
    return [];
  }

  let availableAssigned = false;
  return phase.levelIds.map((levelId) => {
    if (isLevelCleared(phaseId, lookup(levelId))) {
      return 'completed';
    }
    if (!availableAssigned) {
      availableAssigned = true;
      return 'available';
    }
    return 'locked';
  });
}

export function getFirstAvailableLevelId(
  phaseId: PhaseId,
  lookup: CompletionKindLookup,
): string | null {
  const phase = WORLD_PHASES.find((candidate) => candidate.id === phaseId);
  if (!phase) {
    return null;
  }
  return phase.levelIds.find((levelId) => !isLevelCleared(phaseId, lookup(levelId))) ?? null;
}