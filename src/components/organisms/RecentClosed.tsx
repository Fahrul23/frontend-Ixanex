import { ClosedTrade } from '../../hooks/useLive';
import { formatUSC, formatWIB } from '../../helpers/format';
import { ModuleBadge } from '../molecules/ModuleBadge';

interface Props {
  trades: ClosedTrade[];
}

const REASON_LABEL: Record<string, string> = {
  tp:            'TP',
  sl:            'SL',
  time_stop:     'Time',
  manual:        'Manual',
  kill_switch:   'Kill SW',
  friday_close:  'Jumat',
  unknown:       '?',
};

export function RecentClosed({ trades }: Props) {
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl w-96 shrink-0 flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Baru Ditutup</h3>
        <span className="text-xs text-slate-500">10 terakhir</span>
      </div>

      {trades.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-10">
          <p className="text-slate-500 text-xs">Belum ada trade tertutup</p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-surface-border/50 overflow-y-auto max-h-72">
          {trades.map((t, i) => (
            <div
              key={`${t.position_id}-${i}`}
              className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
            >
              <ModuleBadge name={t.module_name} />
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                t.type === 'BUY'
                  ? 'text-emerald-400 bg-emerald-400/15'
                  : 'text-red-400 bg-red-400/15'
              }`}>
                {t.type}
              </span>
              <span className={`tabular font-bold text-sm flex-1 ${t.profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {formatUSC(t.profit, true)}
              </span>
              <span className="text-[10px] text-slate-500">{formatWIB(t.close_time)}</span>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                t.profit >= 0
                  ? 'text-emerald-400 bg-emerald-400/10'
                  : 'text-red-400 bg-red-400/10'
              }`}>
                {REASON_LABEL[t.close_reason] ?? t.close_reason}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
