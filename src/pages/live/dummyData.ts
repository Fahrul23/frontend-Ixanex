/**
 * Dummy data factory — dipakai saat server offline.
 */

import { LiveData, Position, ClosedTrade } from '../../hooks/useLive';

export function buildDummyData(): LiveData {
  const now = new Date();
  const isoAgo = (mins: number) => new Date(now.getTime() - mins * 60 * 1000).toISOString();

  const positions: Position[] = [
    {
      ticket: 1001, magic: 101, module_name: 'XAUUSD-M15', symbol: 'XAUUSDc', type: 'BUY',
      lot: 0.10, open_time: isoAgo(47), open_price: 2648.50,
      price_now: 2651.80, sl: 2641.00, tp: 2662.00,
      locked: false, profit: 33.00, swap: 0, commission: -1.50, comment: '',
    },
    {
      ticket: 1002, magic: 102, module_name: 'XAUUSD-H1', symbol: 'XAUUSDc', type: 'SELL',
      lot: 0.05, open_time: isoAgo(132), open_price: 2655.20,
      price_now: 2651.80, sl: 2662.00, tp: 2638.00,
      locked: false, profit: 17.00, swap: 0, commission: -0.75, comment: '',
    },
    {
      ticket: 1003, magic: 103, module_name: 'EURUSD-H4', symbol: 'EURUSDc', type: 'BUY',
      lot: 0.20, open_time: isoAgo(310), open_price: 1.08420,
      price_now: 1.08190, sl: 1.07900, tp: 1.09100,
      locked: false, profit: -46.00, swap: -0.80, commission: -3.00, comment: '',
    },
    {
      ticket: 1004, magic: 101, module_name: 'XAUUSD-M15', symbol: 'XAUUSDc', type: 'BUY',
      lot: 0.08, open_time: isoAgo(18), open_price: 2650.10,
      price_now: 2651.80, sl: 2645.00, tp: 2660.00,
      locked: false, profit: 13.60, swap: 0, commission: -1.20, comment: '',
    },
    {
      ticket: 1005, magic: 104, module_name: 'NAS100-M30', symbol: 'NAS100c', type: 'SELL',
      lot: 0.05, open_time: isoAgo(85), open_price: 17920.0,
      price_now: 17885.0, sl: 17960.0, tp: 17820.0,
      locked: true, profit: 17.50, swap: 0, commission: -0.75, comment: '',
    },
  ];

  const recentClosed: ClosedTrade[] = [
    { position_id: 991, magic: 101, module_name: 'XAUUSD-M15', type: 'BUY',  profit:  124.00, close_time: isoAgo(25),  close_reason: 'tp' },
    { position_id: 992, magic: 102, module_name: 'XAUUSD-H1',  type: 'SELL', profit:  -45.00, close_time: isoAgo(60),  close_reason: 'sl' },
    { position_id: 993, magic: 103, module_name: 'EURUSD-H4',  type: 'BUY',  profit:   76.50, close_time: isoAgo(120), close_reason: 'tp' },
    { position_id: 994, magic: 104, module_name: 'NAS100-M30', type: 'SELL', profit:  -28.00, close_time: isoAgo(200), close_reason: 'sl' },
    { position_id: 995, magic: 101, module_name: 'XAUUSD-M15', type: 'BUY',  profit:  198.00, close_time: isoAgo(300), close_reason: 'tp' },
  ];

  return {
    status: 'OFFLINE',
    received_at: null,
    account: {
      alias: 'Demo Account',
      currency: 'USD',
      symbol: 'XAUUSDc',
      balance:      10_198.00,
      equity:       10_232.60,
      margin:          620.00,
      free_margin:   9_612.60,
      margin_level:  1650.42,
      peak_balance:  10_410.00,
      ea_version: '2.4.1',
    },
    guards: {
      ddt_enabled:      true,
      ddt_factor:       1,
      ddt_dd_pct:       2.1,
      cap_max_same_dir: 3,
      cap_buy_open:     2,
      cap_sell_open:    1,
      daily_loss_pct:  -0.3,
      monthly_loss_pct: 2.8,
      kill_switch:      false,
    },
    market: { bid: 2651.75, ask: 2651.80, spread_points: 5 },
    positions,
    recentClosed,
  };
}
