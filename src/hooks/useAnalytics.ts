/**
 * useAnalytics — agregasi trade untuk halaman Analytics
 * Mendukung filter: semua, 7 hari, 30 hari, bulan ini,
 * bulan lalu, 90 hari, tahun ini, kustom
 */

import { useEffect, useState, useCallback } from 'react';
import { TradeRecord } from './useTrades';
import { API_BASE } from '../config/api';

export type PeriodFilter =
  | 'all'
  | '7d'
  | '30d'
  | 'this_month'
  | 'last_month'
  | '90d'
  | 'this_year'
  | 'custom';

export interface DateRange {
  from: string;  // 'YYYY-MM-DD'
  to:   string;  // 'YYYY-MM-DD'
}

export interface AnalyticsMetrics {
  netPnl:         number;
  totalTrades:    number;
  wins:           number;
  losses:         number;
  breakeven:      number;
  winRate:        number | null;
  profitFactor:   number | null;
  expectancy:     number | null;
  maxDrawdown:    number | null;
  avgWin:         number | null;
  avgLoss:        number | null;
  avgR:           number | null;
  payoffRatio:    number | null;
  totalVolume:    number;
  grossWin:       number;
  grossLoss:      number;
  largestWin:     number | null;
  largestLoss:    number | null;
  totalCommission:number;
  totalSwap:      number;
  netCost:        number;
  returnTwr:      number | null;   // Time-Weighted Return
  sharpeRatio:    number | null;
  sortinoRatio:   number | null;
  dailyPnlDays:   number;          // jumlah hari dengan data P/L
}

interface State {
  loading:  boolean;
  error:    string | null;
  trades:   TradeRecord[];
  metrics:  AnalyticsMetrics | null;
}

function computeMetrics(trades: TradeRecord[]): AnalyticsMetrics {
  if (trades.length === 0) {
    return {
      netPnl: 0, totalTrades: 0, wins: 0, losses: 0, breakeven: 0,
      winRate: null, profitFactor: null, expectancy: null, maxDrawdown: null,
      avgWin: null, avgLoss: null, avgR: null, payoffRatio: null,
      totalVolume: 0, grossWin: 0, grossLoss: 0,
      largestWin: null, largestLoss: null,
      totalCommission: 0, totalSwap: 0, netCost: 0,
      returnTwr: null, sharpeRatio: null, sortinoRatio: null,
      dailyPnlDays: 0,
    };
  }

  const wins     = trades.filter(t => t.profit > 0);
  const losses   = trades.filter(t => t.profit < 0);
  const be       = trades.filter(t => t.profit === 0);
  const netPnl   = trades.reduce((s, t) => s + t.profit, 0);
  const grossWin = wins.reduce((s, t) => s + t.profit, 0);
  const grossLoss= Math.abs(losses.reduce((s, t) => s + t.profit, 0));
  const pf       = grossLoss > 0 ? grossWin / grossLoss : (grossWin > 0 ? Infinity : null);

  const wr       = wins.length / trades.length;
  const avgW     = wins.length   > 0 ? grossWin  / wins.length   : null;
  const avgL     = losses.length > 0 ? -grossLoss / losses.length : null;

  const exp = avgW !== null
    ? wr * avgW + (1 - wr) * (avgL ?? 0)
    : null;

  const rVals  = trades.filter(t => t.r_multiple !== null).map(t => t.r_multiple as number);
  const avgR   = rVals.length > 0 ? rVals.reduce((s, v) => s + v, 0) / rVals.length : null;
  const payoff = avgW !== null && avgL !== null && avgL !== 0
    ? Math.abs(avgW / avgL) : null;

  const totalVol  = trades.reduce((s, t) => s + t.lot, 0);
  const totalComm = trades.reduce((s, t) => s + t.commission, 0);
  const totalSwap = trades.reduce((s, t) => s + t.swap, 0);

  const largestWin  = wins.length   > 0 ? Math.max(...wins.map(t => t.profit))   : null;
  const largestLoss = losses.length > 0 ? Math.min(...losses.map(t => t.profit)) : null;

  // Simple max drawdown berdasarkan urutan close_time
  const sorted = [...trades].sort((a, b) => a.close_time.localeCompare(b.close_time));
  let peak = 0, running = 0, maxDD = 0;
  sorted.forEach(t => {
    running += t.profit;
    if (running > peak) peak = running;
    const dd = peak - running;
    if (dd > maxDD) maxDD = dd;
  });

  // Daily P/L map — untuk Sharpe/Sortino/TWR
  const dayMap = new Map<string, number>();
  sorted.forEach(t => {
    const d = t.close_time.slice(0, 10);
    dayMap.set(d, (dayMap.get(d) ?? 0) + t.profit);
  });
  const dailyPnls    = Array.from(dayMap.values());
  const dailyPnlDays = dailyPnls.length;

  // TWR: sederhana — sum(daily_return) dimana daily_return = pnl / assumed_capital
  // Tanpa data deposit/equity, kita skip TWR (null)
  const returnTwr: number | null = null;

  return {
    netPnl,
    totalTrades: trades.length,
    wins: wins.length,
    losses: losses.length,
    breakeven: be.length,
    winRate: wr,
    profitFactor: pf !== null && isFinite(pf) ? pf : pf,
    expectancy: exp,
    maxDrawdown: maxDD > 0 ? -maxDD : null,
    avgWin:  avgW,
    avgLoss: avgL,
    avgR,
    payoffRatio: payoff,
    totalVolume: parseFloat(totalVol.toFixed(2)),
    grossWin,
    grossLoss,
    largestWin,
    largestLoss,
    totalCommission: totalComm,
    totalSwap,
    netCost: totalComm + totalSwap,
    returnTwr,
    sharpeRatio: null,
    sortinoRatio: null,
    dailyPnlDays,
  };
}

function filterByPeriod(
  trades: TradeRecord[],
  period: PeriodFilter,
  customRange?: DateRange,
): TradeRecord[] {
  if (period === 'all') return trades;

  const now  = new Date();
  const toMs = now.getTime();

  if (period === 'custom' && customRange) {
    const from = new Date(customRange.from + 'T00:00:00').getTime();
    const to   = new Date(customRange.to   + 'T23:59:59').getTime();
    return trades.filter(t => {
      const ms = new Date(t.close_time).getTime();
      return ms >= from && ms <= to;
    });
  }

  if (period === 'this_month') {
    const y = now.getFullYear(), m = now.getMonth();
    return trades.filter(t => {
      const d = new Date(t.close_time);
      return d.getFullYear() === y && d.getMonth() === m;
    });
  }

  if (period === 'last_month') {
    const y = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    const m = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
    return trades.filter(t => {
      const d = new Date(t.close_time);
      return d.getFullYear() === y && d.getMonth() === m;
    });
  }

  if (period === 'this_year') {
    const y = now.getFullYear();
    return trades.filter(t => new Date(t.close_time).getFullYear() === y);
  }

  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  const fromMs = toMs - days * 24 * 60 * 60 * 1000;
  return trades.filter(t => new Date(t.close_time).getTime() >= fromMs);
}

/** Ambil semua trade dari API (semua bulan yang tersedia) */
async function fetchAllTrades(): Promise<TradeRecord[]> {
  try {
    const token = localStorage.getItem('ptrack_token');
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    const res = await fetch(`${API_BASE}/trades/all`, { headers });
    if (res.ok) {
      const data = await res.json() as TradeRecord[];
      if (Array.isArray(data) && data.length > 0) return data;
    }

    // Fallback: ambil 12 bulan terakhir satu per satu
    const now  = new Date();
    const reqs = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      return fetch(
        `${API_BASE}/trades/list?year=${d.getFullYear()}&month=${d.getMonth() + 1}`,
        { headers }
      ).then(r => r.ok ? r.json() as Promise<TradeRecord[]> : Promise.resolve<TradeRecord[]>([]));
    });
    const results = await Promise.all(reqs);
    const all     = results.flat() as TradeRecord[];

    // Dedup by ticket
    const seen = new Set<number>();
    return all.filter(t => {
      if (seen.has(t.ticket)) return false;
      seen.add(t.ticket);
      return true;
    });
  } catch {
    return [];
  }
}

export function useAnalytics(period: PeriodFilter, customRange?: DateRange) {
  const [state, setState] = useState<State>({
    loading: true,
    error: null,
    trades: [],
    metrics: null,
  });

  const load = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const all      = await fetchAllTrades();
      const filtered = filterByPeriod(all, period, customRange);
      setState({
        loading: false,
        error: null,
        trades: filtered,
        metrics: computeMetrics(filtered),
      });
    } catch (err) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Error',
        metrics: computeMetrics([]),
      }));
    }
  }, [period, customRange?.from, customRange?.to]);

  useEffect(() => { load(); }, [load]);

  return { ...state, refetch: load };
}

// ─────────────────────────────────────────────
// DUMMY DATA — 12 bulan terakhir
// Tersebar di semua hari dalam seminggu, 4 simbol
// ─────────────────────────────────────────────

function buildAllDummyTrades(): TradeRecord[] {
  const now = new Date();
  const all: TradeRecord[] = [];
  let id = 1;

  // Template trade per bulan: { dayOffset, type, profit, lot, symbol, r }
  // dayOffset = hari ke-N dalam bulan (1-based)
  // Dirancang agar mencakup semua hari dalam seminggu (DOW 0-6)
  // Bulan referensi: Januari 2025 (Rabu=1, Kamis=2, Jumat=3, Sabtu=4,
  //   Minggu=5, Senin=6, Selasa=7, Rabu=8, ...)
  const templates: Array<{
    day:    number;
    type:   'BUY' | 'SELL';
    profit: number;
    lot:    number;
    symbol: string;
    r:      number;
    openH:  number;
    closeH: number;
  }> = [
    // Hari 1  (akan jatuh di berbagai DOW tergantung bulan)
    { day:  1, type: 'BUY',  profit:  198.00, lot: 0.10, symbol: 'XAUUSDc',  r:  2.5, openH:  9, closeH: 11 },
    { day:  2, type: 'SELL', profit: -45.00,  lot: 0.05, symbol: 'EURUSDc',  r: -1.0, openH: 10, closeH: 11 },
    { day:  3, type: 'BUY',  profit:  312.50, lot: 0.15, symbol: 'XAUUSDc',  r:  3.1, openH:  8, closeH: 12 },
    { day:  4, type: 'SELL', profit: -88.00,  lot: 0.10, symbol: 'GBPUSDc',  r: -1.0, openH: 14, closeH: 15 },
    { day:  5, type: 'BUY',  profit:  124.00, lot: 0.08, symbol: 'XAUUSDc',  r:  1.6, openH:  7, closeH:  9 },
    { day:  6, type: 'BUY',  profit:   76.50, lot: 0.05, symbol: 'NAS100c',  r:  0.9, openH: 15, closeH: 17 },
    { day:  7, type: 'SELL', profit: -120.00, lot: 0.12, symbol: 'XAUUSDc',  r: -1.0, openH:  9, closeH: 10 },
    { day:  8, type: 'BUY',  profit:  245.00, lot: 0.10, symbol: 'XAUUSDc',  r:  2.8, openH: 11, closeH: 15 },
    { day:  9, type: 'BUY',  profit:   55.00, lot: 0.05, symbol: 'GBPUSDc',  r:  0.7, openH:  8, closeH:  9 },
    { day: 10, type: 'SELL', profit: -65.00,  lot: 0.07, symbol: 'EURUSDc',  r: -1.0, openH: 13, closeH: 14 },
    { day: 11, type: 'BUY',  profit:  410.00, lot: 0.20, symbol: 'XAUUSDc',  r:  4.1, openH:  7, closeH: 13 },
    { day: 12, type: 'SELL', profit:  180.00, lot: 0.10, symbol: 'NAS100c',  r:  2.0, openH: 10, closeH: 12 },
    { day: 13, type: 'BUY',  profit:  -95.00, lot: 0.08, symbol: 'GBPUSDc',  r: -1.0, openH:  9, closeH: 10 },
    { day: 14, type: 'BUY',  profit:  290.00, lot: 0.12, symbol: 'XAUUSDc',  r:  3.0, openH: 11, closeH: 16 },
    { day: 15, type: 'SELL', profit: -40.00,  lot: 0.05, symbol: 'EURUSDc',  r: -0.5, openH: 13, closeH: 14 },
    { day: 16, type: 'BUY',  profit:  150.00, lot: 0.08, symbol: 'XAUUSDc',  r:  1.8, openH:  8, closeH: 11 },
    { day: 17, type: 'BUY',  profit:  220.00, lot: 0.10, symbol: 'NAS100c',  r:  2.2, openH: 14, closeH: 17 },
    { day: 18, type: 'SELL', profit: -75.00,  lot: 0.08, symbol: 'XAUUSDc',  r: -1.0, openH: 10, closeH: 11 },
    { day: 19, type: 'BUY',  profit:  185.00, lot: 0.09, symbol: 'GBPUSDc',  r:  2.1, openH:  9, closeH: 12 },
    { day: 20, type: 'SELL', profit: -55.00,  lot: 0.06, symbol: 'EURUSDc',  r: -1.0, openH: 13, closeH: 14 },
    { day: 21, type: 'BUY',  profit:  375.00, lot: 0.18, symbol: 'XAUUSDc',  r:  3.8, openH:  8, closeH: 14 },
    { day: 22, type: 'BUY',  profit:   92.00, lot: 0.07, symbol: 'NAS100c',  r:  1.1, openH: 15, closeH: 17 },
    { day: 23, type: 'SELL', profit: -110.00, lot: 0.11, symbol: 'XAUUSDc',  r: -1.0, openH:  9, closeH: 10 },
    { day: 24, type: 'BUY',  profit:  268.00, lot: 0.12, symbol: 'XAUUSDc',  r:  2.7, openH: 10, closeH: 15 },
    { day: 25, type: 'BUY',  profit:  -48.00, lot: 0.05, symbol: 'GBPUSDc',  r: -1.0, openH: 11, closeH: 12 },
    { day: 26, type: 'BUY',  profit:  320.00, lot: 0.15, symbol: 'XAUUSDc',  r:  3.2, openH:  8, closeH: 13 },
    { day: 27, type: 'SELL', profit: -60.00,  lot: 0.06, symbol: 'EURUSDc',  r: -1.0, openH: 14, closeH: 15 },
    { day: 28, type: 'BUY',  profit:  135.00, lot: 0.08, symbol: 'NAS100c',  r:  1.5, openH: 10, closeH: 13 },
  ];

  const SYMBOLS_OPEN: Record<string, number> = {
    XAUUSDc:  2650,
    EURUSDc:  1.0820,
    GBPUSDc:  1.2650,
    NAS100c:  17800,
  };

  for (let mi = 0; mi < 12; mi++) {
    const d     = new Date(now.getFullYear(), now.getMonth() - mi, 1);
    const year  = d.getFullYear();
    const month = d.getMonth() + 1;
    const daysInMonth = new Date(year, month, 0).getDate();

    templates
      .filter(t => t.day <= daysInMonth)
      .forEach((r, idx) => {
        const openDt  = new Date(year, month - 1, r.day, r.openH,  0, 0);
        const closeDt = new Date(year, month - 1, r.day, r.closeH, 30, 0);

        // Skip weekend for FX (EURUSDc, GBPUSDc) — keep XAU & NAS
        const dow = openDt.getDay(); // 0=Sun, 6=Sat
        const isFX = r.symbol === 'EURUSDc' || r.symbol === 'GBPUSDc';
        if (isFX && (dow === 0 || dow === 6)) return;

        const baseOpen = SYMBOLS_OPEN[r.symbol] ?? 100;
        const openP    = baseOpen + (idx * 0.37) % (baseOpen * 0.005);
        const priceDiff = r.type === 'BUY' ? 1 : -1;
        const closeP   = openP + priceDiff * Math.abs(r.profit) / (r.lot * 100);

        all.push({
          id:          id,
          ticket:      100000 + id,
          symbol:      r.symbol,
          type:        r.type,
          lot:         r.lot,
          open_time:   openDt.toISOString(),
          close_time:  closeDt.toISOString(),
          open_price:  parseFloat(openP.toFixed(r.symbol.includes('XAU') || r.symbol.includes('NAS') ? 2 : 5)),
          close_price: parseFloat(closeP.toFixed(r.symbol.includes('XAU') || r.symbol.includes('NAS') ? 2 : 5)),
          profit:      r.profit,
          commission:  -1.50,
          swap:        idx % 5 === 0 ? -0.80 : 0,
          pips:        parseFloat((Math.abs(r.profit) / (r.lot * 10)).toFixed(1)),
          risk_pct:    1.0,
          r_multiple:  r.r,
          setup:       ['Supply & Demand', 'Break of Structure', 'Liquidity Sweep', 'FVG Retest'][idx % 4],
          session:     (['Asia', 'London', 'NY'] as const)[idx % 3],
          note:        null,
          tags:        [],
        });
        id++;
      });
  }

  return all;
}
