export function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function splitGameTitle(name: string): readonly string[] {
  const normalized = name.trim();
  if (!normalized) return [''];

  const firstCjk = normalized.search(/[\u3400-\u9fff]/);
  if (firstCjk > 0 && firstCjk < normalized.length) {
    return [normalized.slice(0, firstCjk), normalized.slice(firstCjk)];
  }

  if (normalized.length >= 5) {
    const splitAt = Math.floor(normalized.length / 2);
    return [normalized.slice(0, splitAt), normalized.slice(splitAt)];
  }

  return [normalized];
}
