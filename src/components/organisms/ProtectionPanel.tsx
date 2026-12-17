import { Guards } from '../../hooks/useLive';

interface Props {
  guards: Guards;
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="w-full h-2 bg-surface-border rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function ProtectionPanel({ guards }: Props) {
  const ddtColor = guards.ddt_dd_pct > 10 ? 'bg-red-500' : guards.ddt_dd_pct > 5 ? 'bg-amber-400' : 'bg-emerald-400';
  const dttLabel = guards.ddt_factor === 1 ? '1.0x (Normal)' : guards.ddt_factor === 0.5 ? '0.5x (Throttled)' : '0.25x (Heavy)';
  const dttBadge = guards.ddt_factor < 1 ? 'text-amber-400 bg-amber-400/10' : 'text-emerald-400 bg-emerald-400/10';

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-5 flex flex-col gap-4 w-80 shrink-0">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Proteksi EA</h3>

      {/* DDT */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-400">DDT Status</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${dttBadge}`}>
            {guards.ddt_enabled ? dttLabel : 'Nonaktif'}
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-slate-400">DD Saat Ini</span>
          <span className={guards.ddt_dd_pct > 5 ? 'text-amber-400 font-semibold' : 'text-slate-300'}>
            {guards.ddt_dd_pct.toFixed(1)}%
          </span>
        </div>
        <ProgressBar value={guards.ddt_dd_pct} max={15} color={ddtColor} />
        <p className="text-[10px] text-slate-500">Ambang: 5% → 0.5x | 10% → 0.25x</p>
      </div>

      <div className="border-t border-surface-border" />

      {/* CAP */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-400">CAP Posisi Searah</span>
          <span className="text-xs text-blue-400 font-semibold">
            Max {guards.cap_max_same_dir}
          </span>
        </div>
        <div className="flex gap-3 text-xs">
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex justify-between">
              <span className="text-slate-400">BUY</span>
              <span className="text-emerald-400 font-semibold">{guards.cap_buy_open}/{guards.cap_max_same_dir}</span>
            </div>
            <ProgressBar value={guards.cap_buy_open} max={guards.cap_max_same_dir} color="bg-blue-500" />
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex justify-between">
              <span className="text-slate-400">SELL</span>
              <span className="text-red-400 font-semibold">{guards.cap_sell_open}/{guards.cap_max_same_dir}</span>
            </div>
            <ProgressBar value={guards.cap_sell_open} max={guards.cap_max_same_dir} color="bg-red-500" />
          </div>
        </div>
      </div>

      <div className="border-t border-surface-border" />

      {/* Batas Loss */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs">
          <span className="text-slate-400">Loss Harian</span>
          <span className={guards.daily_loss_pct < -1.5 ? 'text-red-400 font-semibold' : 'text-emerald-400'}>
            {guards.daily_loss_pct.toFixed(1)}%
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-slate-400">P/L Bulanan</span>
          <span className={guards.monthly_loss_pct < 0 ? 'text-red-400' : 'text-emerald-400'}>
            {guards.monthly_loss_pct > 0 ? '+' : ''}{guards.monthly_loss_pct.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="border-t border-surface-border" />

      {/* Kill Switch */}
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-400">Kill Switch</span>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
          guards.kill_switch
            ? 'text-red-400 bg-red-400/10'
            : 'text-emerald-400 bg-emerald-400/10'
        }`}>
          {guards.kill_switch ? '⚠ AKTIF' : 'NONAKTIF'}
        </span>
      </div>
    </div>
  );
}
