import { useMemo } from 'react';
import {
Bar,
BarChart,
CartesianGrid,
Legend,
ResponsiveContainer,
Tooltip,
XAxis,
YAxis,
} from 'recharts';
import { shortDate } from '../../lib/format';
import type { DailyPoint } from './types';
export function OutcomesChart({ points }: { points: DailyPoint[] }) {
    const data = useMemo(
() =>
points.map((point) => ({
label: shortDate(point.date),
Succeeded: point.successes,
Failed: point.failures,
})),
[points],
);
return (
<div className="h-56 w-full">
<ResponsiveContainer width="100%" height="100%">
<BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left:
-16 }}>
<CartesianGrid strokeDasharray="3 3" vertical={false} />
<XAxis dataKey="label" tick={{ fontSize: 11 }}
interval="preserveStartEnd" />
<YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
<Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.15)' }} />
<Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
<Bar dataKey="Succeeded" stackId="outcome" fill="#16a34a" />
<Bar dataKey="Failed" stackId="outcome" fill="#dc2626" />
</BarChart>
</ResponsiveContainer>
</div>
);
}