/**
 * DashboardPage — Dashboard > Kalender Trading
 */

import { useState } from 'react';
import { format, addMonths, subMonths } from 'date-fns';
import { id } from 'date-fns/locale';
import { useTrades } from '../../hooks/useTrades';
import { SummaryBar }     from '../../components/dashboard/SummaryBar';
import { CalendarGrid }   from '../../components/dashboard/CalendarGrid';
import { StatsPanel }     from '../../components/dashboard/StatsPanel';
import { DayDetailModal } from '../../components/dashboard/DayDetailModal';

export function DashboardPage() {
  const [current, setCurrent] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year  = current.getFullYear();
  const month = current.getMonth() + 1;

  const { loading, monthly, trades } = useTrades(year, month);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const selectedTrades = selectedDate
    ? trades.filter(t => t.close_time.startsWith(selectedDate))
    : [];

  const monthLabel = format(current, 'MMMM yyyy', { locale: id });

  function prevMonth() { setCurrent(prev => subMonths(prev, 1)); }
  function nextMonth() { setCurrent(prev => addMonths(prev, 1)); }

  return (
    <div className="flex h-full overflow-hidden" style={{ backgroundColor: '#0d1117' }}>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <div className="flex-1 overflow-y-auto px-6 pt-5 pb-6">

          {/* ── Header: judul + tombol + navigasi bulan ── */}
          <div className="flex items-center justify-between mb-5">
            {/* Kiri: ikon + judul */}
            <div className="flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                className="text-blue-400" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8"  y1="2" x2="8"  y2="6"/>
                <line x1="3"  y1="10" x2="21" y2="10"/>
              </svg>
              <h2 className="text-lg font-bold text-slate-100">Kalender Trading</h2>
            </div>

            {/* Kanan: tombol aksi + navigasi bulan */}
            <div className="flex items-center gap-2">
              {/* Tambah Trade */}
              <button
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                style={{ backgroundColor: '#2563eb', color: '#fff' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1d4ed8')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#2563eb')}
                title="Tambah trade manual"
              >
                <span className="text-base leading-none">+</span>
                Tambah Trade
              </button>

              {/* Jurnal */}
              <button
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                style={{
                  backgroundColor: '#1a2235',
                  color: '#94a3b8',
                  border: '1px solid #2a3348',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = '#e2e8f0')}
                onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
                title="Lihat jurnal"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                </svg>
                Jurnal
              </button>

              {/* Navigasi bulan */}
              <div className="flex items-center gap-1 ml-1">
                <button
                  onClick={prevMonth}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
                  style={{ border: '1px solid #2a3348', backgroundColor: '#1a2235' }}
                  aria-label="Bulan sebelumnya"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5">
                    <polyline points="15 18 9 12 15 6"/>
                  </svg>
                </button>

                <span
                  className="text-sm font-semibold text-slate-200 px-3 py-1.5 rounded-lg capitalize"
                  style={{ border: '1px solid #2a3348', backgroundColor: '#1a2235', minWidth: '140px', textAlign: 'center' }}
                >
                  {monthLabel}
                </span>

                <button
                  onClick={nextMonth}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
                  style={{ border: '1px solid #2a3348', backgroundColor: '#1a2235' }}
                  aria-label="Bulan berikutnya"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* ── Summary bar ── */}
          <SummaryBar stats={monthly} />

          {/* ── Kalender ── */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex flex-col items-center gap-3">
                <div
                  className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: '#3b82f6 transparent transparent transparent' }}
                />
                <span className="text-sm" style={{ color: '#6b7a99' }}>Memuat data…</span>
              </div>
            </div>
          ) : (
            <CalendarGrid
              year={year}
              month={month}
              dailyStats={monthly?.dailyStats ?? []}
              onDayClick={setSelectedDate}
            />
          )}
        </div>
      </div>

      {/* ── Panel kanan ── */}
      <aside
        className="shrink-0 overflow-y-auto px-5 py-5"
        style={{
          width: '390px',
          borderLeft: '1px solid #1e2d45',
          backgroundColor: '#0d1117',
        }}
      >
        <StatsPanel stats={monthly} />
      </aside>

      {/* ── Modal detail hari ── */}
      {selectedDate && (
        <DayDetailModal
          date={selectedDate}
          trades={selectedTrades}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </div>
  );
}
