import { AccountInfo, MarketInfo } from '../../hooks/useLive';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { StatusBadge } from '../molecules/StatusBadge';
import { formatPrice } from '../../helpers/format';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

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

function fmtBalance(v: number): string {
  return `$${v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function Topbar({ status, account, market, receivedAt }: Props) {
  const bp = useBreakpoint();
  const isMobile = bp === 'mobile';
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="h-16 bg-surface-sidebar border-b border-surface-border flex items-center justify-between px-4 md:px-6 shrink-0">
      {/* Kiri */}
      <div className="flex items-center gap-2 md:gap-3 min-w-0">
        <h1 className="text-base md:text-lg font-bold text-slate-100 whitespace-nowrap">
          {isMobile ? 'PTrack' : 'Live Monitoring'}
        </h1>
        <StatusBadge status={status} />
        {!isMobile && receivedAt && (
          <span className="text-xs text-slate-500 hidden sm:block">
            Update {secondsAgo(receivedAt)}
          </span>
        )}
      </div>

      {/* Kanan */}
      <div className="flex items-center gap-2 md:gap-4 text-sm">
        {/* Account balance — visible on mobile too */}
        {account && isMobile && (
          <span className="text-sm font-bold text-slate-200 tabular">
            {fmtBalance(account.balance)}
          </span>
        )}

        {/* Market prices — hidden on mobile */}
        {!isMobile && market && (
          <>
            <span className="text-slate-400">{account?.symbol ?? 'XAUUSDc'}</span>
            <span className="text-slate-200 font-semibold tabular">{formatPrice(market.ask)}</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400 tabular">{formatPrice(market.bid)}</span>
            <span className="text-slate-500 text-xs">Spread: {market.spread_points}</span>
            <div className="w-px h-5 bg-surface-border" />
          </>
        )}

        {/* EA version — hidden on mobile */}
        {!isMobile && account && (
          <span className="text-slate-500 text-xs font-mono">
            EA v{account.ea_version}
          </span>
        )}

        {/* Avatar + alias + logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white shrink-0"
            title={user?.alias ?? ''}>
            {user?.alias ? user.alias.slice(0, 1) : 'A'}
          </div>
          {!isMobile && user && (
            <span className="text-xs text-slate-400 font-mono">{user.alias}</span>
          )}
          <button
            onClick={handleLogout}
            title="Keluar"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '28px', height: '28px', borderRadius: '6px',
              border: '1px solid #1e2d45', backgroundColor: 'transparent',
              color: '#4b5a7a', cursor: 'pointer', transition: 'color 0.15s, background-color 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.backgroundColor = 'rgba(248,113,113,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#4b5a7a'; e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            {/* logout icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
