/**
 * JournalPage — Jurnal Trading
 * Thin orchestrator: state + data fetching + layout.
 */

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalytics } from '../../hooks/useAnalytics';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { PageHeader } from '../../components/atoms/PageHeader';
import { StatCard }   from '../../components/atoms/Card';
import { Button }     from '../../components/atoms/Button';
import { COLORS, colorOfValue } from '../../helpers/colors';
import { fmtMoneyPlain } from '../../helpers/format';
import { normalizeSymbol, marketOf, exportTradesToCSV } from '../../helpers/trade';
import { FilterBar }  from './FilterBar';
import { TradeTable } from './TradeTable';
import { SkeletonJournalTable, SkeletonStatCard } from '../../components/atoms/Skeleton';

function fmtMoney(val: number): string {
  const abs = Math.abs(val).toFixed(2).replace('.', ',');
  if (val === 0) return '$0,00';
  return val < 0 ? `-$${abs}` : `+$${abs}`;
}

export function JournalPage({ onNavigate: _onNavigate }: { onNavigate?: (page: string) => void }) {
  const navigate = useNavigate();
  const bp = useBreakpoint();
  const isMobile = bp === 'mobile';
  const { loading, trades: allTrades } = useAnalytics('all');

  /* ── Filter state ── */
  const [dateFrom,  setDateFrom]  = useState('');
  const [dateTo,    setDateTo]    = useState('');
  const [search,    setSearch]    = useState('');
  const [filterMkt, setFilterMkt] = useState('Semua Market');

  /* ── Pagination state ── */
  const [page,     setPage]     = useState(1);
  const [pageSize, setPageSize] = useState(5);

  /* ── Dropdown options ── */
  const marketOptions = useMemo(() => {
    const s = new Set(allTrades.map(t => marketOf(t.symbol)));
    return ['Semua Market', ...Array.from(s).sort()];
  }, [allTrades]);

  /* ── All filtered (before pagination) ── */
  const filtered = useMemo(() => {
    let list = [...allTrades].sort(
      (a, b) => new Date(b.close_time).getTime() - new Date(a.close_time).getTime()
    );
    if (dateFrom) {
      const from = new Date(dateFrom + 'T00:00:00').getTime();
      list = list.filter(t => new Date(t.close_time).getTime() >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo + 'T23:59:59').getTime();
      list = list.filter(t => new Date(t.close_time).getTime() <= to);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(t =>
        normalizeSymbol(t.symbol).toLowerCase().includes(q) ||
        (t.setup    ?? '').toLowerCase().includes(q)  ||
        (t.session  ?? '').toLowerCase().includes(q)
      );
    }
    if (filterMkt !== 'Semua Market') {
      list = list.filter(t => marketOf(t.symbol) === filterMkt);
    }
    return list;
  }, [allTrades, dateFrom, dateTo, search, filterMkt]);

  /* ── Reset page when filter changes ── */
  const resetPage = () => setPage(1);

  /* ── Current page slice ── */
  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  /* ── Stat calculations ── */
  const totalPnl = useMemo(() => allTrades.reduce((s, t) => s + t.profit, 0), [allTrades]);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayPnl = useMemo(
    () => allTrades.filter(t => t.close_time.startsWith(todayStr)).reduce((s, t) => s + t.profit, 0),
    [allTrades, todayStr]
  );
  const avgRisk = useMemo(() => {
    const r = allTrades.filter(t => t.risk_pct !== null).map(t => t.risk_pct as number);
    return r.length > 0 ? r.reduce((s, v) => s + v, 0) / r.length : 0;
  }, [allTrades]);

  /* ── Reset ── */
  function handleReset() {
    setDateFrom(''); setDateTo(''); setSearch(''); setFilterMkt('Semua Market');
    setPage(1);
  }

  /* ── Loading skeleton ── */
  if (loading) {
    return (
      <div className="flex flex-col h-full overflow-hidden" style={{ backgroundColor: COLORS.bg }}>
        <div className="flex-1 overflow-y-auto px-6 pt-5 pb-8">
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            {Array.from({ length: 4 }).map((_, i) => <SkeletonStatCard key={i} />)}
          </div>
          <SkeletonJournalTable />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ backgroundColor: COLORS.bg }}>
      <div className="flex-1 overflow-y-auto px-6 pt-5 pb-8">

        <PageHeader
          title="Jurnal Trading"
          subtitle="Satu riwayat untuk Forex dan Future."
          actions={
            <>
              <Button variant="primary">
                <span className="text-base leading-none">+</span> Tambah Trade
              </Button>
              <Button>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                Risiko
              </Button>
              <Button onClick={() => exportTradesToCSV(filtered)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Export CSV
              </Button>
              <Button onClick={() => navigate('/analytics')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
                Analitik
              </Button>
            </>
          }
        />

        {/* ── Stat cards — 2×2 on mobile, row on tablet/desktop ── */}
        <div className={isMobile ? 'grid grid-cols-2 gap-3 mb-5' : 'flex gap-3 mb-5'}>
          <StatCard label="Saldo Jurnal"   value={fmtMoneyPlain(totalPnl)} />
          <StatCard label="Risiko / Trade" value={`$${(avgRisk * 100).toFixed(2).replace('.', ',')}`} />
          <StatCard label="P/L Hari Ini"   value={fmtMoney(todayPnl)} valueColor={colorOfValue(todayPnl)} />
          <StatCard label="Status Guard"   value="OPEN" valueColor="#34d399" />
        </div>

        <FilterBar
          filtered={filtered.length}
          dateFrom={dateFrom}
          dateTo={dateTo}
          search={search}
          filterMkt={filterMkt}
          marketOptions={marketOptions}
          onDateFrom={v => { setDateFrom(v); resetPage(); }}
          onDateTo={v => { setDateTo(v); resetPage(); }}
          onSearch={v => { setSearch(v); resetPage(); }}
          onFilterMkt={v => { setFilterMkt(v); resetPage(); }}
          onApply={resetPage}
          onReset={handleReset}
        />

        <TradeTable
          pageRows={pageRows}
          filtered={filtered}
          page={page}
          pageSize={pageSize}
          onPage={setPage}
          onPageSize={setPageSize}
        />

      </div>
    </div>
  );
}
