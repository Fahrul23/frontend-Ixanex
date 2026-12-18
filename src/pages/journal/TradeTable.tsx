/**
 * TradeTable — tabel trade + pagination untuk JournalPage
 * Mobile: card list; Tablet/Desktop: table
 */

import React from 'react';
import { TradeRecord } from '../../hooks/useTrades';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { Pagination } from '../../components/atoms/Pagination';
import { normalizeSymbol, marketOf } from '../../helpers/trade';
import { fmtDateTime } from '../../helpers/format';

function fmtMoney(val: number): string {
  const abs = Math.abs(val).toFixed(2).replace('.', ',');
  if (val === 0) return '$0,00';
  return val < 0 ? `-$${abs}` : `+$${abs}`;
}
function colorOf(val: number): string {
  if (val > 0) return '#34d399';
  if (val < 0) return '#f87171';
  return '#e2e8f0';
}

function PosBadge({ type }: { type: 'BUY' | 'SELL' }) {
  const isBuy = type === 'BUY';
  return (
    <span
      className="inline-flex items-center justify-center rounded px-2 py-0.5 text-xs font-bold"
      style={{
        backgroundColor: isBuy ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)',
        color: isBuy ? '#34d399' : '#f87171',
        minWidth: '36px',
      }}
    >
      {isBuy ? 'Buy' : 'Sell'}
    </span>
  );
}

function MktBadge({ market }: { market: string }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: 'rgba(99,116,255,0.15)', color: '#818cf8', minWidth: '44px' }}
    >
      {market}
    </span>
  );
}

/* ── Mobile card for a single trade ── */
function TradeCard({ t }: { t: TradeRecord }) {
  const sym    = normalizeSymbol(t.symbol);
  const market = marketOf(t.symbol);
  const netPnl = t.profit;
  const roi    = t.r_multiple;

  return (
    <div style={{
      borderRadius: '12px',
      border: '1px solid #1e2d45',
      backgroundColor: '#0d1117',
      padding: '12px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    }}>
      {/* Row 1: symbol + badge + P/L */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontWeight: 700, fontSize: '14px', color: '#e2e8f0' }}>{sym}</span>
        <MktBadge market={market} />
        <PosBadge type={t.type} />
        <span style={{ marginLeft: 'auto', fontWeight: 700, fontSize: '14px', color: colorOf(netPnl), fontVariantNumeric: 'tabular-nums' }}>
          {fmtMoney(netPnl)}
        </span>
      </div>

      {/* Row 2: entry / exit / lot */}
      <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#8899bb' }}>
        <span>Entry <span style={{ fontVariantNumeric: 'tabular-nums' }}>{t.open_price.toFixed(2)}</span></span>
        <span>Exit <span style={{ fontVariantNumeric: 'tabular-nums' }}>{t.close_price.toFixed(2)}</span></span>
        <span>{t.lot.toFixed(2)} lot</span>
        {roi !== null && (
          <span style={{ marginLeft: 'auto', fontWeight: 700, color: colorOf(roi), fontVariantNumeric: 'tabular-nums' }}>
            {roi >= 0 ? '+' : ''}{roi.toFixed(2)}R
          </span>
        )}
      </div>

      {/* Row 3: close time */}
      <div style={{ fontSize: '11px', color: '#4b5a7a' }}>{fmtDateTime(t.close_time)}</div>
    </div>
  );
}

interface Props {
  pageRows:  TradeRecord[];
  filtered:  TradeRecord[];
  page:      number;
  pageSize:  number;
  onPage:    (p: number) => void;
  onPageSize:(s: number) => void;
}

export function TradeTable({ pageRows, filtered, page, pageSize, onPage, onPageSize }: Props) {
  const bp = useBreakpoint();
  const isMobile = bp === 'mobile';

  /* ── Mobile: card list ── */
  if (isMobile) {
    return (
      <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {pageRows.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#4b5a7a', fontSize: '13px' }}>
              Tidak ada trade yang sesuai filter.
            </div>
          ) : pageRows.map(t => (
            <TradeCard key={t.id} t={t} />
          ))}
        </div>
        <Pagination
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPage={onPage}
          onPageSize={onPageSize}
        />
      </>
    );
  }

  /* ── Tablet / Desktop: table ── */
  return (
    <>
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #1e2d45' }}>
        <table className="w-full text-xs" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#0d1117', borderBottom: '1px solid #1e2d45' }}>
              {['WAKTU','MARKET','ASET','POSISI','ENTRY','SL','TP','EXIT','LOT/QTY','P/L','NET P/L','HASIL / ROI'].map(h => (
                <th key={h} className="px-3 py-3 text-left font-semibold"
                  style={{ color: '#6b7a99', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-3 py-10 text-center" style={{ color: '#4b5a7a' }}>
                  Tidak ada trade yang sesuai filter.
                </td>
              </tr>
            ) : pageRows.map((t, i) => {
              const sym    = normalizeSymbol(t.symbol);
              const market = marketOf(t.symbol);
              const gross  = t.profit - t.commission - t.swap;
              const netPnl = t.profit;
              const roi    = t.r_multiple;
              const bgBase = i % 2 === 0 ? '#0d1117' : '#101620';

              return (
                <tr
                  key={t.id}
                  style={{ backgroundColor: bgBase, borderBottom: '1px solid #1a2235' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#141d2e')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = bgBase)}
                >
                  <td className="px-3 py-3 whitespace-nowrap" style={{ color: '#8899bb' }}>
                    {fmtDateTime(t.close_time)}
                  </td>
                  <td className="px-3 py-3"><MktBadge market={market} /></td>
                  <td className="px-3 py-3 font-bold" style={{ color: '#e2e8f0' }}>{sym}</td>
                  <td className="px-3 py-3"><PosBadge type={t.type} /></td>
                  <td className="px-3 py-3 tabular" style={{ color: '#8899bb' }}>
                    {t.open_price.toFixed(2)}
                  </td>
                  <td className="px-3 py-3 tabular" style={{ color: '#4b5a7a' }}>—</td>
                  <td className="px-3 py-3 tabular" style={{ color: '#4b5a7a' }}>—</td>
                  <td className="px-3 py-3 tabular" style={{ color: '#8899bb' }}>
                    {t.close_price.toFixed(2)}
                  </td>
                  <td className="px-3 py-3 tabular" style={{ color: '#8899bb' }}>
                    {t.lot.toFixed(2)}
                  </td>
                  <td className="px-3 py-3 font-semibold tabular" style={{ color: colorOf(gross) }}>
                    {fmtMoney(gross)}
                  </td>
                  <td className="px-3 py-3 font-bold tabular" style={{ color: colorOf(netPnl) }}>
                    {fmtMoney(netPnl)}
                  </td>
                  <td className="px-3 py-3 font-bold tabular"
                    style={{ color: roi !== null ? colorOf(roi) : '#4b5a7a' }}>
                    {roi !== null ? `${roi >= 0 ? '+' : ''}${roi.toFixed(2)}R` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        total={filtered.length}
        page={page}
        pageSize={pageSize}
        onPage={onPage}
        onPageSize={onPageSize}
      />
    </>
  );
}
