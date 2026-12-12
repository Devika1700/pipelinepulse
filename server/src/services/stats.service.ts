import { Types } from "mongoose";
import { Run } from "../models/Run";
import { flagAnomalies } from "../utils/anomaly";
const DAY_MS = 24 * 60 * 60 * 1000;
const BASELINE_DAYS = 7;
export type PeriodSummary = {
  total: number;
  successes: number;
  failures: number;
  successRate: number | null;
  avgDurationMs: number | null;
};
type SummaryRow = {
  total: number;
  successes: number;
  failures: number;
  avgDurationMs: number | null;
};
type DayRow = {
  _id: string;
  runs: number;
  successes: number;
  failures: number;
  avgDurationMs: number | null;
};
async function summarize(
  projectId: Types.ObjectId,
  from: Date,
  to: Date,
): Promise<PeriodSummary> {
  const [row] = await Run.aggregate<SummaryRow>([
    {
      $match: {
        project: projectId,
        startedAt: { $gte: from, $lt: to },
        status: { $in: ["success", "failure"] },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        successes: { $sum: { $cond: [{ $eq: ["$status", "success"] }, 1, 0] } },
        failures: { $sum: { $cond: [{ $eq: ["$status", "failure"] }, 1, 0] } },
        avgDurationMs: { $avg: "$durationMs" },
      },
    },
  ]);
  if (!row) {
    return {
      total: 0,
      successes: 0,
      failures: 0,
      successRate: null,
      avgDurationMs: null,
    };
  }
  return {
    total: row.total,
    successes: row.successes,
    failures: row.failures,
    successRate: row.total > 0 ? row.successes / row.total : null,
    avgDurationMs:
      row.avgDurationMs === null ? null : Math.round(row.avgDurationMs),
  };
}
export async function getProjectStats(projectId: Types.ObjectId, days: number) {
  const now = new Date();
  const currentFrom = new Date(now.getTime() - days * DAY_MS);
  const previousFrom = new Date(currentFrom.getTime() - days * DAY_MS);
  const [current, previous, runningNow] = await Promise.all([
    summarize(projectId, currentFrom, now),
    summarize(projectId, previousFrom, currentFrom),
    Run.countDocuments({ project: projectId, status: "in_progress" }),
  ]);
  return { days, current, previous, runningNow };
}
function dayKey(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
export async function getDailyStats(
  projectId: Types.ObjectId,
  days: number,
  timezone: string,
) {
  const now = Date.now();
  const totalDays = days + BASELINE_DAYS; // extra history so the anomaly check has a baseline
  const since = new Date(now - (totalDays + 1) * DAY_MS);
  const rows = await Run.aggregate<DayRow>([
    {
      $match: {
        project: projectId,
        startedAt: { $gte: since },
        status: { $in: ["success", "failure"] },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$startedAt", timezone },
        },
        runs: { $sum: 1 },
        successes: { $sum: { $cond: [{ $eq: ["$status", "success"] }, 1, 0] } },
        failures: { $sum: { $cond: [{ $eq: ["$status", "failure"] }, 1, 0] } },
        avgDurationMs: { $avg: "$durationMs" },
      },
    },
  ]);
  const byDay = new Map(rows.map((row) => [row._id, row]));
  // One entry for every day, including days with no runs.
  const series = Array.from({ length: totalDays }, (_, index) => {
    const date = dayKey(
      new Date(now - (totalDays - 1 - index) * DAY_MS),
      timezone,
    );
    const row = byDay.get(date);
    const avg = row?.avgDurationMs;
    return {
      date,
      runs: row?.runs ?? 0,
      successes: row?.successes ?? 0,
      failures: row?.failures ?? 0,
      avgDurationMs: avg === undefined || avg === null ? null : Math.round(avg),
    };
  });
  return flagAnomalies(series).slice(-days);
}
