/**
 * PeriodFilter — period pills + date range picker (kustom)
 */

import { PeriodFilter as PeriodFilterType, DateRange } from '../../hooks/useAnalytics';

const PILLS: Array<{ id: PeriodFilterType; label: string }> = [
  { id: 'all',        label: 'Semua'      },
  { id: '7d',         label: '7 hari'     },
  { id: '30d',        label: '30 hari'    },
  { id: 'this_month', label: 'Bulan ini'  },
  { id: 'last_month', label: 'Bulan lalu' },
  { id: '90d',        label: '90 hari'    },
  { id: 'this_year',  label: 'Tahun ini'  },
];

interface RangePickerProps {
  value:    DateRange;
  onChange: (r: DateRange) => void;
}

function DateRangePicker({ value, onChange }: RangePickerProps) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="date"
        value={value.from}
        onChange={e => onChange({ ...value, from: e.target.value })}
        className="rounded-lg px-3 py-1.5 text-xs font-medium"
        style={{
          backgroundColor: '#1a2235',
          color:           '#e2e8f0',
          border:          '1px solid #2a3348',
          outline:         'none',
          colorScheme:     'dark',
        }}
      />
      <span style={{ color: '#4b5a7a', fontSize: '12px' }}>–</span>
      <input
        type="date"
        value={value.to}
        onChange={e => onChange({ ...value, to: e.target.value })}
        className="rounded-lg px-3 py-1.5 text-xs font-medium"
        style={{
          backgroundColor: '#1a2235',
          color:           '#e2e8f0',
          border:          '1px solid #2a3348',
          outline:         'none',
          colorScheme:     'dark',
        }}
      />
    </div>
  );
}

interface Props {
  period:   PeriodFilterType;
  range:    DateRange;
  onPeriod: (p: PeriodFilterType) => void;
  onRange:  (r: DateRange) => void;
}

export function PeriodFilter({ period, range, onPeriod, onRange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-2">
      {PILLS.map(p => {
        const active = period === p.id;
        return (
          <button
            key={p.id}
            onClick={() => onPeriod(p.id)}
            className="px-4 py-1.5 rounded-full text-sm font-semibold transition-colors"
            style={
              active
                ? { backgroundColor: '#2563eb', color: '#fff' }
                : {
                    backgroundColor: '#141d2e',
                    color:           '#8899bb',
                    border:          '1px solid #1e2d45',
                  }
            }
          >
            {p.label}
          </button>
        );
      })}

      {/* Kustom pill */}
      <button
        onClick={() => onPeriod('custom')}
        className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors"
        style={
          period === 'custom'
            ? { backgroundColor: '#2563eb', color: '#fff' }
            : {
                backgroundColor: '#141d2e',
                color:           '#8899bb',
                border:          '1px solid #1e2d45',
              }
        }
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8"  y1="2" x2="8"  y2="6"/>
          <line x1="3"  y1="10" x2="21" y2="10"/>
        </svg>
        Kustom
      </button>

      {/* Date range inputs — hanya tampil saat custom */}
      {period === 'custom' && (
        <DateRangePicker value={range} onChange={onRange} />
      )}
    </div>
  );
}

export function periodSourceLabel(period: PeriodFilterType, range: DateRange): string {
  if (period === 'all')        return 'Semua data';
  if (period === '7d')         return '7 hari terakhir';
  if (period === '30d')        return '30 hari terakhir';
  if (period === 'this_month') return 'Bulan ini';
  if (period === 'last_month') return 'Bulan lalu';
  if (period === '90d')        return '90 hari terakhir';
  if (period === 'this_year')  return 'Tahun ini';
  if (period === 'custom')     return `${range.from} – ${range.to}`;
  return '';
}
