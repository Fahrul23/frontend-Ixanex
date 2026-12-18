import { useEffect, useRef, useState, useCallback } from 'react';
import { DEFAULT_ALIAS } from '../config/api';

export interface Position {
  ticket:      number;
  magic:       number;
  module_name: string;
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
  status:      'LIVE' | 'STALE' | 'OFFLINE';
  received_at: string | null;
  account:     AccountInfo | null;
  guards:      Guards | null;
  market:      MarketInfo | null;
  positions:   Position[];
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

const RECONNECT_DELAY = 3000;
const MAX_RECENT = 10;

export function useLive() {
  const [data, setData] = useState<LiveData>({
    status: 'OFFLINE',
    received_at: null,
    account: null,
    guards: null,
    market: null,
    positions: [],
    recentClosed: [],
  });
  const [connected, setConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connect = useCallback(() => {
    if (esRef.current) {
      esRef.current.close();
    }

    const es = new EventSource(`/api/live/stream?alias=${DEFAULT_ALIAS}`);
    esRef.current = es;

    es.onopen = () => {
      setConnected(true);
      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
        reconnectTimer.current = null;
      }
    };

    es.addEventListener('snapshot', (e) => {
      try {
        const payload = JSON.parse(e.data);
        setData(prev => ({
          ...prev,
          status:      payload.status ?? 'LIVE',
          received_at: payload.received_at ?? new Date().toISOString(),
          account:     payload.account   ?? prev.account,
          guards:      payload.guards    ?? prev.guards,
          market:      payload.market    ?? prev.market,
          positions:   payload.positions ?? [],
        }));
      } catch { /* ignore parse errors */ }
    });

    es.addEventListener('status', (e) => {
      try {
        const { status } = JSON.parse(e.data);
        setData(prev => ({
          ...prev,
          status,
          // Jika OFFLINE, kosongkan posisi agar tidak tampil data lama
          positions: status === 'OFFLINE' ? [] : prev.positions,
        }));
      } catch { /* ignore */ }
    });

    es.addEventListener('trade_closed', (e) => {
      try {
        const trade = JSON.parse(e.data) as ClosedTrade;
        setData(prev => ({
          ...prev,
          recentClosed: [trade, ...prev.recentClosed].slice(0, MAX_RECENT),
        }));
      } catch { /* ignore */ }
    });

    es.onerror = () => {
      setConnected(false);
      es.close();
      esRef.current = null;
      // Reconnect dengan delay
      reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      esRef.current?.close();
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    };
  }, [connect]);

  return { data, connected };
}
