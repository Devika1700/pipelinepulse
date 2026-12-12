import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchStats } from './api';
export function useProjectStats(projectId: string | undefined, days: number)
{
return useQuery({
queryKey: ['stats', projectId, days],
queryFn: () => fetchStats(projectId!, days),
enabled: Boolean(projectId),
placeholderData: keepPreviousData,
staleTime: 30_000,
refetchInterval: 30_000,
});
}