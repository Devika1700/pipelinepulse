import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDuration, shortDate } from "../../lib/format";
import type { DailyPoint } from "./types";
type ChartPoint = {
  label: string;
  normal: number;
  anomaly: number;
  avgDurationMs: number | null;
  runs: number;
  isAnomaly: boolean;
};
function toMinutes(ms: number | null): number {
  return ms === null ? 0 : Math.round((ms / 60_000) * 10) / 10;
}
function DurationTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div
      className="rounded-md border border-slate-200 bg-white px-3 py-2
text-xs shadow-sm"
    >
      <p className="font-medium">{point.label}</p>
      <p>
        Average:{" "}
        {point.avgDurationMs === null
          ? "no runs"
          : formatDuration(point.avgDurationMs)}
      </p>
      <p>{point.runs} finished runs</p>
      {point.isAnomaly && (
        <p className="font-medium text-red-600">Slower than usual</p>
      )}
    </div>
  );
}
export function DurationChart({ points }: { points: DailyPoint[] }) {
  // Two bar series that never overlap: a day shows up as blue OR red.
  const data = useMemo<ChartPoint[]>(
    () =>
      points.map((point) => ({
        label: shortDate(point.date),
        normal: point.anomaly ? 0 : toMinutes(point.avgDurationMs),
        anomaly: point.anomaly ? toMinutes(point.avgDurationMs) : 0,
        avgDurationMs: point.avgDurationMs,
        runs: point.runs,
        isAnomaly: point.anomaly,
      })),
    [points],
  );
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis tick={{ fontSize: 11 }} unit="m" />
          <Tooltip
            content={<DurationTooltip />}
            cursor={{ fill: "rgba(148, 163, 184, 0.15)" }}
          />
          <Bar
            dataKey="normal"
            stackId="duration"
            fill="#2563eb"
            radius={[3, 3, 0, 0]}
          />
          <Bar
            dataKey="anomaly"
            stackId="duration"
            fill="#dc2626"
            radius={[3, 3, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
