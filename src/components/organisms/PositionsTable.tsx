import { useEffect, useRef, useState } from 'react';
import { Position } from '../../hooks/useLive';
import { formatUSC, formatPct, formatPrice, formatLot, calcDuration, formatWIB } from '../../helpers/format';
import { ModuleBadge } from '../molecules/ModuleBadge';

interface Props {
  positions: Position[];
  nowMs: number; // dari timer global
}

// Hitung R-multiple jika SL awal diketahui
function calcR(pos: Position): string {
  if (!pos.sl || pos.sl === 0) return '-';
  const risk = Math.abs(pos.open_price - pos.sl);
  if (risk === 0) return '-';
  const priceDiff = pos.type === 'BUY'
    ? pos.price_now - pos.open_price
    : pos.open_price - pos.price_now;
  return `${(priceDiff / risk).toFixed(1)}R`;
}

// Jarak ke SL dalam poin
function distToSL(pos: Position): string {
  if (!pos.sl || pos.sl === 0) return '-';
  const dist = pos.type === 'BUY'
    ? pos.price_now - pos.sl
    : pos.sl - pos.price_now;
  return `${dist.toFixed(2)}`;
}

function ProfitCell({ profit, prev }: { profit: number; prev: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (Math.abs(profit - prev) > 0.001 && ref.current) {
      const cls = profit > prev ? 'flash-green' : 'flash-red';
      ref.current.classList.remove('flash-green', 'flash-red');
      void ref.current.offsetWidth; // reflow
      ref.current.classList.add(cls);
    }
  }, [profit, prev]);

  return (
    <span
      ref={ref}
      className={`tabular font-bold text-sm ${profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
    >
      {formatUSC(profit, true)}
    </span>
  );
}

export function PositionsTable({ positions, nowMs }: Props) {
  // Simpan nilai profit sebelumnya untuk animasi flash
  const prevProfits = useRef<Map<number, number>>(new Map());
  const [, forceRender] = useState(0);

  useEffect(() => {
    // Update prev profits setelah render
    for (const p of positions) {
      prevProfits.current.set(p.ticket, p.profit);
    }
  });

  const totalFloating = positions.reduce((s, p) => s + p.profit, 0);
  const totalLot      = positions.reduce((s, p) => s + p.lot, 0);

  if (positions.length === 0) {
    return (
      <div className="bg-surface-card border border-surface-border rounded-xl flex-1 flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Posisi Terbuka</h3>
          <span className="text-xs text-slate-500 bg-surface-border px-2 py-0.5 rounded-full">0 Posisi</span>
        </div>
        <div className="flex-1 flex items-center justify-center py-16">
          <p className="text-slate-500 text-sm">Tidak ada posisi terbuka</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl flex-1 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Posisi Terbuka</h3>
        <span className="text-xs font-semibold text-blue-400 bg-blue-400/10 px-2.5 py-0.5 rounded-full">
          {positions.length} Posisi
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-surface-border">
              {['Modul','Arah','Lot','Open (WIB)','Durasi','Open Price','Harga Ini','SL / TP','🔒','Floating','%','R'].map(h => (
                <th key={h} className="text-left text-[11px] font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {positions.map(pos => {
              const prev = prevProfits.current.get(pos.ticket) ?? pos.profit;
              const profitPct = pos.profit !== 0 ? (pos.profit / 100) : 0; // per 100 USC
              const rowBg = pos.profit > 0 ? 'hover:bg-emerald-500/5' : pos.profit < 0 ? 'hover:bg-red-500/5' : '';

              return (
                <tr
                  key={pos.ticket}
                  className={`border-b border-surface-border/50 transition-colors ${rowBg}`}
                >
                  <td className="px-3 py-2.5">
                    <ModuleBadge name={pos.module_name} />
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`font-bold text-[11px] px-2 py-0.5 rounded-full ${
                      pos.type === 'BUY'
                        ? 'text-emerald-400 bg-emerald-400/15'
                        : 'text-red-400 bg-red-400/15'
                    }`}>
                      {pos.type}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 tabular text-slate-300">{formatLot(pos.lot)}</td>
                  <td className="px-3 py-2.5 text-slate-400 whitespace-nowrap">{formatWIB(pos.open_time)}</td>
                  <td className="px-3 py-2.5">
                    <span className="font-mono text-amber-400 font-semibold">
                      {calcDuration(pos.open_time, nowMs)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 tabular text-slate-400">{formatPrice(pos.open_price)}</td>
                  <td className="px-3 py-2.5 tabular text-slate-200 font-medium">{formatPrice(pos.price_now)}</td>
                  <td className="px-3 py-2.5 tabular text-slate-400 whitespace-nowrap">
                    <span className="text-red-400/80">{pos.sl ? formatPrice(pos.sl) : '-'}</span>
                    <span className="text-slate-600 mx-1">/</span>
                    <span className="text-emerald-400/80">{pos.tp ? formatPrice(pos.tp) : '-'}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {pos.locked ? (
                      <span title="Profit terkunci" className="text-emerald-400">🔒</span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <ProfitCell profit={pos.profit} prev={prev} />
                  </td>
                  <td className="px-3 py-2.5 tabular">
                    <span className={`text-xs ${pos.profit >= 0 ? 'text-emerald-400/70' : 'text-red-400/70'}`}>
                      {formatPct(profitPct, true)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 tabular text-slate-400">
                    <span className={pos.profit >= 0 ? 'text-emerald-400/70' : 'text-red-400/70'}>
                      {calcR(pos)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Total row */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-surface-border bg-surface-border/30">
        <span className="text-xs text-slate-400 font-medium">
          TOTAL ({positions.length} posisi, {formatLot(totalLot)} lot)
        </span>
        <span className={`tabular font-bold text-sm ${totalFloating >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {formatUSC(totalFloating, true)} USC
        </span>
      </div>
    </div>
  );
}
