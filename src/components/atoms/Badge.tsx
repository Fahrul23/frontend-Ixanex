import React from 'react';
import { COLORS } from '../../helpers/colors';

/** Direction badge: BUY (green) | SELL (red) */
export function DirectionBadge({ type }: { type: 'BUY' | 'SELL' }) {
  const isBuy = type === 'BUY';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minWidth: '40px', padding: '2px 8px', borderRadius: '6px',
      fontSize: '11px', fontWeight: 700,
      backgroundColor: isBuy ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)',
      color: isBuy ? COLORS.green : COLORS.red,
    }}>
      {isBuy ? 'BUY' : 'SELL'}
    </span>
  );
}

/** Market category badge */
export function MarketBadge({ market }: { market: string }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      padding: '2px 8px', borderRadius: '6px',
      fontSize: '11px', fontWeight: 600,
      backgroundColor: 'rgba(99,116,255,0.15)', color: '#818cf8',
      minWidth: '44px',
    }}>
      {market}
    </span>
  );
}

/** Module/strategy name pill — fallback ke comment jika module_name kosong */
export function ModulePill({ name, comment }: { name: string; comment?: string }) {
  // Kalau module_name kosong atau format MAGIC_xxxxx (belum terdaftar di module_map),
  // pakai comment dari EA sebagai label
  const display = (!name || name.startsWith('MAGIC_')) && comment
    ? comment
    : name || '—';

  return (
    <span style={{
      display: 'inline-block', padding: '2px 8px', borderRadius: '6px',
      fontSize: '10px', fontWeight: 600,
      backgroundColor: 'rgba(37,99,235,0.15)', color: '#60a5fa',
      whiteSpace: 'nowrap',
    }}>
      {display}
    </span>
  );
}

/** Connection status pill with animated dot */
export function StatusPill({ status }: { status: 'LIVE' | 'STALE' | 'OFFLINE' }) {
  const cfg = {
    LIVE:    { bg: 'rgba(52,211,153,0.12)',  color: '#34d399', label: 'LIVE'    },
    STALE:   { bg: 'rgba(251,191,36,0.12)',  color: '#fbbf24', label: 'STALE'   },
    OFFLINE: { bg: 'rgba(248,113,113,0.12)', color: '#f87171', label: 'OFFLINE' },
  }[status];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      backgroundColor: cfg.bg, color: cfg.color,
      borderRadius: '20px', padding: '3px 10px',
      fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em',
    }}>
      <span style={{
        width: '6px', height: '6px', borderRadius: '50%',
        backgroundColor: cfg.color,
        boxShadow: status === 'LIVE' ? `0 0 6px ${cfg.color}` : 'none',
      }} />
      {cfg.label}
    </span>
  );
}

/** Position-locked indicator */
export function LockedIcon({ locked }: { locked: boolean }) {
  return locked
    ? <span style={{ color: '#34d399', fontSize: '14px' }}>🔒</span>
    : <span style={{ color: '#4b5a7a' }}>—</span>;
}
