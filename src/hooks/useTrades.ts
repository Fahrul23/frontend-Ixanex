/**
 * Hook untuk data trade journal / history dari server
 * Digunakan oleh DashboardPage (Kalender Trading)
 */

import { useEffect, useState, useCallback } from 'react';

export interface TradeRecord {
  id:           number;
  ticket:       number;
  symbol:       string;
  type:         'BUY' | 'SELL';
  lot:          number;
  open_time:    string;   // ISO string
  close_time:   string;   // ISO string
  open_price:   number;
  close_price:  number;
  profit:       number;   // net P&L setelah komisi & swap
  commission:   number;
  swap:         number;
  pips:         number;
  risk_pct:     number | null;  // % risiko awal (jika ada)
  r_multiple:   number | null;  // R multiple (profit / risk)
  setup:        string | null;  // nama setup/strategi
  session:      string | null;  // 'Asia' | 'London' | 'NY'
  note:         string | null;
  tags:         string[];
}

export interface DailyStats {
  date:    string;  // 'YYYY-MM-DD'
  trades:  number;
  wins:    number;
  losses:  number;
  netPnl:  number;
  volume:  number;
}

export interface MonthlyStats {
  year:          number;
  month:         number;  // 1-12
  trades:        number;
  wins:          number;
  losses:        number;
  breakeven:     number;
  netPnl:        number;
  winRate:       number | null;
  profitFactor:  number | null;
  expectancy:    number | null;
  avgWin:        number | null;
  avgLoss:       number | null;
  returnTwr:     number | null;
  maxDrawdown:   number | null;
  avgR:          number | null;
  payoffRatio:   number | null;
  balance:       number;
  equity:        number;
  deposit:       number;
  withdrawal:    number;
  commission:    number;
  swap:          number;
  sharpeRatio:   number | null;
  sortinoRatio:  number | null;
  dailyStats:    DailyStats[];
}

interface TradesState {
  loading:  boolean;
  error:    string | null;
  monthly:  MonthlyStats | null;
  trades:   TradeRecord[];
}

import { API_BASE } from '../config/api';
const BASE_URL = `${API_BASE}/trades`;

export function useTrades(year: number, month: number) {
  const [state, setState] = useState<TradesState>({
    loading: true,
    error: null,
    monthly: null,
    trades: [],
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const token = localStorage.getItem('ptrack_token');
      const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

      const [monthlyRes, tradesRes] = await Promise.all([
        fetch(`${BASE_URL}/monthly?year=${year}&month=${month}`, { headers }),
        fetch(`${BASE_URL}/list?year=${year}&month=${month}`, { headers }),
      ]);

      const monthly: MonthlyStats = monthlyRes.ok
        ? await monthlyRes.json()
        : buildDummyMonthly(year, month);

      const trades: TradeRecord[] = tradesRes.ok
        ? await tradesRes.json()
        : buildDummyTrades(year, month);

      setState({ loading: false, error: null, monthly, trades });
    } catch (_err) {
      setState({
        loading: false,
        error: null,
        monthly: buildDummyMonthly(year, month),
        trades: buildDummyTrades(year, month),
      });
    }
  }, [year, month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

function buildEmptyMonthly(year: number, month: number): MonthlyStats {
  return {
    year, month,
    trades: 0, wins: 0, losses: 0, breakeven: 0,
    netPnl: 0,
    winRate: null, profitFactor: null, expectancy: null,
    avgWin: null, avgLoss: null, returnTwr: null,
    maxDrawdown: null, avgR: null, payoffRatio: null,
    balance: 0, equity: 0, deposit: 0, withdrawal: 0,
    commission: 0, swap: 0,
    sharpeRatio: null, sortinoRatio: null,
    dailyStats: [],
  };
}

// ─────────────────────────────────────────────
// DUMMY DATA — dipakai kalau API belum tersedia
// ─────────────────────────────────────────────

function buildDummyTrades(year: number, month: number): TradeRecord[] {
  const pad  = (n: number) => String(n).padStart(2, '0');
  const base = `${year}-${pad(month)}`;

  const raw: Array<{
    day: number; type: 'BUY' | 'SELL'; profit: number;
    openH: number; closeH: number; lot: number; symbol: string;
    rMultiple: number;
  }> = [
    { day: 1,  type: 'BUY',  profit:  198.00, openH: 9,  closeH: 11, lot: 0.10, symbol: 'XAUUSDc', rMultiple:  2.5 },
    { day: 1,  type: 'SELL', profit:  -45.00, openH: 13, closeH: 14, lot: 0.05, symbol: 'XAUUSDc', rMultiple: -1.0 },
    { day: 8,  type: 'BUY',  profit:  312.50, openH: 8,  closeH: 12, lot: 0.15, symbol: 'XAUUSDc', rMultiple:  3.1 },
    { day: 9,  type: 'SELL', profit:  -88.00, openH: 10, closeH: 11, lot: 0.10, symbol: 'EURUSDc', rMultiple: -1.0 },
    { day: 11, type: 'BUY',  profit:  124.00, openH: 7,  closeH: 9,  lot: 0.08, symbol: 'XAUUSDc', rMultiple:  1.6 },
    { day: 12, type: 'BUY',  profit:   76.50, openH: 14, closeH: 16, lot: 0.05, symbol: 'EURUSDc', rMultiple:  0.9 },
    { day: 15, type: 'SELL', profit: -120.00, openH: 9,  closeH: 10, lot: 0.12, symbol: 'XAUUSDc', rMultiple: -1.0 },
    { day: 16, type: 'BUY',  profit:  245.00, openH: 11, closeH: 15, lot: 0.10, symbol: 'XAUUSDc', rMultiple:  2.8 },
    { day: 17, type: 'BUY',  profit:   55.00, openH: 8,  closeH: 9,  lot: 0.05, symbol: 'GBPUSDc', rMultiple:  0.7 },
    { day: 19, type: 'SELL', profit:  -65.00, openH: 13, closeH: 14, lot: 0.07, symbol: 'EURUSDc', rMultiple: -1.0 },
    { day: 22, type: 'BUY',  profit:  410.00, openH: 7,  closeH: 13, lot: 0.20, symbol: 'XAUUSDc', rMultiple:  4.1 },
    { day: 23, type: 'SELL', profit:  180.00, openH: 10, closeH: 12, lot: 0.10, symbol: 'XAUUSDc', rMultiple:  2.0 },
    { day: 24, type: 'BUY',  profit:  -95.00, openH: 9,  closeH: 10, lot: 0.08, symbol: 'GBPUSDc', rMultiple: -1.0 },
    { day: 26, type: 'BUY',  profit:  290.00, openH: 11, closeH: 16, lot: 0.12, symbol: 'XAUUSDc', rMultiple:  3.0 },
    { day: 29, type: 'BUY',  profit:  150.00, openH: 8,  closeH: 11, lot: 0.08, symbol: 'XAUUSDc', rMultiple:  1.8 },
    { day: 30, type: 'SELL', profit:  -40.00, openH: 13, closeH: 14, lot: 0.05, symbol: 'EURUSDc', rMultiple: -0.5 },
  ];

  const daysInMonth = new Date(year, month, 0).getDate();

  return raw
    .filter(r => r.day <= daysInMonth)
    .map((r, idx) => {
      const openDt  = new Date(year, month - 1, r.day, r.openH,  0, 0);
      const closeDt = new Date(year, month - 1, r.day, r.closeH, 30, 0);
      const openP   = r.symbol.includes('XAU') ? 2650 + (idx * 3.7) : 1.08 + (idx * 0.001);
      const closeP  = openP + (r.type === 'BUY' ? 1 : -1) * Math.abs(r.profit) / (r.lot * 100);

      return {
        id:          idx + 1,
        ticket:      100000 + idx,
        symbol:      r.symbol,
        type:        r.type,
        lot:         r.lot,
        open_time:   openDt.toISOString(),
        close_time:  closeDt.toISOString(),
        open_price:  parseFloat(openP.toFixed(2)),
        close_price: parseFloat(closeP.toFixed(2)),
        profit:      r.profit,
        commission:  -1.50,
        swap:        0,
        pips:        parseFloat((Math.abs(r.profit) / (r.lot * 10)).toFixed(1)),
        risk_pct:    1.0,
        r_multiple:  r.rMultiple,
        setup:       ['Supply & Demand', 'Break of Structure', 'Liquidity Sweep'][idx % 3],
        session:     (['Asia', 'London', 'NY'] as const)[idx % 3],
        note:        null,
        tags:        [],
      } satisfies TradeRecord;
    });
}

function buildDummyMonthly(year: number, month: number): MonthlyStats {
  const trades = buildDummyTrades(year, month);

  if (trades.length === 0) return buildEmptyMonthly(year, month);

  const wins       = trades.filter(t => t.profit > 0);
  const losses     = trades.filter(t => t.profit < 0);
  const netPnl     = trades.reduce((s, t) => s + t.profit, 0);
  const winRate    = wins.length / trades.length;
  const avgWin     = wins.length   > 0 ? wins.reduce((s,   t) => s + t.profit, 0) / wins.length   : null;
  const avgLoss    = losses.length > 0 ? losses.reduce((s, t) => s + t.profit, 0) / losses.length  : null;
  const grossWin   = wins.reduce((s, t) => s + t.profit, 0);
  const grossLoss  = Math.abs(losses.reduce((s, t) => s + t.profit, 0));
  const pf         = grossLoss > 0 ? grossWin / grossLoss : null;
  const expectancy = avgWin !== null && avgLoss !== null
    ? winRate * avgWin + (1 - winRate) * avgLoss
    : null;
  const rVals  = trades.filter(t => t.r_multiple !== null).map(t => t.r_multiple as number);
  const avgR   = rVals.length > 0 ? rVals.reduce((s, v) => s + v, 0) / rVals.length : null;
  const payoff = avgWin !== null && avgLoss !== null && avgLoss !== 0
    ? Math.abs(avgWin / avgLoss) : null;
  const deposit = 10000;
  const balance = deposit + netPnl;

  // dailyStats dari trades
  const dayMap = new Map<string, DailyStats>();
  trades.forEach(t => {
    const date = t.close_time.slice(0, 10);
    const cur  = dayMap.get(date) ?? { date, trades: 0, wins: 0, losses: 0, netPnl: 0, volume: 0 };
    cur.trades++;
    if (t.profit > 0)       cur.wins++;
    else if (t.profit < 0)  cur.losses++;
    cur.netPnl  += t.profit;
    cur.volume  += t.lot;
    dayMap.set(date, cur);
  });

  const dailyStats = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  // max drawdown sederhana
  let peak = deposit, maxDD = 0, running = deposit;
  dailyStats.forEach(d => {
    running += d.netPnl;
    if (running > peak) peak = running;
    const dd = peak - running;
    if (dd > maxDD) maxDD = dd;
  });

  return {
    year, month,
    trades:       trades.length,
    wins:         wins.length,
    losses:       losses.length,
    breakeven:    0,
    netPnl,
    winRate,
    profitFactor: pf,
    expectancy,
    avgWin,
    avgLoss,
    returnTwr:    netPnl / deposit,
    maxDrawdown:  maxDD > 0 ? -maxDD : null,
    avgR,
    payoffRatio:  payoff,
    balance,
    equity:       balance,
    deposit,
    withdrawal:   0,
    commission:   trades.reduce((s, t) => s + t.commission, 0),
    swap:         0,
    sharpeRatio:  null,
    sortinoRatio: null,
    dailyStats,
  };
}
