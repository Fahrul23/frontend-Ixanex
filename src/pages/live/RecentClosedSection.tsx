/**
 * RecentClosedSection — daftar trade yang baru ditutup (live page)
 */

import { ClosedTrade } from '../../hooks/useLive';
import { COLORS }       from '../../helpers/colors';
import { fmtMoney, fmtDateTime } from '../../helpers/format';
import { ModulePill, DirectionBadge } from '../../components/atoms';

const C = COLORS;

export function RecentClosedSection({ trades }: { trades: ClosedTrade[] }) {
  const REASON: Record<string, string> = {
    tp: 'TP', sl: 'SL', time_stop: 'Time',
    manual: 'Manual', kill_switch: 'Kill SW',
    friday_close: 'Jumat', unknown: '?',
  };

  return (
    <div style={{
      backgroundColor: C.card, border: `1px solid ${C.border}`,
      borderRadius: '16px', overflow: 'hidden', flex: 1, minWidth: 0,
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 20px', borderBottom: `1px solid ${C.border}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={C.textSub} strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          <span style={{ fontWeight: 700, fontSize: '13px', color: C.textMain }}>Baru Ditutup</span>
        </div>
        <span style={{ fontSize: '11px', color: C.textDim }}>10 terakhir</span>
      </div>

      {trades.length === 0 ? (
        <div style={{ padding: '32px', textAlign: 'center', color: C.textDim, fontSize: '12px' }}>
          Belum ada trade tertutup
        </div>
      ) : (
        <div style={{ overflowY: 'auto', maxHeight: '240px' }}>
          {trades.map((t, i) => (
            <div key={`${t.position_id}-${i}`} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 20px', borderBottom: `1px solid ${C.border2}`,
              transition: 'background-color 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1a2744')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <ModulePill name={t.module_name} />
              <DirectionBadge type={t.type} />
              <span style={{
                flex: 1, fontWeight: 700, fontSize: '13px',
                color: t.profit >= 0 ? C.green : C.red,
                fontVariantNumeric: 'tabular-nums',
              }}>
                {fmtMoney(t.profit, true)}
              </span>
              <span style={{ fontSize: '11px', color: C.textDim }}>{fmtDateTime(t.close_time)}</span>
              <span style={{
                fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '6px',
                backgroundColor: t.profit >= 0 ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)',
                color: t.profit >= 0 ? C.green : C.red,
              }}>
                {REASON[t.close_reason] ?? t.close_reason}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
