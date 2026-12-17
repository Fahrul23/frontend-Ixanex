/** Trade-domain helpers */

import { TradeRecord } from '../hooks/useTrades';

/** Strip trailing 'c' from broker symbol (XAUUSDc → XAUUSD) */
export function normalizeSymbol(sym: string): string {
  return sym.replace(/c$/, '');
}

/** Classify symbol into market category */
export function marketOf(sym: string): string {
  const s = sym.toUpperCase();
  if (s.includes('XAU') || s.includes('XAG')) return 'Metal';
  if (s.includes('NAS') || s.includes('SPX') || s.includes('DJ')) return 'Index';
  if (s.includes('BTC') || s.includes('ETH')) return 'Crypto';
  return 'Forex';
}

/** Export trades array to CSV and trigger download */
export function exportTradesToCSV(trades: TradeRecord[], filename?: string): void {
  const headers = ['Waktu','Aset','Market','Tipe','Entry','Exit','Lot','P/L','Net P/L','Komisi','Swap','R Multiple','Setup','Session'];
  const rows = trades.map(t => [
    t.close_time, normalizeSymbol(t.symbol), marketOf(t.symbol), t.type,
    t.open_price, t.close_price, t.lot, t.profit, t.profit,
    t.commission, t.swap, t.r_multiple ?? '', t.setup ?? '', t.session ?? '',
  ]);
  const csv = [headers, ...rows]
    .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = filename ?? `jurnal-trading-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
