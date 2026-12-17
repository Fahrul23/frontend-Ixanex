interface Props {
  status: 'LIVE' | 'STALE' | 'OFFLINE';
}

const config = {
  LIVE:    { dot: 'bg-emerald-400 animate-pulse', text: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'LIVE' },
  STALE:   { dot: 'bg-amber-400',                 text: 'text-amber-400',   bg: 'bg-amber-400/10',   label: 'STALE' },
  OFFLINE: { dot: 'bg-red-500',                   text: 'text-red-500',     bg: 'bg-red-500/10',     label: 'OFFLINE' },
};

export function StatusBadge({ status }: Props) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
