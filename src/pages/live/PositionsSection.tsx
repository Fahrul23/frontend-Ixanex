/**
 * PositionsSection — tabel posisi terbuka (live page)
 */

import React, { useEffect, useRef } from 'react';
import { Position } from '../../hooks/useLive';
import { COLORS }    from '../../helpers/colors';
import { fmtMoney, fmtPrice, fmtDuration, fmtDateTime } from '../../helpers/format';
import { ModulePill, DirectionBadge, LockedIcon } from '../../components/atoms';

const C = COLORS;

/* ── Profit cell with flash animation ── */
function ProfitCell({ profit, prevProfit }: { profit: number; prevProfit: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (Math.abs(profit - prevProfit) > 0.001 && ref.current) {
      const cls = profit > prevProfit ? 'flash-green' : 'flash-red';
      ref.current.classList.remove('flash-green', 'flash-red');
      void ref.current.offsetWidth;
      ref.current.classList.add(cls);
    }
  }, [profit, prevProfit]);
  return (
    <span ref={ref} style={{
      fontWeight: 700, fontSize: '13px',
      color: profit >= 0 ? C.green : C.red,
      fontVariantNumeric: 'tabular-nums',
    }}>
      {fmtMoney(profit, true)}
    </span>
  );
}

export function PositionsSection({ positions, nowMs }: { positions: Position[]; nowMs: number }) {
  const prevProfits = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    positions.forEach(p => prevProfits.current.set(p.ticket, p.profit));
  });

  const totalFloating = positions.reduce((s, p) => s + p.profit, 0);
  const totalLot      = positions.reduce((s, p) => s + p.lot, 0);

  const TH_STYLE: React.CSSProperties = {
    padding: '10px 12px', textAlign: 'left',
    fontSize: '11px', fontWeight: 600,
    color: C.textDim, letterSpacing: '0.07em',
    whiteSpace: 'nowrap', borderBottom: `1px solid ${C.border}`,
    backgroundColor: '#0a1020',
  };
  const TD: React.CSSProperties = {
    padding: '11px 12px', fontSize: '12px',
    color: C.textSub, whiteSpace: 'nowrap',
    borderBottom: `1px solid ${C.border2}`,
  };

  return (
    <div style={{
      backgroundColor: C.card, border: `1px solid ${C.border}`,
      borderRadius: '16px', overflow: 'hidden',
    }}>
      {/* header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px', borderBottom: `1px solid ${C.border}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.textSub} strokeWidth="2">
            <rect x="2" y="3" width="20" height="14" rx="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
          <span style={{ fontWeight: 700, fontSize: '13px', color: C.textMain }}>Posisi Terbuka</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            fontSize: '11px', fontWeight: 600, padding: '3px 10px',
            borderRadius: '20px', backgroundColor: 'rgba(37,99,235,0.15)', color: '#60a5fa',
          }}>
            {positions.length} posisi · {totalLot.toFixed(2)} lot
          </span>
          <span style={{
            fontSize: '13px', fontWeight: 700,
            color: totalFloating >= 0 ? C.green : C.red,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {fmtMoney(totalFloating, true)}
          </span>
        </div>
      </div>

      {positions.length === 0 ? (
        <div style={{ padding: '48px', textAlign: 'center', color: C.textDim, fontSize: '13px' }}>
          Tidak ada posisi terbuka
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['MODUL','ARAH','LOT','BUKA','DURASI','ENTRY','HARGA INI','SL','TP','FLOATING','R','🔒'].map(h => (
                  <th key={h} style={TH_STYLE}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {positions.map((pos, i) => {
                const prev  = prevProfits.current.get(pos.ticket) ?? pos.profit;
                const bgRow = i % 2 === 0 ? C.card : '#111826';
                const riskPts = pos.sl > 0 ? Math.abs(pos.open_price - pos.sl) : 0;
                const gainPts = pos.type === 'BUY'
                  ? pos.price_now - pos.open_price
                  : pos.open_price - pos.price_now;
                const rMultiple = riskPts > 0 ? (gainPts / riskPts).toFixed(1) + 'R' : '—';
                const rColor    = gainPts >= 0 ? C.green : C.red;

                return (
                  <tr key={pos.ticket}
                    style={{ backgroundColor: bgRow, cursor: 'default' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1a2744')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = bgRow)}
                  >
                    <td style={TD}><ModulePill name={pos.module_name} /></td>
                    <td style={TD}><DirectionBadge type={pos.type} /></td>
                    <td style={{ ...TD, color: C.textMain, fontVariantNumeric: 'tabular-nums' }}>{pos.lot.toFixed(2)}</td>
                    <td style={TD}>{fmtDateTime(pos.open_time)}</td>
                    <td style={{ ...TD, color: C.amber, fontWeight: 600, fontFamily: 'monospace' }}>
                      {fmtDuration(pos.open_time, nowMs)}
                    </td>
                    <td style={{ ...TD, fontVariantNumeric: 'tabular-nums' }}>{fmtPrice(pos.open_price)}</td>
                    <td style={{ ...TD, color: C.textMain, fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{fmtPrice(pos.price_now)}</td>
                    <td style={{ ...TD, color: '#f87171aa', fontVariantNumeric: 'tabular-nums' }}>
                      {pos.sl > 0 ? fmtPrice(pos.sl) : '—'}
                    </td>
                    <td style={{ ...TD, color: '#34d399aa', fontVariantNumeric: 'tabular-nums' }}>
                      {pos.tp > 0 ? fmtPrice(pos.tp) : '—'}
                    </td>
                    <td style={TD}>
                      <ProfitCell profit={pos.profit} prevProfit={prev} />
                    </td>
                    <td style={{ ...TD, color: rColor, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                      {rMultiple}
                    </td>
                    <td style={{ ...TD, textAlign: 'center' }}>
                      <LockedIcon locked={pos.locked} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
