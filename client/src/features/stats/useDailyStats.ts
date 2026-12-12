import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchDailyStats } from './api';
// The browser knows the user's time zone, so "a day" matches the user's own calendar day.
const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
export function useDailyStats(projectId: string | undefined, days: number) {
return useQuery({
queryKey: ['stats-daily', projectId, days, TIME_ZONE],
queryFn: () => fetchDailyStats(projectId!, days, TIME_ZONE),
enabled: Boolean(projectId),
placeholderData: keepPreviousData,
staleTime: 30_000,
refetchInterval: 30_000,
});
}