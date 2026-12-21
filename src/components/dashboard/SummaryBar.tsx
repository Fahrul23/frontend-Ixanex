/**
 * SummaryBar — 4 stat cards di atas kalender
 * Perdagangan | Kemenangan | Net P&L | Return (TWR)
 */

import { MonthlyStats } from '../../hooks/useTrades';

interface Props {
  stats: MonthlyStats | null;
}

function fmt(val: number | null, prefix = ''): string {
  if (val === null) return '—';
  if (prefix === '$') {
    const abs = Math.abs(val).toFixed(2).replace('.', ',');
    return val < 0 ? `-$${abs}` : `$${abs}`;
  }
  if (prefix === '%') {
    const abs = Math.abs(val).toFixed(2).replace('.', ',');
    return val < 0 ? `-${abs}%` : `${abs}%`;
  }
  return String(val);
}

export function SummaryBar({ stats }: Props) {
  const pnl = stats?.netPnl ?? 0;

  const items = [
    {
      label: 'PERDAGANGAN',
      value: fmt(stats?.trades ?? 0),
      color: 'text-slate-100',
    },
    {
      label: 'KEMENANGAN',
      value: fmt(stats?.wins ?? 0),
      color: 'text-slate-100',
    },
    {
      label: 'NET P&L',
      value: fmt(stats?.netPnl ?? 0, '$'),
      color: pnl > 0 ? 'text-emerald-400' : pnl < 0 ? 'text-red-400' : 'text-slate-100',
    },
    {
      label: 'RETURN (TWR)',
      value: stats?.returnTwr !== undefined && stats.returnTwr !== null
        ? fmt(stats.returnTwr, '%')
        : '—',
      color: 'text-slate-100',
    },
  ];

  return (
    <div
      className="grid grid-cols-4 rounded-xl overflow-hidden mb-6"
      style={{ border: '1px solid #2a3348' }}
    >
      {items.map((item, i) => (
        <div
          key={i}
          className={`px-5 py-4 ${i < 3 ? 'border-r' : ''}`}
          style={{ borderColor: '#2a3348', backgroundColor: '#151c2c' }}
        >
          <p className="text-[10px] font-semibold tracking-widest uppercase mb-2"
            style={{ color: '#6b7a99' }}>
            {item.label}
          </p>
          <p className={`text-2xl font-bold tabular leading-none ${item.color}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
