/**
 * ProtectionSection — panel proteksi EA (live page)
 */

import React from 'react';
import { LiveData } from '../../hooks/useLive';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { COLORS }    from '../../helpers/colors';
import { fmtPctRaw } from '../../helpers/format';
import { ProgressBar } from '../../components/atoms';

const C = COLORS;

export function ProtectionSection({ guards }: { guards: NonNullable<LiveData['guards']> }) {
  const bp = useBreakpoint();
  const ddColor   = guards.ddt_dd_pct > 10 ? C.red : guards.ddt_dd_pct > 5 ? C.amber : C.green;
  const dttFactor = guards.ddt_factor === 1 ? '1.0× Normal'
    : guards.ddt_factor === 0.5 ? '0.5× Throttled' : '0.25× Heavy';

  const ROW: React.CSSProperties = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    fontSize: '12px',
  };
  const LABEL: React.CSSProperties = { color: C.textSub };
  const VAL  : React.CSSProperties = { fontWeight: 600, color: C.textMain, fontVariantNumeric: 'tabular-nums' };

  return (
    <div style={{
      backgroundColor: C.card, border: `1px solid ${C.border}`,
      borderRadius: '16px', padding: '18px 20px',
      display: 'flex', flexDirection: 'column', gap: '14px',
      /* On mobile: full width; on tablet+: fixed 280px */
      width: bp === 'mobile' ? '100%' : '280px',
      flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={C.textSub} strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        <span style={{ fontWeight: 700, fontSize: '13px', color: C.textMain }}>Proteksi EA</span>
      </div>

      {/* DDT */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={ROW}>
          <span style={LABEL}>DDT Status</span>
          <span style={{ ...VAL, color: guards.ddt_enabled ? C.green : C.textDim,
            fontSize: '11px', backgroundColor: guards.ddt_enabled ? 'rgba(52,211,153,0.1)' : C.border,
            padding: '2px 8px', borderRadius: '20px' }}>
            {guards.ddt_enabled ? dttFactor : 'Nonaktif'}
          </span>
        </div>
        <div style={ROW}>
          <span style={LABEL}>DD Saat Ini</span>
          <span style={{ ...VAL, color: ddColor }}>{guards.ddt_dd_pct.toFixed(1)}%</span>
        </div>
        <ProgressBar value={guards.ddt_dd_pct} max={15} color={ddColor} />
        <span style={{ fontSize: '10px', color: C.textDim }}>Ambang: 5% → 0.5× | 10% → 0.25×</span>
      </div>

      <div style={{ borderTop: `1px solid ${C.border}` }} />

      {/* CAP */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={ROW}>
          <span style={LABEL}>CAP Searah</span>
          <span style={{ ...VAL, color: '#60a5fa' }}>Max {guards.cap_max_same_dir}</span>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {[
            { label: 'BUY', val: guards.cap_buy_open, color: C.green },
            { label: 'SELL', val: guards.cap_sell_open, color: C.red },
          ].map(({ label, val, color }) => (
            <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <div style={{ ...ROW, fontSize: '11px' }}>
                <span style={LABEL}>{label}</span>
                <span style={{ fontWeight: 600, color }}>{val}/{guards.cap_max_same_dir}</span>
              </div>
              <ProgressBar value={val} max={guards.cap_max_same_dir} color={color} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${C.border}` }} />

      {/* Loss limits */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
        <div style={ROW}>
          <span style={LABEL}>Loss Harian</span>
          <span style={{ ...VAL, color: guards.daily_loss_pct < -1.5 ? C.red : C.green }}>
            {fmtPctRaw(guards.daily_loss_pct, true)}
          </span>
        </div>
        <div style={ROW}>
          <span style={LABEL}>P/L Bulanan</span>
          <span style={{ ...VAL, color: guards.monthly_loss_pct >= 0 ? C.green : C.red }}>
            {fmtPctRaw(guards.monthly_loss_pct, true)}
          </span>
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${C.border}` }} />

      {/* Kill switch */}
      <div style={ROW}>
        <span style={LABEL}>Kill Switch</span>
        <span style={{
          fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px',
          backgroundColor: guards.kill_switch ? 'rgba(248,113,113,0.12)' : 'rgba(52,211,153,0.1)',
          color: guards.kill_switch ? C.red : C.green,
        }}>
          {guards.kill_switch ? '⚠ AKTIF' : 'NONAKTIF'}
        </span>
      </div>
    </div>
  );
}
