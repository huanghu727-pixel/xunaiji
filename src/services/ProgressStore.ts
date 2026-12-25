export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface LevelProgress {
  readonly bestTimeMs: number;
  readonly completedAt: string;
}

export interface ProgressData {
  readonly version: 1;
  readonly completed: Readonly<Record<string, LevelProgress>>;
  readonly updatedAt: string | null;
}

function emptyProgress(): ProgressData {
  return { version: 1, completed: {}, updatedAt: null };
}

function normalizeElapsedMs(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.round(value));
}

export class ProgressStore {
  public constructor(
    private readonly storage: StorageLike | null,
    private readonly storageKey: string,
  ) {}

  public load(): ProgressData {
    if (!this.storage) {
      return emptyProgress();
    }

    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) {
        return emptyProgress();
      }

      const parsed: unknown = JSON.parse(raw);
      if (!this.isProgressData(parsed)) {
        return emptyProgress();
      }

      return {
        version: 1,
        completed: { ...parsed.completed },
        updatedAt: parsed.updatedAt,
      };
    } catch {
      // Private browsing, disabled storage, quota errors and corrupted saves
      // must never stop somebody from playing the game.
      return emptyProgress();
    }
  }

  public hasProgress(): boolean {
    return Object.keys(this.load().completed).length > 0;
  }

  public isCompleted(levelId: string): boolean {
    return levelId in this.load().completed;
  }

  public getBestTimeMs(levelId: string): number | null {
    return this.load().completed[levelId]?.bestTimeMs ?? null;
  }

  public recordCompletion(levelId: string, elapsedMs: number): ProgressData {
    const current = this.load();
    const normalized = normalizeElapsedMs(elapsedMs);
    const previous = current.completed[levelId];
    const bestTimeMs =
      previous === undefined ? normalized : Math.min(previous.bestTimeMs, normalized);

    const next: ProgressData = {
      version: 1,
      completed: {
        ...current.completed,
        [levelId]: {
          bestTimeMs,
          completedAt: new Date().toISOString(),
        },
      },
      updatedAt: new Date().toISOString(),
    };

    this.write(next);
    return next;
  }

  public reset(): void {
    if (!this.storage) {
      return;
    }
    try {
      this.storage.removeItem(this.storageKey);
    } catch {
      // Ignore storage failures; the in-memory flow still works.
    }
  }

  private write(data: ProgressData): void {
    if (!this.storage) {
      return;
    }
    try {
      this.storage.setItem(this.storageKey, JSON.stringify(data));
    } catch {
      // The game remains playable even when storage is unavailable.
    }
  }

  private isProgressData(value: unknown): value is ProgressData {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const record = value as Record<string, unknown>;
    if (record.version !== 1) {
      return false;
    }
    if (record.updatedAt !== null && typeof record.updatedAt !== 'string') {
      return false;
    }
    if (typeof record.completed !== 'object' || record.completed === null) {
      return false;
    }

    return Object.values(record.completed as Record<string, unknown>).every((entry) => {
      if (typeof entry !== 'object' || entry === null) {
        return false;
      }
      const progress = entry as Record<string, unknown>;
      return (
        typeof progress.bestTimeMs === 'number' &&
        Number.isFinite(progress.bestTimeMs) &&
        progress.bestTimeMs >= 0 &&
        typeof progress.completedAt === 'string'
      );
    });
  }
}
