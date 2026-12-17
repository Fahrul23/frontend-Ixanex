/**
 * DayPanel — tabel performa per hari dalam seminggu
 */

import { useMemo } from 'react';
import { TradeRecord } from '../../hooks/useTrades';
import { fmtMoney, fmtPct } from '../../helpers/format';

interface DayRow {
  label:  string;
  dow:    number;
  trades: number;
  wins:   number;
  netPnl: number | null;
}

const DOW_LABELS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function buildDayRows(trades: TradeRecord[]): DayRow[] {
  const map = new Map<number, { trades: number; wins: number; netPnl: number }>();
  for (let i = 0; i < 7; i++) map.set(i, { trades: 0, wins: 0, netPnl: 0 });

  trades.forEach(t => {
    const dow = new Date(t.close_time).getDay();
    const cur = map.get(dow)!;
    cur.trades++;
    if (t.profit > 0) cur.wins++;
    cur.netPnl += t.profit;
  });

  return DOW_LABELS.map((label, i) => {
    const d = map.get(i)!;
    return { label, dow: i, trades: d.trades, wins: d.wins, netPnl: d.trades > 0 ? d.netPnl : null };
  });
}

interface Props { trades: TradeRecord[] }

export function DayPanel({ trades }: Props) {
  const rows = useMemo(() => buildDayRows(trades), [trades]);

  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-4"
      style={{ backgroundColor: '#141d2e', border: '1px solid #1e2d45' }}
    >
      <div>
        <h2 className="text-base font-bold text-slate-100">Performa per Hari</h2>
        <p className="text-xs mt-0.5" style={{ color: '#6b7a99' }}>
          Temukan hari yang paling konsisten dan hari yang perlu dihindari.
        </p>
      </div>

      <table className="w-full text-xs" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #1e2d45' }}>
            {['HARI', 'TRADE', 'NET P/L', 'WIN RATE'].map(h => (
              <th key={h} className="pb-2 font-semibold text-left"
                style={{ color: '#6b7a99', letterSpacing: '0.07em' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const wr       = row.trades > 0 ? row.wins / row.trades : null;
            const pnlColor = row.netPnl !== null
              ? row.netPnl > 0 ? '#34d399' : row.netPnl < 0 ? '#f87171' : '#e2e8f0'
              : '#4b5a7a';
            const highlight = row.trades > 0 && row.netPnl !== null && row.netPnl > 0;
            return (
              <tr key={row.dow} style={{
                backgroundColor: highlight ? 'rgba(52,211,153,0.07)' : 'transparent',
                borderBottom: i < rows.length - 1 ? '1px solid #1a2235' : 'none',
              }}>
                <td className="py-2.5 font-bold" style={{ color: '#e2e8f0' }}>{row.label}</td>
                <td className="py-2.5 tabular" style={{ color: '#8899bb' }}>{row.trades}</td>
                <td className="py-2.5 font-semibold tabular" style={{ color: pnlColor }}>
                  {row.netPnl !== null ? fmtMoney(row.netPnl) : '—'}
                </td>
                <td className="py-2.5 tabular" style={{ color: '#e2e8f0' }}>
                  {wr !== null ? fmtPct(wr) : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
