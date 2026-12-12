export type SeriesPoint = { avgDurationMs: number | null };
export function flagAnomalies<T extends SeriesPoint>(
  points: T[],
  window = 7,
  threshold = 2,
): (T & { anomaly: boolean })[] {
  return points.map((point, index) => {
    if (point.avgDurationMs === null) {
      return { ...point, anomaly: false };
    }
    const baseline = points
      .slice(Math.max(0, index - window), index)
      .map((p) => p.avgDurationMs)
      .filter((value): value is number => value !== null);
    if (baseline.length < 3) {
      return { ...point, anomaly: false };
    }
    const mean =
      baseline.reduce((sum, value) => sum + value, 0) / baseline.length;
    const variance =
      baseline.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
      baseline.length;
    // A floor of 10% of the mean stops tiny variation from causing false alarms.
    const spread = Math.max(Math.sqrt(variance), mean * 0.1);
    const zScore = (point.avgDurationMs - mean) / spread;
    return { ...point, anomaly: zScore > threshold };
  });
}
