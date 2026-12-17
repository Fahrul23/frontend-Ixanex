/**
 * FilterBar — baris filter + pencarian untuk JournalPage
 */

interface Props {
  filtered:    number;
  dateFrom:    string;
  dateTo:      string;
  search:      string;
  filterMkt:   string;
  marketOptions: string[];
  onDateFrom:  (v: string) => void;
  onDateTo:    (v: string) => void;
  onSearch:    (v: string) => void;
  onFilterMkt: (v: string) => void;
  onApply:     () => void;
  onReset:     () => void;
}

export function FilterBar({
  filtered, dateFrom, dateTo, search, filterMkt, marketOptions,
  onDateFrom, onDateTo, onSearch, onFilterMkt, onApply, onReset,
}: Props) {
  return (
    <div
      className="flex flex-wrap items-center gap-2 px-4 py-3 rounded-xl mb-4"
      style={{ backgroundColor: '#141d2e', border: '1px solid #1e2d45' }}
    >
      <span className="text-xs font-semibold mr-1" style={{ color: '#6b7a99' }}>
        Riwayat Trade ({filtered} trade)
      </span>

      <span className="text-xs" style={{ color: '#4b5a7a' }}>Dari</span>
      <input
        type="date" value={dateFrom}
        onChange={e => onDateFrom(e.target.value)}
        className="rounded-lg px-2 py-1.5 text-xs"
        style={{ backgroundColor: '#0d1117', color: '#e2e8f0', border: '1px solid #1e2d45', outline: 'none', colorScheme: 'dark' }}
      />
      <span className="text-xs" style={{ color: '#4b5a7a' }}>Sampai</span>
      <input
        type="date" value={dateTo}
        onChange={e => onDateTo(e.target.value)}
        className="rounded-lg px-2 py-1.5 text-xs"
        style={{ backgroundColor: '#0d1117', color: '#e2e8f0', border: '1px solid #1e2d45', outline: 'none', colorScheme: 'dark' }}
      />

      <button
        onClick={onApply}
        className="px-3 py-1.5 rounded-lg text-xs font-semibold"
        style={{ backgroundColor: '#2563eb', color: '#fff' }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1d4ed8')}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#2563eb')}
      >
        Terapkan
      </button>
      <button
        onClick={onReset}
        className="px-3 py-1.5 rounded-lg text-xs font-semibold"
        style={{ backgroundColor: '#1a2235', color: '#8899bb', border: '1px solid #1e2d45' }}
      >
        Reset
      </button>

      {/* Search */}
      <div className="relative ml-auto">
        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2"
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4b5a7a" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text" placeholder="Cari aset / market / session..."
          value={search}
          onChange={e => onSearch(e.target.value)}
          className="pl-7 pr-3 py-1.5 rounded-lg text-xs"
          style={{ backgroundColor: '#0d1117', color: '#e2e8f0', border: '1px solid #1e2d45', outline: 'none', width: '200px' }}
        />
      </div>

      <select
        value={filterMkt}
        onChange={e => onFilterMkt(e.target.value)}
        style={{
          backgroundColor: '#141d2e', color: '#e2e8f0',
          border: '1px solid #1e2d45', borderRadius: '8px',
          padding: '6px 10px', fontSize: '12px',
          outline: 'none', width: '130px', cursor: 'pointer',
        }}
      >
        {marketOptions.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
