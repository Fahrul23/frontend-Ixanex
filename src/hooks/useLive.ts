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

// ── Opsi A: polling interval 3 detik ──────────────────────────────
const POLL_INTERVAL = 3_000;
const MAX_RECENT    = 10;

// ── Opsi B: kalkulasi profit lokal ────────────────────────────────
/**
 * Hitung ulang profit posisi dari harga terbaru (bid untuk BUY, ask untuk SELL).
 * Menggunakan contract size XAU: 1 lot = 100 oz → 1 point = lot × 100 × point_value
 * Ini estimasi — cukup akurat untuk monitoring, bukan untuk eksekusi.
 */
function recalcProfit(
  pos: Position,
  bid: number,
  ask: number,
): number {
  if (bid <= 0 || ask <= 0) return pos.profit;

  // Harga penutupan saat ini
  const curPrice = pos.type === 'BUY' ? bid : ask;

  // Pips bergerak dari open
  const priceDiff = pos.type === 'BUY'
    ? curPrice - pos.open_price
    : pos.open_price - curPrice;

  // Estimasi profit (kontrak XAU standar Exness: 1 lot = 100 oz, harga dalam USD)
  // Untuk simbol lain rumus bisa berbeda, tapi ini cukup untuk monitoring
  const profitEstimate = priceDiff * pos.lot * 100;

  // Tambahkan komisi & swap dari data asli
  return parseFloat((profitEstimate + pos.commission + pos.swap).toFixed(2));
}

/**
 * Update posisi dengan profit yang dihitung ulang dari harga market terbaru.
 * Juga update price_now supaya kolom "HARGA INI" bergerak.
 */
function applyLivePrices(
  positions: Position[],
  market: MarketInfo | null,
): Position[] {
  if (!market || market.bid <= 0) return positions;

  return positions.map(pos => ({
    ...pos,
    // Update price_now ke harga market sekarang
    price_now: pos.type === 'BUY' ? market.bid : market.ask,
    // Hitung ulang profit
    profit: recalcProfit(pos, market.bid, market.ask),
  }));
}

// ── Fetch snapshot via HTTP ────────────────────────────────────────
async function fetchSnapshot(): Promise<Partial<LiveData> | null> {
  try {
    const res = await fetch(
      `${API_BASE}/live/snapshot?alias=${DEFAULT_ALIAS}`,
      { signal: AbortSignal.timeout(5000) } // timeout 5 detik per request
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ── Hook utama ─────────────────────────────────────────────────────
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

  // Simpan market & posisi asli dari backend (sebelum kalkulasi lokal)
  const marketRef    = useRef<MarketInfo | null>(null);
  const positionsRef = useRef<Position[]>([]);

  // ── Terapkan snapshot dari backend ──────────────────────────────
  const applySnapshot = useCallback((snap: Partial<LiveData>) => {
    if (snap.market)    marketRef.current    = snap.market;
    if (snap.positions) positionsRef.current = snap.positions;

    setData(prev => {
      const newPositions = snap.positions ?? prev.positions;
      const market       = snap.market    ?? prev.market;

      // Langsung kalkulasi profit dari harga terbaru
      const livePositions = applyLivePrices(newPositions, market);

      // Hitung total floating dari posisi yang sudah di-recalc
      const totalFloating = livePositions.reduce((s, p) => s + p.profit, 0);

      // Update equity secara lokal (balance + floating terbaru)
      const account = snap.account ?? prev.account;
      const updatedAccount = account
        ? { ...account, equity: account.balance + totalFloating }
        : prev.account;

      return {
        ...prev,
        status:      (snap.status      ?? prev.status) as LiveData['status'],
        received_at: snap.received_at  ?? prev.received_at,
        account:     updatedAccount,
        guards:      snap.guards       ?? prev.guards,
        market:      snap.market       ?? prev.market,
        positions:   livePositions,
      };
    });

    setConnected(snap.status === 'LIVE' || snap.status === 'STALE');
  }, []);

  // ── Opsi B: update profit lokal tiap detik dari harga terakhir ──
  useEffect(() => {
    const interval = setInterval(() => {
      const market    = marketRef.current;
      const positions = positionsRef.current;
      if (!market || positions.length === 0) return;

      const livePositions  = applyLivePrices(positions, market);
      const totalFloating  = livePositions.reduce((s, p) => s + p.profit, 0);

      setData(prev => {
        if (!prev.account) return prev;
        return {
          ...prev,
          positions: livePositions,
          account: {
            ...prev.account,
            equity: prev.account.balance + totalFloating,
          },
        };
      });
    }, 1_000); // update tiap 1 detik

    return () => clearInterval(interval);
  }, []);

  // ── Opsi A: polling snapshot dari backend tiap 3 detik ──────────
  useEffect(() => {
    // Fetch langsung saat komponen mount
    fetchSnapshot().then(snap => {
      if (snap) applySnapshot(snap);
    });

    const interval = setInterval(async () => {
      const snap = await fetchSnapshot();
      if (snap) applySnapshot(snap);
    }, POLL_INTERVAL);

    return () => clearInterval(interval);
  }, [applySnapshot]);

  return { data, connected };
}
