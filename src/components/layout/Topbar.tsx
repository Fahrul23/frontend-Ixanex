import { AccountInfo, MarketInfo } from '../../hooks/useLive';
import { StatusBadge } from '../molecules/StatusBadge';
import { formatPrice } from '../../helpers/format';

interface Props {
  status:     'LIVE' | 'STALE' | 'OFFLINE';
  account:    AccountInfo | null;
  market:     MarketInfo | null;
  receivedAt: string | null;
}

function secondsAgo(isoString: string | null): string {
  if (!isoString) return '—';
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diff < 60)  return `${diff} dtk lalu`;
  if (diff < 3600) return `${Math.floor(diff / 60)} mnt lalu`;
  return `${Math.floor(diff / 3600)} jam lalu`;
}

export function Topbar({ status, account, market, receivedAt }: Props) {
  return (
    <header className="h-16 bg-surface-sidebar border-b border-surface-border flex items-center justify-between px-6 shrink-0">
      {/* Kiri */}
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-bold text-slate-100">Live Monitoring</h1>
        <StatusBadge status={status} />
        {receivedAt && (
          <span className="text-xs text-slate-500">
            Update {secondsAgo(receivedAt)}
          </span>
        )}
      </div>

      {/* Kanan */}
      <div className="flex items-center gap-4 text-sm">
        {market && (
          <>
            <span className="text-slate-400">{account?.symbol ?? 'XAUUSDc'}</span>
            <span className="text-slate-200 font-semibold tabular">{formatPrice(market.ask)}</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400 tabular">{formatPrice(market.bid)}</span>
            <span className="text-slate-500 text-xs">Spread: {market.spread_points}</span>
            <div className="w-px h-5 bg-surface-border" />
          </>
        )}
        {account && (
          <span className="text-slate-500 text-xs font-mono">
            EA v{account.ea_version}
          </span>
        )}
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white">
          A
        </div>
      </div>
    </header>
  );
}
