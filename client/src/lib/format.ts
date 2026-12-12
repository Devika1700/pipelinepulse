export function formatDuration(ms?: number): string {
if (ms === undefined) return '-';
const totalSeconds = Math.round(ms / 1000);
const minutes = Math.floor(totalSeconds / 60);
const seconds = totalSeconds % 60;
return minutes > 0 ? `${minutes}m ${String(seconds).padStart(2, '0')}s` :
`${seconds}s`;
}
export function timeAgo(iso: string): string {
const seconds = Math.max(0, Math.round((Date.now() - new
Date(iso).getTime()) / 1000));
if (seconds < 60) return 'just now';
const minutes = Math.floor(seconds / 60);
if (minutes < 60) return `${minutes}m ago`;
const hours = Math.floor(minutes / 60);
if (hours < 24) return `${hours}h ago`;
return `${Math.floor(hours / 24)}d ago`;
}
export function formatPercent(rate: number | null | undefined, digits = 1):
string {
if (rate === null || rate === undefined) return '-';
return `${(rate * 100).toFixed(digits)}%`;
}
export function shortDate(isoDate: string): string {
const [year, month, day] = isoDate.split('-').map(Number);
return new Date(year, month - 1, day).toLocaleDateString(undefined, {
month: 'short',
day: 'numeric',
});
}