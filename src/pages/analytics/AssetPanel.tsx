/**
 * AssetPanel — bar chart + tabel performa per simbol aset
 */

import { useMemo } from 'react';
import { TradeRecord } from '../../hooks/useTrades';
import { fmtMoney, fmtPct } from '../../helpers/format';
import { normalizeSymbol } from '../../helpers/trade';

interface AssetRow {
  symbol: string;
  trades: number;
  wins:   number;
  netPnl: number;
}

function buildAssetRows(trades: TradeRecord[]): AssetRow[] {
  const map = new Map<string, AssetRow>();
  trades.forEach(t => {
    const sym = normalizeSymbol(t.symbol);
    const cur = map.get(sym) ?? { symbol: sym, trades: 0, wins: 0, netPnl: 0 };
    cur.trades++;
    if (t.profit > 0) cur.wins++;
    cur.netPnl += t.profit;
    map.set(sym, cur);
  });
  return Array.from(map.values()).sort((a, b) => b.netPnl - a.netPnl);
}

interface Props { trades: TradeRecord[] }

export function AssetPanel({ trades }: Props) {
  const rows = useMemo(() => buildAssetRows(trades), [trades]);

  const CHART_H  = 180;
  const BAR_W    = 48;
  const BAR_GAP  = 24;
  const PAD_LEFT = 60;
  const PAD_BOT  = 32;

  const maxAbsPnl = rows.length > 0 ? Math.max(...rows.map(r => Math.abs(r.netPnl)), 1) : 1;
  const topVal    = Math.ceil(maxAbsPnl / 50) * 50;
  const ticks     = [topVal, topVal * 0.75, topVal * 0.5, topVal * 0.25, 0];

  const svgW = Math.max(PAD_LEFT + rows.length * (BAR_W + BAR_GAP) + BAR_GAP, 300);
  const svgH = CHART_H + PAD_BOT;
  const yPx  = (val: number) => CHART_H - (Math.max(0, val) / topVal) * CHART_H;

  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-4"
      style={{ backgroundColor: '#141d2e', border: '1px solid #1e2d45' }}
    >
      <div>
        <h2 className="text-base font-bold text-slate-100">Performa per Aset</h2>
        <p className="text-xs mt-0.5" style={{ color: '#6b7a99' }}>
          Prioritaskan aset yang menghasilkan konsisten.
        </p>
      </div>

      {/* Bar chart */}
      <div className="overflow-x-auto">
        <svg width={svgW} height={svgH} style={{ display: 'block', minWidth: '100%' }}
          aria-label="Bar chart performa per aset">
          {ticks.map((tick, i) => {
            const y = yPx(tick);
            return (
              <g key={i}>
                <line x1={PAD_LEFT} y1={y} x2={svgW} y2={y} stroke="#1e2d45" strokeWidth="1" />
                <text x={PAD_LEFT - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#4b5a7a">
                  ${tick.toFixed(2).replace('.', ',')}
                </text>
              </g>
            );
          })}
          {rows.map((row, i) => {
            const x      = PAD_LEFT + BAR_GAP + i * (BAR_W + BAR_GAP);
            const barH   = Math.max(2, (Math.max(0, row.netPnl) / topVal) * CHART_H);
            const barY   = CHART_H - barH;
            const color  = row.netPnl >= 0 ? '#34d399' : '#f87171';
            return (
              <g key={row.symbol}>
                <rect x={x} y={barY} width={BAR_W} height={barH} fill={color} rx="4" />
                <text x={x + BAR_W / 2} y={CHART_H + 20} textAnchor="middle" fontSize="11" fill="#8899bb">
                  {row.symbol}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Table */}
      <table className="w-full text-xs" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #1e2d45' }}>
            {['ASET', 'TRADE', 'NET P/L', 'WIN RATE'].map(h => (
              <th key={h} className="pb-2 font-semibold text-left"
                style={{ color: '#6b7a99', letterSpacing: '0.07em' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={4} className="pt-4 text-center" style={{ color: '#4b5a7a' }}>
                Tidak ada data
              </td>
            </tr>
          ) : rows.map((row, i) => {
            const wr = row.trades > 0 ? row.wins / row.trades : null;
            return (
              <tr key={row.symbol} style={{
                backgroundColor: row.netPnl > 0 ? 'rgba(52,211,153,0.07)' : 'transparent',
                borderBottom: i < rows.length - 1 ? '1px solid #1a2235' : 'none',
              }}>
                <td className="py-2.5 font-bold" style={{ color: '#e2e8f0' }}>{row.symbol}</td>
                <td className="py-2.5 tabular" style={{ color: '#8899bb' }}>{row.trades}</td>
                <td className="py-2.5 font-semibold tabular"
                  style={{ color: row.netPnl >= 0 ? '#34d399' : '#f87171' }}>
                  {fmtMoney(row.netPnl)}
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
