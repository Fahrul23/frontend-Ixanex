/** Shared formatting helpers */

/** $1.234,56 with optional + sign */
export function fmtMoney(val: number, plus = false): string {
  if (val === 0) return '$0,00';
  // Build "1.234,56": insert '.' as thousands sep, then swap decimal '.' → ','
  const abs = Math.abs(val)
    .toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, '_TSEP_')  // placeholder to avoid dot collision
    .replace('.', ',')
    .replace(/_TSEP_/g, '.');
  const sign = val > 0 ? (plus ? '+' : '') : '-';
  return `${sign}$${abs}`;
}

/** $1.234,56 — no sign */
export function fmtMoneyPlain(val: number): string {
  const abs = Math.abs(val)
    .toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, '_TSEP_')
    .replace('.', ',')
    .replace(/_TSEP_/g, '.');
  return `$${abs}`;
}

/** 100.0% — from 0-1 ratio */
export function fmtPct(ratio: number, plus = false): string {
  const pct = ratio * 100;
  const s = plus && pct > 0 ? '+' : pct < 0 ? '-' : '';
  return `${s}${Math.abs(pct).toFixed(1)}%`;
}

/** +2.50% — from raw percent value (not ratio) */
export function fmtPctRaw(val: number, plus = false): string {
  const s = plus && val > 0 ? '+' : val < 0 ? '-' : '';
  return `${s}${Math.abs(val).toFixed(2)}%`;
}

/** Price with 2 decimals */
export function fmtPrice(val: number): string {
  return val.toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, '_TSEP_')
    .replace('.', ',')
    .replace(/_TSEP_/g, '.');
}

/** Lot with 2 decimals */
export function fmtLot(val: number): string {
  return val.toFixed(2);
}

/** hh:mm:ss duration from ISO open_time to nowMs */
export function fmtDuration(openIso: string, nowMs: number): string {
  const diff = Math.max(0, nowMs - new Date(openIso).getTime());
  const s = Math.floor(diff / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return [h, m, sec].map(n => String(n).padStart(2, '0')).join(':');
}

/** "02 Jan 2025 09:30" */
export function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  const mon = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
  return `${pad(d.getDate())} ${mon[d.getMonth()]} ${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** WIB formatted date (kept for backward compat with old components) */
export function formatWIB(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit', month: 'short',
      hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(new Date(isoString));
  } catch { return isoString; }
}

export function formatUSC(value: number, showPlus = false): string {
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(Math.abs(value));
  if (value > 0 && showPlus) return `+${formatted}`;
  if (value < 0) return `-${formatted}`;
  return formatted;
}

export function formatPct(value: number, showPlus = false): string {
  const abs = Math.abs(value).toFixed(2);
  if (value > 0 && showPlus) return `+${abs}%`;
  if (value < 0) return `-${abs}%`;
  return `${abs}%`;
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(value);
}

export function formatLot(value: number): string { return value.toFixed(2); }

export function uscToUsd(usc: number): string { return `≈ $${(usc / 100).toFixed(2)}`; }

export function calcDuration(openTimeIso: string, nowMs: number): string {
  return fmtDuration(openTimeIso, nowMs);
}
