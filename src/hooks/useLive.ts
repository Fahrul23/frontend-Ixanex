import { useEffect, useRef, useState, useCallback } from 'react';
import { DEFAULT_ALIAS, API_BASE } from '../config/api';

export interface Position {
  ticket:      number;
  magic:       number;
  module_name: string;
  symbol:      string;   // ← tambah field simbol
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
const MAX_RECENT    = 10;

// ── Hitung contract size dari nama simbol ────────────────────────
// Baca dari pos.symbol (bukan comment) supaya akurat
function getContractSize(symbol: string): number {
  const s = symbol.toUpperCase();
  // XAU/Gold: 1 lot = 100 oz
  if (s.includes('XAU') || s.includes('GOLD')) return 100;
  // Indices: NAS100, US30, SPX500, DAX, dll — 1 lot = 1 kontrak
  if (s.includes('NAS') || s.includes('US30') || s.includes('SPX')
    || s.includes('DAX') || s.includes('UK100') || s.includes('N225')) return 1;
  // Silver: 1 lot = 5000 oz
  if (s.includes('XAG') || s.includes('SILVER')) return 5000;
  // Oil: 1 lot = 1000 barel
  if (s.includes('OIL') || s.includes('WTI') || s.includes('BRENT')) return 1000;
  // Default FX: 1 lot = 100.000 unit
  return 100000;
}

function calcProfit(pos: Position, currentPrice: number): number {
  // Gunakan pos.symbol untuk contract size yang akurat
  const contractSize = getContractSize(pos.symbol || '');
  const priceDiff = pos.type === 'BUY'
    ? currentPrice - pos.open_price
    : pos.open_price - currentPrice;
  const raw = priceDiff * pos.lot * contractSize;
  // Tambahkan komisi & swap dari data asli backend
  return parseFloat((raw + pos.commission + pos.swap).toFixed(2));
}

// ── State per posisi yang disimpan di ref ────────────────────────
// Menyimpan harga current terbaru per ticket (diupdate tiap polling & tiap detik)
interface PosState {
  pos:          Position;   // data posisi asli dari backend
  currentPrice: number;     // harga bid/ask terkini untuk posisi ini
  bid:          number;     // bid terakhir dari market
  ask:          number;     // ask terakhir dari market
}

async function fetchSnapshot(): Promise<Partial<LiveData> | null> {
  try {
    const res = await fetch(
      `${API_BASE}/live/snapshot?alias=${DEFAULT_ALIAS}`,
      { signal: AbortSignal.timeout(5000) }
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

  // Map ticket → PosState (harga & data posisi terbaru)
  const posStateRef = useRef<Map<number, PosState>>(new Map());
  // Balance terakhir dari backend (tidak berubah sampai polling berikutnya)
  const balanceRef  = useRef<number>(0);
  // Account terakhir dari backend
  const accountRef  = useRef<AccountInfo | null>(null);

  // ── Hitung ulang semua posisi dari harga current di ref ─────────
  const recalcAll = useCallback(() => {
    const map = posStateRef.current;
    if (map.size === 0) return;

    const livePositions: Position[] = [];
    let totalFloating = 0;

    for (const { pos, currentPrice } of map.values()) {
      const profit = calcProfit(pos, currentPrice);
      livePositions.push({ ...pos, price_now: currentPrice, profit });
      totalFloating += profit;
    }

    setData(prev => {
      const acc = accountRef.current ?? prev.account;
      return {
        ...prev,
        positions: livePositions,
        account: acc
          ? { ...acc, equity: parseFloat((acc.balance + totalFloating).toFixed(2)) }
          : prev.account,
      };
    });
  }, []);

  // ── Terapkan snapshot dari backend ──────────────────────────────
  const applySnapshot = useCallback((snap: Partial<LiveData>) => {
    const market     = snap.market;
    const positions  = snap.positions;
    const account    = snap.account;

    // Update account ref
    if (account) {
      accountRef.current = account;
      balanceRef.current = account.balance;
    }

    // Update posisi dari backend — reset harga current ke bid/ask terbaru
    if (positions !== undefined) {
      const bid = market?.bid ?? 0;
      const ask = market?.ask ?? 0;

      const newMap = new Map<number, PosState>();
      for (const pos of positions) {
        // Ambil harga current dari state lama kalau ada (supaya tidak loncat)
        const existing = posStateRef.current.get(pos.ticket);
        const currentPrice = bid > 0
          ? (pos.type === 'BUY' ? bid : ask)
          : (existing?.currentPrice ?? pos.price_now);

        newMap.set(pos.ticket, { pos, currentPrice, bid, ask });
      }
      posStateRef.current = newMap;
    } else if (market && posStateRef.current.size > 0) {
      // Posisi tidak berubah tapi harga market update — perbarui bid/ask
      const bid = market.bid;
      const ask = market.ask;
      for (const [ticket, state] of posStateRef.current) {
        posStateRef.current.set(ticket, {
          ...state,
          bid, ask,
          currentPrice: state.pos.type === 'BUY' ? bid : ask,
        });
      }
    }

    setData(prev => ({
      ...prev,
      status:      (snap.status      ?? prev.status) as LiveData['status'],
      received_at: snap.received_at  ?? prev.received_at,
      guards:      snap.guards       ?? prev.guards,
      market:      snap.market       ?? prev.market,
      // account & positions akan diupdate oleh recalcAll() di bawah
    }));

    setConnected(snap.status === 'LIVE' || snap.status === 'STALE');

    // Langsung recalc setelah snapshot masuk
    recalcAll();
  }, [recalcAll]);

  // ── Opsi B: recalc profit tiap 1 detik ─────────────────────────
  // Harga tidak berubah di antara polling (tidak ada feed harga live),
  // tapi ini memastikan UI langsung update setelah snapshot masuk
  // dan tidak menunggu React batch update berikutnya.
  useEffect(() => {
    const interval = setInterval(() => {
      recalcAll();
    }, 1_000);
    return () => clearInterval(interval);
  }, [recalcAll]);

  // ── Opsi A: polling snapshot dari backend tiap 3 detik ──────────
  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      const snap = await fetchSnapshot();
      if (!cancelled && snap) applySnapshot(snap);
    };

    // Fetch langsung saat mount
    poll();

    const interval = setInterval(poll, POLL_INTERVAL);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [applySnapshot]);

  return { data, connected };
}
