import { useEffect, useRef, useState, useCallback } from 'react';
import { DEFAULT_ALIAS, API_BASE } from '../config/api';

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

const RECONNECT_DELAY  = 5_000;   // 5 detik sebelum reconnect SSE
const POLL_INTERVAL    = 15_000;  // poll HTTP tiap 15 detik sebagai fallback
const MAX_RECENT       = 10;

/** Ambil snapshot via HTTP (fallback saat SSE putus) */
async function fetchSnapshotHTTP(): Promise<Partial<LiveData> | null> {
  try {
    const res = await fetch(`${API_BASE}/live/snapshot?alias=${DEFAULT_ALIAS}`);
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

  const esRef           = useRef<EventSource | null>(null);
  const reconnectTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollTimer       = useRef<ReturnType<typeof setInterval> | null>(null);
  const sseWorking      = useRef(false); // true kalau SSE menerima event

  // ── Apply payload ke state ────────────────────────────────────────
  const applyPayload = useCallback((payload: Partial<LiveData>) => {
    setData(prev => ({
      ...prev,
      status:      (payload.status      ?? prev.status) as LiveData['status'],
      received_at: payload.received_at  ?? prev.received_at,
      account:     payload.account      ?? prev.account,
      guards:      payload.guards       ?? prev.guards,
      market:      payload.market       ?? prev.market,
      positions:   Array.isArray(payload.positions) ? payload.positions : prev.positions,
    }));
  }, []);

  // ── HTTP polling (fallback kalau SSE tidak bekerja) ───────────────
  const startPolling = useCallback(() => {
    if (pollTimer.current) return; // sudah jalan
    pollTimer.current = setInterval(async () => {
      if (sseWorking.current) {
        // SSE sudah bekerja lagi — stop polling
        clearInterval(pollTimer.current!);
        pollTimer.current = null;
        return;
      }
      const snap = await fetchSnapshotHTTP();
      if (snap) applyPayload(snap);
    }, POLL_INTERVAL);
  }, [applyPayload]);

  const stopPolling = useCallback(() => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
  }, []);

  // ── Koneksi SSE ───────────────────────────────────────────────────
  const connect = useCallback(() => {
    if (esRef.current) esRef.current.close();
    sseWorking.current = false;

    const es = new EventSource(`${API_BASE}/live/stream?alias=${DEFAULT_ALIAS}`);
    esRef.current = es;

    es.onopen = () => {
      setConnected(true);
      sseWorking.current = true;
      stopPolling(); // SSE hidup, tidak perlu polling
      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
        reconnectTimer.current = null;
      }
    };

    es.addEventListener('snapshot', (e) => {
      try {
        sseWorking.current = true;
        const payload = JSON.parse(e.data);
        applyPayload({
          status:      payload.status      ?? 'LIVE',
          received_at: payload.received_at ?? new Date().toISOString(),
          account:     payload.account,
          guards:      payload.guards,
          market:      payload.market,
          positions:   payload.positions   ?? [],
        });
      } catch { /* ignore */ }
    });

    es.addEventListener('status', (e) => {
      try {
        sseWorking.current = true;
        const { status } = JSON.parse(e.data);
        setData(prev => ({
          ...prev,
          status: status as LiveData['status'],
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
      sseWorking.current = false;
      es.close();
      esRef.current = null;

      // Mulai HTTP polling sebagai fallback sementara SSE mati
      startPolling();

      // Coba reconnect SSE setelah delay
      reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
    };
  }, [applyPayload, startPolling, stopPolling]);

  useEffect(() => {
    // Ambil snapshot via HTTP dulu agar halaman tidak kosong saat SSE belum konek
    fetchSnapshotHTTP().then(snap => { if (snap) applyPayload(snap); });

    connect();

    return () => {
      esRef.current?.close();
      stopPolling();
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    };
  }, [connect, applyPayload, stopPolling]);

  return { data, connected };
}
