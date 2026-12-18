/**
 * AnalyticsPage — thin orchestrator
 * State + data fetching only; rendering delegated to section components.
 */

import { useState } from 'react';
import { useAnalytics, PeriodFilter, DateRange } from '../../hooks/useAnalytics';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { PageHeader }      from '../../components/atoms/PageHeader';
import { COLORS }          from '../../helpers/colors';
import { PeriodFilter as PeriodFilterBar, periodSourceLabel } from './PeriodFilter';
import { MetricsGrid }     from './MetricsGrid';
import { AdvancedMetrics } from './AdvancedMetrics';
import { AssetPanel }      from './AssetPanel';
import { DayPanel }        from './DayPanel';
import {
  SkeletonMetricsGrid,
  SkeletonAdvancedMetrics,
  SkeletonAssetDayPanel,
} from '../../components/atoms/Skeleton';

export function AnalyticsPage() {
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [range, setRange]   = useState<DateRange>(() => {
    const now  = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: from.toISOString().slice(0, 10), to: now.toISOString().slice(0, 10) };
  });

  const bp = useBreakpoint();
  const isMobile = bp === 'mobile';

  const { loading, metrics, trades } = useAnalytics(
    period,
    period === 'custom' ? range : undefined,
  );

  const sourceLabel = periodSourceLabel(period, range);

  /* Column layout for AssetPanel + DayPanel */
  const panelGridCols = isMobile ? '1fr' : '1fr 1fr';

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ backgroundColor: COLORS.bg }}>
      <div className="flex-1 overflow-y-auto px-3 md:px-6 pt-5 pb-8">

        <PageHeader
          breadcrumb="Analytics"
          title="Analitik Trading"
          subtitle="Fokus ke edge, hasil, risiko, dan sumber profit — bukan sekadar banyak angka."
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke={COLORS.textDim} strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          }
        />

        {/* Period filter pills */}
        <PeriodFilterBar
          period={period}
          range={range}
          onPeriod={setPeriod}
          onRange={setRange}
        />

        {/* Source label */}
        <div className="flex items-center gap-1.5 mb-6">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
            stroke={COLORS.textDim} strokeWidth="2">
            <path d="M3 3h18v4H3z"/>
            <path d="M3 10h18v4H3z"/>
            <path d="M3 17h18v4H3z"/>
          </svg>
          <span className="text-xs" style={{ color: COLORS.textDim }}>{sourceLabel}</span>
        </div>

        {/* Main content */}
        {loading ? (
          <>
            <SkeletonMetricsGrid />
            <SkeletonAdvancedMetrics />
            <SkeletonAssetDayPanel />
          </>
        ) : (
          <>
            {/* 6 main metric cards — responsive grid handled inside MetricsGrid */}
            <MetricsGrid m={metrics} />

            {/* Advanced metrics */}
            {metrics && <AdvancedMetrics m={metrics} />}

            {/* Performa per Aset + per Hari — stack on mobile */}
            <div className="mt-6" style={{ display: 'grid', gridTemplateColumns: panelGridCols, gap: '16px' }}>
              <AssetPanel trades={trades} />
              <DayPanel   trades={trades} />
            </div>
          </>
        )}

      </div>
    </div>
  );
}
