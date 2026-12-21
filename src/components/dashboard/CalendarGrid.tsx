/**
 * CalendarGrid — kalender trading bulanan
 * Mobile: daftar harian vertikal
 * Tablet/Desktop: 7-kolom grid
 */

import { useMemo } from 'react';
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, format,
} from 'date-fns';
import { DailyStats } from '../../hooks/useTrades';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface Props {
  year:       number;
  month:      number;
  dailyStats: DailyStats[];
  onDayClick: (date: string) => void;
}

const DAY_HEADERS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function buildWeeks(year: number, month: number): Date[][] {
  const first = startOfMonth(new Date(year, month - 1, 1));
  const last  = endOfMonth(first);
  const start = startOfWeek(first, { weekStartsOn: 1 });
  const end   = endOfWeek(last,   { weekStartsOn: 1 });
  const all   = eachDayOfInterval({ start, end });
  const weeks: Date[][] = [];
  for (let i = 0; i < all.length; i += 7) weeks.push(all.slice(i, i + 7));
  return weeks;
}

function fmtPnl(val: number): string {
  const abs = Math.abs(val).toFixed(2).replace('.', ',');
  return val < 0 ? `-$${abs}` : `+$${abs}`;
}

export function CalendarGrid({ year, month, dailyStats, onDayClick }: Props) {
  const bp = useBreakpoint();
  const isMobile = bp === 'mobile';

  const statsMap = useMemo(() => {
    const m = new Map<string, DailyStats>();
    dailyStats.forEach(d => m.set(d.date, d));
    return m;
  }, [dailyStats]);

  const weeks   = useMemo(() => buildWeeks(year, month), [year, month]);
  const today   = format(new Date(), 'yyyy-MM-dd');
  const monthDt = new Date(year, month - 1, 1);

  /* ── Mobile: render as a vertical daily list ── */
  if (isMobile) {
    // Get all days in the month
    const allDays = eachDayOfInterval({
      start: startOfMonth(monthDt),
      end:   endOfMonth(monthDt),
    });
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {allDays.map(day => {
          const key    = format(day, 'yyyy-MM-dd');
          const stats  = statsMap.get(key);
          const isToday = key === today;
          const hasTrades = !!stats && stats.trades > 0;
          const pnl    = stats?.netPnl ?? 0;
          const pnlColor = pnl > 0 ? '#34d399' : '#f87171';
          const bg = hasTrades
            ? pnl > 0 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.10)'
            : '#1a2235';
          const border = isToday ? '1.5px solid #3b82f6'
            : hasTrades
              ? pnl > 0 ? '1px solid rgba(52,211,153,0.3)' : '1px solid rgba(248,113,113,0.3)'
              : '1px solid #1e2d45';

          return (
            <button
              key={key}
              onClick={() => hasTrades && onDayClick(key)}
              style={{
                width: '100%',
                borderRadius: '10px',
                backgroundColor: bg,
                border,
                cursor: hasTrades ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                textAlign: 'left',
              }}
            >
              {/* Date number */}
              <span style={{
                fontWeight: 700, fontSize: '16px', minWidth: '28px',
                color: isToday ? '#60a5fa' : '#e2e8f0',
                lineHeight: 1,
              }}>
                {format(day, 'd')}
              </span>
              {/* Day label */}
              <span style={{ fontSize: '12px', color: '#6b7a99', minWidth: '36px' }}>
                {format(day, 'EEE')}
              </span>

              {hasTrades ? (
                <>
                  {/* P/L */}
                  <span style={{ fontWeight: 700, fontSize: '13px', color: pnlColor, fontVariantNumeric: 'tabular-nums', marginLeft: 'auto' }}>
                    {fmtPnl(pnl)}
                  </span>
                  {/* Win/loss dots */}
                  <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                    {Array.from({ length: Math.min(stats!.trades, 5) }).map((_, i) => (
                      <span key={i} style={{
                        width: '7px', height: '7px', borderRadius: '50%',
                        backgroundColor: i < stats!.wins ? '#34d399' : '#f87171',
                        display: 'inline-block',
                      }} />
                    ))}
                  </div>
                  <span style={{ fontSize: '11px', color: '#6b7a99' }}>{stats!.trades} trade</span>
                </>
              ) : (
                <span style={{ fontSize: '12px', color: '#3a4a62', marginLeft: 'auto' }}>—</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  /* ── Tablet / Desktop: 7-column grid (unchanged) ── */
  return (
    <div className="select-none">
      {/* ── Header hari ── */}
      <div
        className="grid mb-2"
        style={{ gridTemplateColumns: 'repeat(7, 1fr) 92px', gap: '6px' }}
      >
        {DAY_HEADERS.map(d => (
          <div
            key={d}
            className="text-center text-xs font-semibold py-1"
            style={{ color: '#8899bb' }}
          >
            {d}
          </div>
        ))}
        <div
          className="text-center text-xs font-semibold py-1 leading-tight"
          style={{ color: '#8899bb' }}
        >
          Total<br />Mingguan
        </div>
      </div>

      {/* ── Baris minggu ── */}
      <div className="flex flex-col" style={{ gap: '6px' }}>
        {weeks.map((week, wi) => {
          const weekTotal = week.reduce((sum, day) => {
            if (!isSameMonth(day, monthDt)) return sum;
            return sum + (statsMap.get(format(day, 'yyyy-MM-dd'))?.netPnl ?? 0);
          }, 0);
          const weekTrades = week.reduce((sum, day) => {
            if (!isSameMonth(day, monthDt)) return sum;
            return sum + (statsMap.get(format(day, 'yyyy-MM-dd'))?.trades ?? 0);
          }, 0);

          const inMonthDays = week.filter(d => isSameMonth(d, monthDt));
          const rangeLabel  = inMonthDays.length
            ? `${format(inMonthDays[0], 'd')}–${format(inMonthDays[inMonthDays.length - 1], 'd')}`
            : '';

          const weekHasTrades = weekTrades > 0;
          const weekBg = weekHasTrades
            ? weekTotal > 0 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.10)'
            : '#111827';
          const weekBorder = weekHasTrades
            ? weekTotal > 0 ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'
            : '#1e2d45';

          return (
            <div
              key={wi}
              className="grid"
              style={{ gridTemplateColumns: 'repeat(7, 1fr) 92px', gap: '6px' }}
            >
              {/* ── Sel hari ── */}
              {week.map((day, di) => {
                const key       = format(day, 'yyyy-MM-dd');
                const inMonth   = isSameMonth(day, monthDt);
                const stats     = inMonth ? statsMap.get(key) : undefined;
                const isToday   = key === today;
                const hasTrades = !!stats && stats.trades > 0;
                const pnl       = stats?.netPnl ?? 0;

                // warna background card berdasarkan P&L
                const bg = !inMonth
                  ? 'transparent'
                  : hasTrades
                    ? pnl > 0
                      ? 'rgba(16,185,129,0.12)'   // hijau transparan
                      : 'rgba(239,68,68,0.10)'    // merah transparan
                    : '#1a2235';

                const border = !inMonth
                  ? '1px solid transparent'
                  : isToday
                    ? '1.5px solid #3b82f6'
                    : hasTrades
                      ? pnl > 0
                        ? '1px solid rgba(52,211,153,0.3)'
                        : '1px solid rgba(248,113,113,0.3)'
                      : '1px solid #1e2d45';

                const pnlColor = pnl > 0 ? '#34d399' : '#f87171';

                return (
                  <button
                    key={di}
                    onClick={() => inMonth && hasTrades && onDayClick(key)}
                    className="rounded-xl transition-colors duration-150 outline-none focus:outline-none"
                    style={{
                      minHeight: '90px',
                      backgroundColor: bg,
                      border,
                      cursor: inMonth && hasTrades ? 'pointer' : 'default',
                      opacity: inMonth ? 1 : 0,
                      // layout: angka di kiri atas, sisanya di bawah
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: hasTrades ? 'flex-start' : 'center',
                      justifyContent: hasTrades ? 'flex-start' : 'center',
                      padding: hasTrades ? '10px 12px' : '0',
                    }}
                    tabIndex={inMonth ? 0 : -1}
                  >
                    {inMonth && (
                      hasTrades ? (
                        // ── Ada trade: tanggal kiri atas, P&L & dot di bawah ──
                        <>
                          <span
                            className="text-sm font-bold leading-none"
                            style={{ color: isToday ? '#60a5fa' : '#e2e8f0' }}
                          >
                            {format(day, 'd')}
                          </span>

                          <span
                            className="text-sm font-bold tabular mt-2 leading-none"
                            style={{ color: pnlColor }}
                          >
                            {fmtPnl(pnl)}
                          </span>

                          <div className="flex items-center gap-1 mt-2">
                            {/* dot win/loss */}
                            <div className="flex gap-0.5">
                              {Array.from({ length: Math.min(stats!.trades, 5) }).map((_, i) => (
                                <span
                                  key={i}
                                  className="rounded-full"
                                  style={{
                                    width: '6px',
                                    height: '6px',
                                    backgroundColor: i < stats!.wins ? '#34d399' : '#f87171',
                                  }}
                                />
                              ))}
                            </div>
                            <span
                              className="text-[10px]"
                              style={{ color: '#6b7a99' }}
                            >
                              {stats!.trades} trade
                            </span>
                          </div>
                        </>
                      ) : (
                        // ── Tidak ada trade: tanggal center ──
                        <span
                          className="text-xl font-bold tabular leading-none"
                          style={{ color: isToday ? '#60a5fa' : '#e2e8f0' }}
                        >
                          {format(day, 'd')}
                        </span>
                      )
                    )}
                  </button>
                );
              })}

              {/* ── Kolom total mingguan ── */}
              <div
                className="rounded-xl flex flex-col items-center justify-center"
                style={{
                  minHeight: '90px',
                  backgroundColor: weekBg,
                  border: `1px solid ${weekBorder}`,
                  padding: '8px 6px',
                }}
              >
                <span
                  className="text-[10px] font-medium leading-none"
                  style={{ color: '#4b5a7a' }}
                >
                  {rangeLabel}
                </span>
                <span
                  className="text-sm font-bold tabular mt-1 leading-none"
                  style={{
                    color: weekTotal > 0
                      ? '#34d399'
                      : weekTotal < 0
                        ? '#f87171'
                        : '#4b5a7a',
                  }}
                >
                  {weekHasTrades ? fmtPnl(weekTotal) : '—'}
                </span>
                <span
                  className="text-[10px] mt-1"
                  style={{ color: '#4b5a7a' }}
                >
                  {weekTrades} trade
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
