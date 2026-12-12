export type PeriodSummary = {
  total: number;
  successes: number;
  failures: number;
  successRate: number | null;
  avgDurationMs: number | null;
};
export type StatsResponse = {
  days: number;
  current: PeriodSummary;
  previous: PeriodSummary;
  runningNow: number;
};
export type DailyPoint = {
  date: string;
  runs: number;
  successes: number;
  failures: number;
  avgDurationMs: number | null;
  anomaly: boolean;
};
export type DailyResponse = {
  days: number;
  timezone: string;
  data: DailyPoint[];
};
