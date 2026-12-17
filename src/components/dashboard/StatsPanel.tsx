/**
 * StatsPanel — panel kanan dashboard kalender
 * Sesuai desain PTrack
 */

import { MonthlyStats } from '../../hooks/useTrades';

interface Props {
  stats: MonthlyStats | null;
}

/* ── Helpers format ── */
function fmtMoney(val: number | null | undefined, zeroDash = false): string {
  if (val === null || val === undefined) return '—';
  if (zeroDash && val === 0) return '$0,00';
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

function fmtR(val: number | null | undefined): string {
  if (val === null || val === undefined) return '—';
  const abs = Math.abs(val).toFixed(2);
  return val < 0 ? `-${abs}R` : `+${abs}R`;
}

function fmtNum(val: number | null | undefined): string {
  if (val === null || val === undefined) return '—';
  if (!isFinite(val)) return '∞';
  return val.toFixed(2);
}

/* ── Komponen internal ── */

/** Card metrik kecil (Win Rate, Profit Factor, dll) */
function MetricCard({
  label, value, sub, valueColor,
}: {
  label:       string;
  value:       string;
  sub?:        string;
  valueColor?: string;
}) {
  return (
    <div
      className="rounded-xl px-4 py-3"
      style={{ backgroundColor: '#141d2e', border: '1px solid #1e2d45' }}
    >
      <p className="text-[11px] mb-1.5" style={{ color: '#6b7a99' }}>{label}</p>
      <p
        className="text-lg font-bold tabular leading-none"
        style={{ color: valueColor ?? '#e2e8f0' }}
      >
        {value}
      </p>
      {sub && (
        <p className="text-[10px] mt-1.5 leading-tight" style={{ color: '#4b5a7a' }}>{sub}</p>
      )}
    </div>
  );
}

/** Baris flat untuk Risiko / Akun / Transaksi */
function FlatRow({
  label, value, valueSub, labelColor, valueColor,
}: {
  label:       string;
  value:       string;
  valueSub?:   string;
  labelColor?: string;
  valueColor?: string;
}) {
  return (
    <div
      className="flex items-center justify-between py-2.5"
      style={{ borderBottom: '1px solid #1a2235' }}
    >
      <span className="text-xs" style={{ color: labelColor ?? '#8899bb' }}>{label}</span>
      <span className="flex items-center gap-1 text-xs font-medium tabular text-right"
        style={{ color: valueColor ?? '#e2e8f0' }}>
        {value}
        {valueSub && (
          <span className="text-[10px]" style={{ color: '#4b5a7a' }}>{valueSub}</span>
        )}
      </span>
    </div>
  );
}

/** Section title (Risiko / Akun / Transaksi) */
function SectionTitle({ title }: { title: string }) {
  return (
    <p
      className="text-sm font-semibold mt-5 mb-1"
      style={{ color: '#e2e8f0' }}
    >
      {title}
    </p>
  );
}

export function StatsPanel({ stats }: Props) {
  const pnl  = stats?.netPnl     ?? 0;
  const twr  = stats?.returnTwr  ?? null;

  const pnlColor = pnl > 0 ? '#34d399' : pnl < 0 ? '#f87171' : '#e2e8f0';
  const twrColor = twr !== null
    ? (twr > 0 ? '#34d399' : twr < 0 ? '#f87171' : '#e2e8f0')
    : '#4b5a7a';

  const winRate    = stats?.winRate    ?? null;
  const avgR       = stats?.avgR       ?? null;
  const avgWin     = stats?.avgWin     ?? null;
  const avgLoss    = stats?.avgLoss    ?? null;
  const pf         = stats?.profitFactor ?? null;
  const expectancy = stats?.expectancy ?? null;
  const payoff     = stats?.payoffRatio ?? null;
  const breakeven  = stats?.breakeven  ?? 0;
  const tradeCount = stats?.trades     ?? 0;

  const barWidth = winRate !== null ? Math.min(winRate * 100, 100) : 0;

  // Kontrol Risiko dummy values (akan dari data nyata nanti)
  const saldoJurnal  = stats?.balance ?? 0;
  const riskPerTrade = saldoJurnal > 0 && tradeCount > 0
    ? parseFloat((saldoJurnal * 0.02).toFixed(2))
    : 0;
  const plHariIni    = pnl;
  const tradeHariIni = tradeCount;

  return (
    <div className="flex flex-col h-full text-sm">

      {/* ══════════════════════════════════
          Net P&L + Return (TWR) — flat, no card
      ══════════════════════════════════ */}
      <div className="flex items-start justify-between pb-4" style={{ borderBottom: '1px solid #1e2d45' }}>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest mb-1.5"
            style={{ color: '#6b7a99' }}>
            Net P&L
          </p>
          <p className="text-4xl font-bold tabular leading-none" style={{ color: pnlColor }}>
            {fmtMoney(pnl)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold uppercase tracking-widest mb-1.5"
            style={{ color: '#6b7a99' }}>
            Return (TWR)
          </p>
          <p className="text-sm font-bold tabular" style={{ color: twrColor }}>
            {twr !== null ? fmtPct(twr) : '—'}
          </p>
        </div>
      </div>

      {/* ══════════════════════════════════
          Grid 3 kolom — baris 1
      ══════════════════════════════════ */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        <MetricCard
          label="Win Rate"
          value={winRate !== null ? `${(winRate * 100).toFixed(1)}%` : '—'}
          sub={`${breakeven} impas`}
          valueColor={
            winRate !== null
              ? winRate >= 0.5 ? '#e2e8f0' : '#f87171'
              : '#e2e8f0'
          }
        />
        <MetricCard
          label="Faktor profit"
          value={fmtNum(pf)}
        />
        <MetricCard
          label="Ekspektasi"
          value={expectancy !== null ? fmtMoney(expectancy) : '—'}
          valueColor={
            expectancy !== null
              ? expectancy > 0 ? '#34d399' : expectancy < 0 ? '#f87171' : '#e2e8f0'
              : '#e2e8f0'
          }
        />
      </div>

      {/* Grid baris 2 */}
      <div className="grid grid-cols-3 gap-2 mt-2">
        <MetricCard
          label="Average R"
          value={fmtR(avgR)}
          sub={tradeCount > 0 ? `${tradeCount} trade dengan data risiko` : undefined}
          valueColor={
            avgR !== null
              ? avgR > 0 ? '#34d399' : avgR < 0 ? '#f87171' : '#e2e8f0'
              : '#e2e8f0'
          }
        />
        <MetricCard
          label="Payoff Ratio"
          value={fmtNum(payoff)}
        />
        <MetricCard
          label="Jumlah trade"
          value={String(tradeCount)}
        />
      </div>

      {/* ══════════════════════════════════
          Progress bar Win Rate
      ══════════════════════════════════ */}
      <div className="mt-3">
        <div
          className="rounded-full overflow-hidden"
          style={{ height: '3px', backgroundColor: '#1e2d45' }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${barWidth}%`,
              backgroundColor: '#3b82f6',
              transition: 'width 0.5s ease',
            }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-[10px]" style={{ color: '#4b5a7a' }}>
            {avgWin !== null && avgLoss !== null
              ? 'Rata-rata menang/kalah belum cukup untuk menghitung impas'
              : 'Data belum tersedia'}
          </span>
          <span className="text-[10px] font-semibold whitespace-nowrap ml-2" style={{ color: '#3b82f6' }}>
            Win rate {winRate !== null ? `${(winRate * 100).toFixed(1)}%` : '—'}
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════
          Risiko — flat list
      ══════════════════════════════════ */}
      <SectionTitle title="Risiko" />
      <FlatRow
        label="Drawdown maksimum (P/L trade)"
        value={stats?.maxDrawdown !== null && stats?.maxDrawdown !== undefined
          ? fmtMoneyPlain(Math.abs(stats.maxDrawdown)) : '$0,00'}
        valueSub="—"
      />
      <FlatRow label="Drawdown berjalan (P/L trade)"        value="$0,00" valueSub="—" />
      <FlatRow label="Drawdown ekuitas saat ini (P/L + floating)" value="$0,00" valueSub="—" />
      <div className="flex items-center justify-between py-2.5" style={{ borderBottom: '1px solid #1a2235' }}>
        <span className="text-xs" style={{ color: '#8899bb' }}>Rasio Sharpe</span>
        <span className="text-xs font-medium" style={{ color: '#e2e8f0' }}>—</span>
      </div>
      <div className="flex items-center justify-between py-2.5" style={{ borderBottom: '1px solid #1a2235' }}>
        <span className="text-xs" style={{ color: '#8899bb' }}>Rasio Sortino</span>
        <span className="text-xs font-medium" style={{ color: '#e2e8f0' }}>—</span>
      </div>

      {/* ══════════════════════════════════
          Akun — flat list
      ══════════════════════════════════ */}
      <SectionTitle title="Akun" />
      <FlatRow label="Saldo"   value={fmtMoneyPlain(stats?.balance ?? 0)} />
      <FlatRow label="Ekuitas" value={fmtMoneyPlain(stats?.equity  ?? 0)} />
      <div className="flex items-center justify-between py-2.5" style={{ borderBottom: '1px solid #1a2235' }}>
        <span className="text-xs" style={{ color: '#8899bb' }}>Deposit / Penarikan</span>
        <span className="text-xs font-medium tabular" style={{ color: '#e2e8f0' }}>
          {fmtMoneyPlain(stats?.deposit ?? 0)} / {fmtMoneyPlain(stats?.withdrawal ?? 0)}
        </span>
      </div>

      {/* ══════════════════════════════════
          Transaksi — flat list
      ══════════════════════════════════ */}
      <SectionTitle title="Transaksi" />
      <FlatRow
        label="Rata-rata menang / kalah"
        value={avgWin !== null ? fmtMoneyPlain(avgWin) : '—'}
        valueSub={avgLoss !== null ? `/ ${fmtMoneyPlain(Math.abs(avgLoss))}` : ''}
      />
      <div className="flex items-center justify-between py-2.5" style={{ borderBottom: '1px solid #1a2235' }}>
        <span className="text-xs" style={{ color: '#8899bb' }}>Rata-rata tahan</span>
        <span className="text-xs font-medium text-right" style={{ color: '#6b7a99' }}>
          Sumber data broker tidak tersedia
        </span>
      </div>
      <FlatRow
        label="Volume"
        value={`${stats?.trades ? (stats.trades * 0.01).toFixed(2).replace('.', ',') : '0,00'} lot`}
      />
      <div className="flex items-center justify-between py-2.5" style={{ borderBottom: '1px solid #1a2235' }}>
        <span className="text-xs" style={{ color: '#8899bb' }}>Komisi / Swap</span>
        <span className="text-xs font-medium tabular flex items-center gap-1">
          <span style={{ color: '#f87171' }}>
            {stats?.commission
              ? `${fmtMoney(stats.commission)}`
              : '-$0,00'}
          </span>
          <span style={{ color: '#e2e8f0' }}>
            {fmtMoneyPlain(stats?.swap ?? 0)}
          </span>
          <span className="text-[10px]" style={{ color: '#4b5a7a' }}>tercatat sebagian</span>
        </span>
      </div>

      {/* ══════════════════════════════════
          Kontrol Risiko — card tersendiri
      ══════════════════════════════════ */}
      <div
        className="mt-5 rounded-xl overflow-hidden"
        style={{ border: '1px solid #1e2d45', backgroundColor: '#141d2e' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: '1px solid #1e2d45' }}
        >
          <div className="flex items-center gap-2">
            {/* Ikon shield */}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="#3b82f6" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            <span className="text-sm font-semibold" style={{ color: '#e2e8f0' }}>
              Kontrol Risiko
            </span>
          </div>
          {/* Badge AMAN */}
          <span
            className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider"
            style={{ backgroundColor: 'rgba(52,211,153,0.15)', color: '#34d399' }}
          >
            AMAN
          </span>
        </div>

        {/* Grid 2x2 */}
        <div className="grid grid-cols-2" style={{ gap: '1px', backgroundColor: '#1e2d45' }}>
          {/* Saldo Jurnal */}
          <div className="px-4 py-3" style={{ backgroundColor: '#141d2e' }}>
            <p className="text-[10px] mb-1" style={{ color: '#6b7a99' }}>Saldo Jurnal</p>
            <p className="text-base font-bold tabular" style={{ color: '#e2e8f0' }}>
              {fmtMoneyPlain(saldoJurnal)}
            </p>
          </div>
          {/* Risiko / Trade */}
          <div className="px-4 py-3" style={{ backgroundColor: '#141d2e' }}>
            <p className="text-[10px] mb-1" style={{ color: '#6b7a99' }}>Risiko / Trade</p>
            <p className="text-base font-bold tabular" style={{ color: '#e2e8f0' }}>
              {fmtMoneyPlain(riskPerTrade)}
            </p>
          </div>

          {/* Divider row */}
          <div className="col-span-2" style={{ height: '1px', backgroundColor: '#1e2d45' }} />

          {/* P/L Hari Ini */}
          <div className="px-4 py-3" style={{ backgroundColor: '#141d2e' }}>
            <p className="text-[10px] mb-1" style={{ color: '#6b7a99' }}>P/L Hari Ini</p>
            <p
              className="text-base font-bold tabular"
              style={{ color: plHariIni > 0 ? '#34d399' : plHariIni < 0 ? '#f87171' : '#e2e8f0' }}
            >
              {fmtMoney(plHariIni)}
            </p>
          </div>
          {/* Trade Hari Ini */}
          <div className="px-4 py-3" style={{ backgroundColor: '#141d2e' }}>
            <p className="text-[10px] mb-1" style={{ color: '#6b7a99' }}>Trade Hari Ini</p>
            <p className="text-base font-bold tabular" style={{ color: '#e2e8f0' }}>
              {tradeHariIni} / 4
            </p>
          </div>
        </div>

        {/* Footer info */}
        <div
          className="px-4 py-2.5"
          style={{ borderTop: '1px solid #1e2d45' }}
        >
          <p className="text-[10px] leading-relaxed" style={{ color: '#4b5a7a' }}>
            Batas rugi harian: $0,00 · 2 loss beruntun = peringatan · Risiko / trade: 2.0% ·
            Peringatan saja, jurnal tetap bisa menyimpan trade ·{' '}
            <span className="underline cursor-pointer" style={{ color: '#3b82f6' }}>atur</span>
          </p>
        </div>
      </div>

      <div style={{ height: '24px' }} />
    </div>
  );
}
