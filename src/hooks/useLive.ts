import { useEffect, useRef, useState, useCallback } from 'react';
import { API_BASE } from '../config/api';

export interface Position {
  ticket:      number;
  magic:       number;
  module_name: string;
  symbol:      string;
  type:        'BUY' | 'SELL';
  lot:         number;
  open_time:   string;
  open_price:  number;
  price_now:   number;
  sl:          number;
  tp:          number;
  locked:      boolean;
  profit:      number;
  swap:        number;
  commission:  number;
  comment:     string;
}

export interface AccountInfo {
  alias:        string;
  currency:     string;
  symbol:       string;
  balance:      number;
  equity:       number;
  margin:       number;
  free_margin:  number;
  margin_level: number;
  peak_balance: number;
  ea_version:   string;
}

export interface Guards {
  ddt_enabled:      boolean;
  ddt_factor:       number;
  ddt_dd_pct:       number;
  cap_max_same_dir: number;
  cap_buy_open:     number;
  cap_sell_open:    number;
  daily_loss_pct:   number;
  monthly_loss_pct: number;
  kill_switch:      boolean;
}

export interface MarketInfo {
  bid:           number;
  ask:           number;
  spread_points: number;
}

export interface LiveData {
  status:       'LIVE' | 'STALE' | 'OFFLINE';
  received_at:  string | null;
  account:      AccountInfo | null;
  guards:       Guards | null;
  market:       MarketInfo | null;
  positions:    Position[];
  recentClosed: ClosedTrade[];
}

export interface ClosedTrade {
  position_id:  number;
  magic:        number;
  module_name:  string;
  type:         'BUY' | 'SELL';
  profit:       number;
  close_time:   string;
  close_reason: string;
}

const POLL_INTERVAL = 3_000; // ms — polling tiap 3 detik

async function fetchSnapshot(): Promise<Partial<LiveData> | null> {
  try {
    const token = localStorage.getItem('ptrack_token');
    if (!token) return null;
    const res = await fetch(
      `${API_BASE}/live/snapshot`,
      {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function useLive() {
  const [data, setData] = useState<LiveData>({
    status:       'OFFLINE',
    received_at:  null,
    account:      null,
    guards:       null,
    market:       null,
    positions:    [],
    recentClosed: [],
  });
  const [connected, setConnected] = useState(false);
  const cancelledRef = useRef(false);

  const applySnapshot = useCallback((snap: Partial<LiveData>) => {
    setData(prev => ({
      ...prev,
      status:      (snap.status      ?? prev.status) as LiveData['status'],
      received_at:  snap.received_at ?? prev.received_at,
      account:      snap.account     ?? prev.account,
      guards:       snap.guards      ?? prev.guards,
      market:       snap.market      ?? prev.market,
      // Pakai profit langsung dari backend — tidak ada kalkulasi lokal
      positions:    snap.positions   ?? prev.positions,
    }));
    setConnected(snap.status === 'LIVE' || snap.status === 'STALE');
  }, []);

  useEffect(() => {
    cancelledRef.current = false;

    const poll = async () => {
      const snap = await fetchSnapshot();
      if (!cancelledRef.current && snap) applySnapshot(snap);
    };

    // Fetch langsung saat halaman dibuka
    poll();

    const interval = setInterval(poll, POLL_INTERVAL);
    return () => {
      cancelledRef.current = true;
      clearInterval(interval);
    };
  }, [applySnapshot]);

  return { data, connected };
}
