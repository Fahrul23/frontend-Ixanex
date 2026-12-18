/**
 * MetricsGrid — 6 kartu metrik utama Analytics
 */

import React from 'react';
import { AnalyticsMetrics } from '../../hooks/useAnalytics';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { MetricCard } from '../../components/atoms/Card';
import { colorOfValue } from '../../helpers/colors';
import { fmtMoney, fmtMoneyPlain, fmtPct } from '../../helpers/format';
import {
  IcoMonitor, IcoListRows, IcoClock,
  IcoDollar, IcoTrendUp, IcoPulse,
} from '../../components/atoms/icons';

function fmtMoneySigned(val: number): string {
  const abs = Math.abs(val).toFixed(2).replace('.', ',');
  if (val === 0) return '$0,00';
  return val < 0 ? `-$${abs}` : `+$${abs}`;
}

/* ── Infinity symbol pill ── */
function InfinityBadge() {
  return (
    <div
      className="flex items-center justify-center rounded"
      style={{
        width: '56px', height: '32px',
        backgroundColor: '#1a2744',
        fontSize: '28px', lineHeight: 1,
        color: '#34d399',
      }}
      aria-label="Infinity"
    >
      ∞
    </div>
  );
}

interface Props {
  m: AnalyticsMetrics | null;
}

export function MetricsGrid({ m }: Props) {
  const bp = useBreakpoint();
  /* mobile: 1 col, tablet: 2 col, desktop: 3 col */
  const cols = bp === 'mobile' ? 1 : bp === 'tablet' ? 2 : 3;

  /* ── Profit Factor value node ── */
  const pfNode = (() => {
    if (!m || m.profitFactor === null) return <span style={{ color: '#4b5a7a' }}>—</span>;
    if (!isFinite(m.profitFactor))     return <InfinityBadge />;
    const c = m.profitFactor >= 1 ? '#34d399' : '#f87171';
    return <span style={{ color: c }}>{m.profitFactor.toFixed(2)}</span>;
  })();

  /* ── Max Drawdown value node ── */
  const ddNode = (() => {
    if (!m || m.maxDrawdown === null) return <span style={{ color: '#4b5a7a' }}>—</span>;
    return <span style={{ color: '#f87171' }}>{fmtMoneyPlain(Math.abs(m.maxDrawdown))}</span>;
  })();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '16px' }}>

      {/* 1 — Net P&L */}
      <MetricCard
        icon={<IcoMonitor color="#8899bb" size={16} />}
        title="Net P&L"
        value={
          <span style={{ color: m ? colorOfValue(m.netPnl) : '#e2e8f0' }}>
            {m ? fmtMoneySigned(m.netPnl) : '—'}
          </span>
        }
        sub={m ? `${m.totalTrades} trade` : undefined}
      />

      {/* 2 — Jumlah Trade */}
      <MetricCard
        icon={<IcoListRows color="#8899bb" size={16} />}
        title="Jumlah Trade"
        value={
          <span style={{ color: '#e2e8f0' }}>
            {m ? m.totalTrades : '—'}
          </span>
        }
        sub={
          m
            ? `${m.wins} win · ${m.losses} loss · ${m.breakeven} impas`
            : undefined
        }
      />

      {/* 3 — Win Rate */}
      <MetricCard
        icon={<IcoClock color="#8899bb" size={16} />}
        title="Win Rate"
        value={
          <span style={{ color: '#e2e8f0' }}>
            {m && m.winRate !== null ? fmtPct(m.winRate) : '—'}
          </span>
        }
        sub={
          m
            ? 'Menang ÷ (menang + kalah); impas dikecualikan'
            : undefined
        }
      />

      {/* 4 — Profit Factor */}
      <MetricCard
        icon={<IcoDollar color="#8899bb" size={16} />}
        title="Profit Factor"
        value={pfNode}
        note="> 1 berarti gross profit lebih besar"
      />

      {/* 5 — Expectancy */}
      <MetricCard
        icon={<IcoTrendUp color="#8899bb" size={16} />}
        title="Expectancy"
        value={
          <span style={{
            color: m && m.expectancy !== null ? colorOfValue(m.expectancy) : '#4b5a7a',
          }}>
            {m && m.expectancy !== null ? fmtMoneySigned(m.expectancy) : '—'}
          </span>
        }
        note="expected net P&L per trade"
      />

      {/* 6 — Max Drawdown */}
      <MetricCard
        icon={<IcoPulse color="#8899bb" size={16} />}
        title="Max Drawdown"
        value={ddNode}
        note={
          m && m.maxDrawdown !== null
            ? `P/L trade saja; arus kas dikecualikan · ${fmtMoney(m.maxDrawdown)} peak-to-trough`
            : 'P/L trade saja; arus kas dikecualikan · $0,00 peak-to-trough'
        }
      />

    </div>
  );
}
