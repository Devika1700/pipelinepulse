import { flagAnomalies } from '../utils/anomaly';
const minutes = [6, 6.2, 5.8, 6.1, 6, 6.3, 5.9, 9.5, 9.8, 10, 6.1];
const series = minutes.map((value, index) => ({
day: index + 1,
avgDurationMs: value * 60_000,
}));
for (const point of flagAnomalies(series)) {
const flag = point.anomaly ? ' <-- anomaly' : '';
console.log(`day ${String(point.day).padStart(2)} ${(point.avgDurationMs /
60_000).toFixed(1)} min${flag}`);
}