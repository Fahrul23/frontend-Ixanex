/**
 * FilterBar — baris filter + pencarian untuk JournalPage
 * Mobile: collapsed accordion, Tablet/Desktop: inline row
 */

import { useState } from 'react';
import { useBreakpoint } from '../../hooks/useBreakpoint';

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

const INPUT_STYLE: React.CSSProperties = {
  backgroundColor: '#0d1117', color: '#e2e8f0',
  border: '1px solid #1e2d45', outline: 'none',
  colorScheme: 'dark' as const,
  borderRadius: '8px', padding: '6px 8px', fontSize: '12px',
};

export function FilterBar({
  filtered, dateFrom, dateTo, search, filterMkt, marketOptions,
  onDateFrom, onDateTo, onSearch, onFilterMkt, onApply, onReset,
}: Props) {
  const bp = useBreakpoint();
  const isMobile = bp === 'mobile';
  const [expanded, setExpanded] = useState(false);

  const hasActiveFilter = !!(dateFrom || dateTo || search || filterMkt !== 'Semua Market');

  return (
    <div
      className="rounded-xl mb-4"
      style={{ backgroundColor: '#141d2e', border: '1px solid #1e2d45' }}
    >
      {/* ── Summary / toggle row (always visible) ── */}
      <div className="flex items-center gap-2 px-4 py-3">
        <span className="text-xs font-semibold" style={{ color: '#6b7a99' }}>
          Riwayat Trade ({filtered} trade)
        </span>
        {hasActiveFilter && (
          <span style={{
            fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '20px',
            backgroundColor: 'rgba(37,99,235,0.15)', color: '#60a5fa',
          }}>Filter aktif</span>
        )}

        {/* Mobile: toggle button */}
        {isMobile ? (
          <button
            onClick={() => setExpanded(e => !e)}
            className="ml-auto flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: '#1a2235', color: '#8899bb', border: '1px solid #1e2d45' }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="6" x2="20" y2="6"/>
              <line x1="4" y1="12" x2="14" y2="12"/>
              <line x1="4" y1="18" x2="10" y2="18"/>
            </svg>
            Filter
            <svg
              width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
              style={{ transition: 'transform 0.2s', transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
            >
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>
        ) : (
          /* Desktop/Tablet: search + market inline */
          <div className="ml-auto flex items-center gap-2 flex-wrap">
            <div className="relative">
              <svg className="absolute left-2.5 top-1/2 -translate-y-1/2"
                width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4b5a7a" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text" placeholder="Cari aset / market / session..."
                value={search}
                onChange={e => onSearch(e.target.value)}
                style={{ ...INPUT_STYLE, paddingLeft: '28px', width: '200px' }}
              />
            </div>
            <select
              value={filterMkt}
              onChange={e => onFilterMkt(e.target.value)}
              style={{ ...INPUT_STYLE, width: '130px', cursor: 'pointer' }}
            >
              {marketOptions.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* ── Expanded filter controls ── */}
      {(!isMobile || expanded) && (
        <div
          className="flex flex-wrap items-center gap-2 px-4 pb-3"
          style={{ borderTop: '1px solid #1e2d45', paddingTop: '10px' }}
        >
          <span className="text-xs" style={{ color: '#4b5a7a' }}>Dari</span>
          <input
            type="date" value={dateFrom}
            onChange={e => onDateFrom(e.target.value)}
            style={INPUT_STYLE}
          />
          <span className="text-xs" style={{ color: '#4b5a7a' }}>Sampai</span>
          <input
            type="date" value={dateTo}
            onChange={e => onDateTo(e.target.value)}
            style={INPUT_STYLE}
          />

          {/* On mobile, show search + market in expanded panel */}
          {isMobile && (
            <>
              <div className="relative w-full">
                <svg className="absolute left-2.5 top-1/2 -translate-y-1/2"
                  width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4b5a7a" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  type="text" placeholder="Cari aset / market / session..."
                  value={search}
                  onChange={e => onSearch(e.target.value)}
                  style={{ ...INPUT_STYLE, paddingLeft: '28px', width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <select
                value={filterMkt}
                onChange={e => onFilterMkt(e.target.value)}
                style={{ ...INPUT_STYLE, width: '100%', cursor: 'pointer', boxSizing: 'border-box' }}
              >
                {marketOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </>
          )}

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
        </div>
      )}
    </div>
  );
}
