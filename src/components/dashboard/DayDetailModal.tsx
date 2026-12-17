/**
 * DayDetailModal — modal ringkasan trading harian
 * Desain sesuai PTrack: Net P&L, Ringkasan Akun, Statistik Perdagangan
 */

import { TradeRecord } from '../../hooks/useTrades';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';

interface Props {
  date:    string;         // 'YYYY-MM-DD'
  trades:  TradeRecord[];
  onClose: () => void;
}

/* ── Helpers ── */
function fmtMoney(val: number): string {
  const abs = Math.abs(val).toFixed(2).replace('.', ',');
  if (val === 0) return '$0,00';
  return val < 0 ? `-$${abs}` : `+$${abs}`;
}

function fmtMoneyPlain(val: number): string {
  return `$${val.toFixed(2).replace('.', ',')}`;
}

function fmtPct(val: number): string {
  return `${(val * 100).toFixed(1)}%`;
}

export function DayDetailModal({ date, trades, onClose }: Props) {
  /* ── Kalkulasi statistik ── */
  const dt         = new Date(date + 'T00:00:00');
  const dateLabel  = format(dt, 'EEE, MMM dd, yyyy', { locale: enUS });

  const netPnl     = trades.reduce((s, t) => s + t.profit, 0);
  const buys       = trades.filter(t => t.type === 'BUY');
  const sells      = trades.filter(t => t.type === 'SELL');
  const wins       = trades.filter(t => t.profit > 0);
  const losses     = trades.filter(t => t.profit < 0);

  const bestTrade  = trades.length > 0
    ? Math.max(...trades.map(t => t.profit)) : 0;
  const worstTrade = trades.length > 0
    ? Math.min(...trades.map(t => t.profit)) : 0;

  const grossWin   = wins.reduce((s, t) => s + t.profit, 0);
  const grossLoss  = Math.abs(losses.reduce((s, t) => s + t.profit, 0));
  const pf         = grossLoss > 0 ? grossWin / grossLoss : Infinity;
  const winRate    = trades.length > 0 ? wins.length / trades.length : 0;
  const avgWin     = wins.length   > 0 ? grossWin  / wins.length   : null;
  const avgLoss    = losses.length > 0 ? -grossLoss / losses.length : null;
  const expectancy = avgWin !== null
    ? winRate * (avgWin) + (1 - winRate) * (avgLoss ?? 0)
    : null;
  const totalCommission = trades.reduce((s, t) => s + t.commission, 0);
  const totalSwap       = trades.reduce((s, t) => s + t.swap, 0);
  const netCost         = totalCommission + totalSwap;

  // Saldo Awal estimasi (saldo akhir - net P&L)
  const balanceEnd   = 198 + netPnl; // pakai dummy base 198 untuk demo
  const balanceStart = balanceEnd - netPnl;

  const pnlColor = netPnl > 0 ? '#34d399' : netPnl < 0 ? '#f87171' : '#e2e8f0';

  /* ── Baris statistik ── */
  const statRows: Array<{ label: string; value: string; color?: string }> = [
    {
      label: 'Perdagangan Terbaik',
      value: fmtMoney(bestTrade),
      color: bestTrade > 0 ? '#34d399' : bestTrade < 0 ? '#f87171' : '#e2e8f0',
    },
    {
      label: 'Perdagangan Terburuk',
      value: fmtMoney(worstTrade),
      color: worstTrade > 0 ? '#34d399' : worstTrade < 0 ? '#f87171' : '#e2e8f0',
    },
    {
      label: 'Durasi Pegang Rata-rata',
      value: '—',
      color: '#e2e8f0',
    },
    {
      label: 'Drawdown Maksimum',
      value: fmtMoneyPlain(0),
      color: '#e2e8f0',
    },
    {
      label: 'Biaya Bersih',
      value: netCost !== 0 ? fmtMoney(netCost) : '$0,00',
      color: netCost < 0 ? '#f87171' : '#e2e8f0',
    },
    {
      label: 'Faktor Keuntungan',
      value: !isFinite(pf) ? '∞' : pf.toFixed(2),
      color: '#34d399',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="relative w-full"
        style={{
          maxWidth: '480px',
          margin: '0 16px',
          borderRadius: '16px',
          backgroundColor: '#141d2e',
          border: '1px solid #1e2d45',
          boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
        }}
        onClick={e => e.stopPropagation()}
      >

        {/* ── Header ── */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-start justify-between">
            <h2 className="text-xl font-bold" style={{ color: '#e2e8f0' }}>
              {dateLabel}
            </h2>
            <button
              onClick={onClose}
              className="flex items-center justify-center rounded-lg transition-colors"
              style={{
                width: '32px', height: '32px',
                backgroundColor: '#1e2d45',
                color: '#8899bb',
                border: '1px solid #2a3a55',
                flexShrink: 0,
              }}
              aria-label="Tutup"
            >
              ✕
            </button>
          </div>

          {/* NET P&L dengan border kiri */}
          <div className="mt-4 flex items-start justify-between">
            <div
              className="pl-3"
              style={{ borderLeft: '3px solid #34d399' }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-widest mb-1"
                style={{ color: '#6b7a99' }}>
                NET P&L
              </p>
              <p className="text-3xl font-bold tabular leading-none"
                style={{ color: pnlColor }}>
                {fmtMoney(netPnl)}
              </p>
            </div>
            {/* Tombol minimize/collapse (dekoratif) */}
            <span style={{ color: '#4b5a7a', fontSize: '20px', lineHeight: 1 }}>—</span>
          </div>
        </div>

        {/* ── Ringkasan Akun ── */}
        <div className="mx-6 mb-4">
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: '1px solid #1e2d45', backgroundColor: '#0d1117' }}
          >
            {/* Title */}
            <div
              className="flex items-center gap-2 px-4 py-3"
              style={{ borderBottom: '1px solid #1e2d45' }}
            >
              {/* Ikon kartu */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="#8899bb" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                <line x1="1" y1="10" x2="23" y2="10"/>
              </svg>
              <span className="text-sm font-semibold" style={{ color: '#e2e8f0' }}>
                Ringkasan Akun
              </span>
            </div>

            {/* 4 kolom */}
            <div className="grid grid-cols-4">
              {[
                { label: 'Saldo Awal',  value: fmtMoneyPlain(balanceStart) },
                { label: 'Saldo Akhir', value: fmtMoneyPlain(balanceEnd) },
                { label: 'Deposit',     value: fmtMoneyPlain(0) },
                { label: 'Penarikan',   value: fmtMoneyPlain(0) },
              ].map((item, i) => (
                <div
                  key={i}
                  className="px-3 py-3 text-center"
                  style={{
                    borderRight: i < 3 ? '1px solid #1e2d45' : 'none',
                  }}
                >
                  <p className="text-[10px] mb-1" style={{ color: '#6b7a99' }}>
                    {item.label}
                  </p>
                  <p className="text-sm font-semibold tabular" style={{ color: '#e2e8f0' }}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Statistik Perdagangan ── */}
        <div className="mx-6 mb-4">
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: '1px solid #1e2d45', backgroundColor: '#0d1117' }}
          >
            {/* Title */}
            <div
              className="flex items-center gap-2 px-4 py-3"
              style={{ borderBottom: '1px solid #1e2d45' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="#8899bb" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              <span className="text-sm font-semibold" style={{ color: '#e2e8f0' }}>
                Statistik Perdagangan
              </span>
            </div>

            {/* 3 Pill: Pembelian / Penjualan / Perdagangan */}
            <div
              className="grid grid-cols-3"
              style={{ borderBottom: '1px solid #1e2d45' }}
            >
              {[
                { count: buys.length,    label: 'Pembelian' },
                { count: sells.length,   label: 'Penjualan' },
                { count: trades.length,  label: 'Perdagangan' },
              ].map((pill, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center py-3"
                  style={{
                    borderRight: i < 2 ? '1px solid #1e2d45' : 'none',
                  }}
                >
                  <span className="text-xl font-bold" style={{ color: '#e2e8f0' }}>
                    {pill.count}
                  </span>
                  <span className="text-[11px] mt-0.5" style={{ color: '#6b7a99' }}>
                    {pill.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Baris statistik */}
            <div className="px-4 py-1">
              {statRows.map((row, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2.5"
                  style={{
                    borderBottom: i < statRows.length - 1 ? '1px solid #1a2a3a' : 'none',
                  }}
                >
                  <span className="text-xs" style={{ color: '#8899bb' }}>
                    {row.label}
                  </span>
                  <span
                    className="text-xs font-semibold tabular"
                    style={{ color: row.color ?? '#e2e8f0' }}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tombol Lihat Di Jurnal ── */}
        <div className="px-6 pb-6">
          <button
            className="w-full py-3.5 rounded-xl text-sm font-bold transition-colors"
            style={{ backgroundColor: '#2563eb', color: '#fff' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1d4ed8')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#2563eb')}
          >
            Lihat Di Jurnal
          </button>
        </div>
      </div>
    </div>
  );
}
