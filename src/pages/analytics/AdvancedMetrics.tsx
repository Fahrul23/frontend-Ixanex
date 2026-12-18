/**
 * AdvancedMetrics — "Metrik Performa Lanjutan" section
 */

import { AnalyticsMetrics } from '../../hooks/useAnalytics';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { MetricCard } from '../../components/atoms/Card';
import { colorOfValue } from '../../helpers/colors';
import {
  IcoTrendUp, IcoTrendDown, IcoColumnBars,
  IcoDollar, IcoWaveUp, IcoWaveDown,
} from '../../components/atoms/icons';

function fmtMoneySigned(val: number): string {
  const abs = Math.abs(val).toFixed(2).replace('.', ',');
  if (val === 0) return '$0,00';
  return val < 0 ? `-$${abs}` : `+$${abs}`;
}

export function AdvancedMetrics({ m }: { m: AnalyticsMetrics }) {
  const bp = useBreakpoint();
  const isMobile = bp === 'mobile';
  /* Row 1: 4 cols on desktop, 2 on mobile/tablet */
  const row1Cols = isMobile ? 2 : 4;
  /* Row 2: 3 cols on desktop, 2 on mobile, 3 on tablet */
  const row2Cols = isMobile ? 2 : 3;

  return (
    <div className="mt-6">
      <h2 className="text-base font-bold text-slate-100 mb-4">
        Metrik Performa Lanjutan
      </h2>

      {/* Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${row1Cols}, 1fr)`, gap: '16px', marginBottom: '16px' }}>

        {/* Return (TWR) */}
        <MetricCard
          icon={<IcoTrendUp color="#8899bb" size={16} />}
          title="Return (TWR)"
          value={
            m.returnTwr !== null
              ? <span style={{ color: colorOfValue(m.returnTwr) }}>
                  {m.returnTwr >= 0 ? '+' : ''}{(m.returnTwr * 100).toFixed(2)}%
                </span>
              : <span style={{ color: '#4b5a7a' }}>—</span>
          }
          note={
            m.returnTwr === null
              ? 'TWR belum tersedia untuk data modal/return saat ini.'
              : undefined
          }
        />

        {/* Average R */}
        <MetricCard
          icon={<IcoColumnBars color="#8899bb" size={16} />}
          title="Average R"
          value={
            m.avgR !== null
              ? <span style={{ color: colorOfValue(m.avgR) }}>
                  {m.avgR >= 0 ? '+' : ''}{m.avgR.toFixed(2)} R
                </span>
              : <span style={{ color: '#4b5a7a' }}>—</span>
          }
          note={
            m.avgR !== null
              ? `Dari ${m.totalTrades} trade dengan data risiko/R valid; Futures dikecualikan.`
              : 'Belum ada trade dengan data R.'
          }
        />

        {/* Average Win */}
        <MetricCard
          icon={<IcoTrendUp color="#8899bb" size={16} />}
          title="Average Win"
          value={
            m.avgWin !== null
              ? <span style={{ color: '#34d399' }}>{fmtMoneySigned(m.avgWin)}</span>
              : <span style={{ color: '#4b5a7a' }}>—</span>
          }
          note={
            m.avgWin !== null
              ? `Rata-rata Net P/L trade menang (${m.wins} trade).`
              : 'Belum ada trade dengan Net P/L positif.'
          }
        />

        {/* Average Loss */}
        <MetricCard
          icon={<IcoTrendDown color="#8899bb" size={16} />}
          title="Average Loss"
          value={
            m.avgLoss !== null
              ? <span style={{ color: '#f87171' }}>{fmtMoneySigned(m.avgLoss)}</span>
              : <span style={{ color: '#4b5a7a' }}>—</span>
          }
          note={
            m.avgLoss !== null
              ? `Rata-rata Net P/L trade rugi (${m.losses} trade).`
              : 'Belum ada trade dengan Net P/L negatif.'
          }
        />
      </div>

      {/* Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${row2Cols}, 1fr)`, gap: '16px' }}>

        {/* Payoff Ratio */}
        <MetricCard
          icon={<IcoDollar color="#8899bb" size={16} />}
          title="Payoff Ratio"
          value={
            m.payoffRatio !== null
              ? <span style={{ color: m.payoffRatio >= 1 ? '#34d399' : '#f87171' }}>
                  {m.payoffRatio.toFixed(2)}
                </span>
              : <span style={{ color: '#4b5a7a' }}>—</span>
          }
          note={
            m.payoffRatio === null
              ? 'Memerlukan setidaknya satu trade menang dan satu trade rugi.'
              : '|Avg Win| ÷ |Avg Loss|; > 1 lebih baik.'
          }
        />

        {/* Sharpe */}
        <MetricCard
          icon={<IcoWaveUp color="#8899bb" size={16} />}
          title="Sharpe"
          value={
            m.sharpeRatio !== null
              ? <span style={{ color: colorOfValue(m.sharpeRatio) }}>
                  {m.sharpeRatio.toFixed(2)}
                </span>
              : <span style={{ color: '#4b5a7a' }}>—</span>
          }
          note={
            m.sharpeRatio === null
              ? `Perlu minimal 20 hari dengan Net P/L; saat ini ${m.totalTrades < 1 ? '0' : '1'} hari.`
              : 'Return ÷ volatilitas total (inkl. upside).'
          }
        />

        {/* Sortino */}
        <MetricCard
          icon={<IcoWaveDown color="#8899bb" size={16} />}
          title="Sortino"
          value={
            m.sortinoRatio !== null
              ? <span style={{ color: colorOfValue(m.sortinoRatio) }}>
                  {m.sortinoRatio.toFixed(2)}
                </span>
              : <span style={{ color: '#4b5a7a' }}>—</span>
          }
          note={
            m.sortinoRatio === null
              ? `Perlu minimal 20 hari dengan Net P/L; saat ini ${m.totalTrades < 1 ? '0' : '1'} hari.`
              : 'Return ÷ volatilitas downside saja.'
          }
        />
      </div>
    </div>
  );
}
