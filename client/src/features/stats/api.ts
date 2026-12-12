import { api } from "../../lib/api";
import type { DailyResponse, StatsResponse } from "./types";
export async function fetchStats(
  projectId: string,
  days: number,
): Promise<StatsResponse> {
  const { data } = await api.get<StatsResponse>(
    `/projects/${projectId}/stats`,
    {
      params: { days },
    },
  );
  return data;
}
export async function fetchDailyStats(
  projectId: string,
  days: number,
  tz: string,
): Promise<DailyResponse> {
  const { data } = await api.get<DailyResponse>(
    `/projects/${projectId}/stats/daily`,
    {
      params: { days, tz },
    },
  );
  return data;
}
