/**
 * LivePage — Monitoring Posisi Live
 * Responsive: mobile / tablet / desktop
 */

import { useEffect, useState } from 'react';
import { LiveData } from '../../hooks/useLive';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { PageHeader } from '../../components/atoms/PageHeader';
import { StatCard }   from '../../components/atoms/Card';
import { StatusPill } from '../../components/atoms/Badge';
import { COLORS }     from '../../helpers/colors';
import { fmtMoney, fmtPctRaw } from '../../helpers/format';
import { buildDummyData }      from './dummyData';
import { PositionsSection }    from './PositionsSection';
import { ProtectionSection }   from './ProtectionSection';
import { RecentClosedSection } from './RecentClosedSection';
import {
  SkeletonLiveStats,
  SkeletonPositionsTable,
} from '../../components/atoms/Skeleton';

export function LivePageFull({ data: liveData }: { data: LiveData }) {
  const bp = useBreakpoint();
  const [nowMs, setNowMs] = useState(Date.now());
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const dummy   = buildDummyData();
  const isDemo  = !liveData.account;
  const data    = liveData.account ? liveData : dummy;
  const acc     = data.account!;
  const floating = acc.equity - acc.balance;
  const ddPct    = acc.peak_balance > 0 ? ((acc.balance - acc.peak_balance) / acc.peak_balance) * 100 : 0;

  const fmtBal = (v: number) => `$${v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

  if (booting && isDemo) {
    return (
      <div style={{ backgroundColor: COLORS.bg, height: '100%', overflowY: 'auto' }}>
        <div style={{ padding: '20px 24px 32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <SkeletonLiveStats />
          <SkeletonPositionsTable />
        </div>
      </div>
    );
  }

  /* ── Responsive stat card grid ── */
  // mobile: 2-col wrap, tablet: 3-col, desktop: 5-col (single row)
  const statGridStyle: React.CSSProperties = bp === 'mobile'
    ? { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }
    : bp === 'tablet'
    ? { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }
    : { display: 'flex', gap: '12px' };

  /* ── Guards + RecentClosed layout ── */
  const bottomSectionStyle: React.CSSProperties = bp === 'mobile'
    ? { display: 'flex', flexDirection: 'column', gap: '12px' }
    : { display: 'flex', gap: '12px', alignItems: 'flex-start' };

  const padding = bp === 'mobile' ? '16px 12px 32px' : '20px 24px 32px';

  return (
    <div style={{ backgroundColor: COLORS.bg, height: '100%', overflowY: 'auto' }}>
      <div style={{ padding, display: 'flex', flexDirection: 'column', gap: '16px' }}>

        <PageHeader
          breadcrumb="Live Monitoring"
          title="Posisi & Akun"
          subtitle={`${acc.alias} · ${acc.symbol} · EA v${acc.ea_version}`}
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textDim} strokeWidth="2">
              <circle cx="12" cy="12" r="3" fill={COLORS.textDim} stroke="none"/>
              <path d="M6.3 6.3a8 8 0 0 0 0 11.4"/><path d="M17.7 6.3a8 8 0 0 1 0 11.4"/>
            </svg>
          }
          actions={
            <>
              {isDemo && (
                <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '20px', backgroundColor: 'rgba(251,191,36,0.1)', color: COLORS.amber, border: `1px solid rgba(251,191,36,0.2)` }}>
                  DATA DEMO
                </span>
              )}
              <StatusPill status={data.status} />
            </>
          }
        />

        {/* Stat cards — responsive grid */}
        <div style={statGridStyle}>
          <StatCard label="Balance"       value={fmtBal(acc.balance)} />
          <StatCard label="Equity"        value={fmtBal(acc.equity)}
            valueColor={floating >= 0 ? COLORS.green : COLORS.red}
            sub={`${fmtMoney(floating, true)} floating`} />
          <StatCard label="Floating P/L"  value={fmtMoney(floating, true)}
            valueColor={floating >= 0 ? COLORS.green : COLORS.red}
            sub={`${fmtPctRaw((floating / acc.balance) * 100, true)} dari balance`} />
          <StatCard label="Margin Level"  value={`${acc.margin_level.toFixed(1)}%`}
            sub={`Free margin: ${fmtBal(acc.free_margin)}`} />
          <StatCard label="DD dari Puncak" value={fmtPctRaw(ddPct, true)}
            valueColor={ddPct < -5 ? COLORS.amber : ddPct < -10 ? COLORS.red : COLORS.textMain}
            sub={`Peak: ${fmtBal(acc.peak_balance)}`} />
        </div>

        <PositionsSection positions={data.positions} nowMs={nowMs} />

        {/* Guards + RecentClosed: stack on mobile */}
        <div style={bottomSectionStyle}>
          {data.guards && <ProtectionSection guards={data.guards} />}
          <RecentClosedSection trades={data.recentClosed} />
        </div>

      </div>
    </div>
  );
}
