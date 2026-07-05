// Utility formatting helpers
export const format = {
  date: (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric',
    }),

  dateTime: (dateStr: string) =>
    new Date(dateStr).toLocaleString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }),

  relativeTime: (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return format.date(dateStr);
  },

  truncate: (str: string, maxLen = 100) =>
    str.length > maxLen ? str.slice(0, maxLen) + '...' : str,

  severityLabel: (level: string) =>
    ({ low: 'Low', moderate: 'Moderate', high: 'High', emergency: 'Emergency' }[level] ?? level),
};

export const classNames = (...classes: (string | undefined | null | false)[]) =>
  classes.filter(Boolean).join(' ');

export function getSeverityColor(level: string): string {
  const map: Record<string, string> = {
    low: 'severity-low',
    moderate: 'severity-moderate',
    high: 'severity-high',
    emergency: 'severity-emergency',
  };
  return map[level] ?? 'bg-slate-100 text-slate-700';
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function parseMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^### (.*)/gm, '<h3 class="text-base font-semibold mt-3 mb-1">$1</h3>')
    .replace(/^## (.*)/gm, '<h2 class="text-lg font-semibold mt-4 mb-2">$1</h2>')
    .replace(/^# (.*)/gm, '<h1 class="text-xl font-bold mt-4 mb-2">$1</h1>')
    .replace(/^- (.*)/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/^\d+\. (.*)/gm, '<li class="ml-4 list-decimal">$1</li>')
    .replace(/\n\n/g, '</p><p class="mt-2">')
    .replace(/\n/g, '<br/>');
}
