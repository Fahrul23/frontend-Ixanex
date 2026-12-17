const MODULE_COLORS: Record<string, { bg: string; text: string }> = {
  ARB:     { bg: 'bg-blue-500/20',   text: 'text-blue-400' },
  TBO:     { bg: 'bg-amber-500/20',  text: 'text-amber-400' },
  GMP_MOM: { bg: 'bg-violet-500/20', text: 'text-violet-400' },
  GMP_DON: { bg: 'bg-emerald-500/20',text: 'text-emerald-400' },
  GMP_RSI: { bg: 'bg-pink-500/20',   text: 'text-pink-400' },
};

function getColors(name: string) {
  return MODULE_COLORS[name] ?? { bg: 'bg-slate-500/20', text: 'text-slate-400' };
}

interface Props {
  name: string;
  size?: 'sm' | 'md';
}

export function ModuleBadge({ name, size = 'sm' }: Props) {
  const { bg, text } = getColors(name);
  const cls = size === 'sm'
    ? 'text-[11px] px-2 py-0.5'
    : 'text-xs px-3 py-1';
  return (
    <span className={`inline-block rounded-full font-bold ${bg} ${text} ${cls}`}>
      {name}
    </span>
  );
}
