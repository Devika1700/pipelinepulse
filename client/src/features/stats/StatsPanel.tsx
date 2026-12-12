import { useState } from "react";
import { DurationChart } from "./DurationChart";
import { OutcomesChart } from "./OutcomesChart";
import { StatsCards } from "./StatsCards";
import { useDailyStats } from "./useDailyStats";
import { useProjectStats } from "./useProjectStats";
const RANGES = [7, 14, 30];
export function StatsPanel({ projectId }: { projectId: string | undefined }) {
  const [days, setDays] = useState(7);
  const stats = useProjectStats(projectId, days);
  const daily = useDailyStats(projectId, days);
  if (!projectId) return null;
  const points = daily.data?.data ?? [];
  const hasRuns = points.some((point) => point.runs > 0);
  let body;
  if (stats.isLoading || daily.isLoading) {
    body = (
      <p className="py-10 text-center text-sm text-slate-500">
        Loading statistics…
      </p>
    );
  } else if (stats.isError || daily.isError || !stats.data) {
    body = (
      <p className="py-10 text-center text-sm text-red-600">
        Couldn't load statistics.
      </p>
    );
  } else {
    body = (
      <div className="space-y-4">
        <StatsCards stats={stats.data} />
        {hasRuns ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-medium">
                Average build duration per day
              </h3>
              <p className="mb-2 text-xs text-slate-500">
                Red bars mark days that were unusually slow compared with the
                week before.
              </p>
              <DurationChart points={points} />
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-medium">Finished runs per day</h3>
              <p className="mb-2 text-xs text-slate-500">
                Succeeded and failed runs.
              </p>
              <OutcomesChart points={points} />
            </div>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-slate-500">
            No finished runs in this period yet.
          </p>
        )}
      </div>
    );
  }
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Overview</h2>
        <div className="flex gap-1" role="group" aria-label="Time range">
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={days === range}
              onClick={() => setDays(range)}
              className={`rounded-md border px-3 py-1 text-sm font-medium ${
                days === range
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 bg-white hover:bg-slate-50"
              }`}
            >
              {range}d
            </button>
          ))}
        </div>
      </div>
      {body}
    </section>
  );
}
