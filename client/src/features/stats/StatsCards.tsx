import { formatDuration, formatPercent } from '../../lib/format';
import type { StatsResponse } from './types';
type Tone = 'good' | 'bad' | 'neutral';
type Delta = { text: string; tone: Tone };
const TONE_CLASSES: Record<Tone, string> = {
good: 'text-green-700',
bad: 'text-red-600',
neutral: 'text-slate-500',
};
function pointsChange(current: number | null, previous: number | null): Delta
| undefined {
if (current === null || previous === null) return undefined;
const diff = (current - previous) * 100;
if (Math.abs(diff) < 0.05) return { text: 'no change', tone: 'neutral' };
return {
text: `${diff > 0 ? '+' : ''}${diff.toFixed(1)} pts vs previous`,
tone: diff > 0 ? 'good' : 'bad',
};
}
function percentChange(
current: number | null,
previous: number | null,
lowerIsBetter: boolean,
): Delta | undefined {
if (current === null || previous === null || previous === 0) return
undefined;
const percent = ((current - previous) / previous) * 100;
if (Math.abs(percent) < 0.5) return { text: 'no change', tone: 'neutral' };
const better = lowerIsBetter ? percent < 0 : percent > 0;
return {
text: `${percent > 0 ? '+' : ''}${percent.toFixed(0)}% vs previous`,
tone: better ? 'good' : 'bad',
};
}
type StatCardProps = {
label: string;
value: string;
hint?: string;
delta?: Delta;
};
function StatCard({ label, value, hint, delta }: StatCardProps) {
return (
<div className="rounded-lg border border-slate-200 bg-white p-4">
<p className="text-xs text-slate-500">{label}</p>
<p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
{hint && <p className="text-xs text-slate-500">{hint}</p>}
{delta && <p className={`mt-1 text-xs ${TONE_CLASSES[delta.tone]}`}>
{delta.text}</p>}
</div>
);
}
export function StatsCards({ stats }: { stats: StatsResponse }) {
const { current, previous, runningNow, days } = stats;
return (
<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
<StatCard
label={`Success rate (${days}d)`}
value={formatPercent(current.successRate)}
hint={`${current.successes} of ${current.total} finished runs`}
delta={pointsChange(current.successRate, previous.successRate)}
/>
<StatCard
label="Average duration"
value={formatDuration(current.avgDurationMs ?? undefined)}
delta={percentChange(current.avgDurationMs, previous.avgDurationMs,
true)}
/>
<StatCard
label="Failed runs"
value={String(current.failures)}
delta={percentChange(current.failures, previous.failures, true)}
/>
<StatCard label="Running now" value={String(runningNow)} />
</div>
);
}