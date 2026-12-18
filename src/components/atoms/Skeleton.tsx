/**
 * Skeleton loading components
 * Dipakai di semua halaman sebagai pengganti spinner.
 */

import { CSSProperties } from 'react';

// ── Base pulse block ─────────────────────────────────────────────────────────

interface SkeletonProps {
  width?:  string | number;
  height?: string | number;
  radius?: string | number;
  style?:  CSSProperties;
}

export function Skeleton({ width = '100%', height = 16, radius = 8, style }: SkeletonProps) {
  return (
    <div style={{
      width,
      height,
      borderRadius: radius,
      background: 'linear-gradient(90deg, #1a2235 25%, #232f47 50%, #1a2235 75%)',
      backgroundSize: '400% 100%',
      animation: 'skeleton-shimmer 1.4s ease infinite',
      flexShrink: 0,
      ...style,
    }} />
  );
}

// ── Stat card skeleton ───────────────────────────────────────────────────────

export function SkeletonStatCard() {
  return (
    <div style={{
      flex: 1, minWidth: 140,
      padding: '16px 20px',
      borderRadius: 14,
      backgroundColor: '#111827',
      border: '1px solid #1e2d45',
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <Skeleton width={80} height={11} />
      <Skeleton width={120} height={24} radius={6} />
      <Skeleton width={90} height={10} />
    </div>
  );
}

// ── Table row skeleton ───────────────────────────────────────────────────────

export function SkeletonTableRow({ cols = 8 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{ padding: '10px 12px' }}>
          <Skeleton height={13} width={i === 0 ? 70 : i === 1 ? 90 : 60} />
        </td>
      ))}
    </tr>
  );
}

// ── Calendar cell skeleton ───────────────────────────────────────────────────

export function SkeletonCalendarCell() {
  return (
    <div style={{
      borderRadius: 10,
      padding: '8px 10px',
      minHeight: 80,
      backgroundColor: '#111827',
      border: '1px solid #1a2235',
      display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <Skeleton width={20} height={11} />
      <Skeleton width='80%' height={13} />
      <Skeleton width='55%' height={10} />
    </div>
  );
}

// ── Live page skeletons ──────────────────────────────────────────────────────

export function SkeletonLiveStats() {
  return (
    <div style={{ display: 'flex', gap: 12 }}>
      {Array.from({ length: 5 }).map((_, i) => <SkeletonStatCard key={i} />)}
    </div>
  );
}

export function SkeletonPositionsTable() {
  return (
    <div style={{
      borderRadius: 14, border: '1px solid #1e2d45',
      backgroundColor: '#111827', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid #1e2d45', display: 'flex', gap: 8 }}>
        <Skeleton width={100} height={13} />
      </div>
      {/* Rows */}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonTableRow key={i} cols={9} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Analytics skeletons ──────────────────────────────────────────────────────

export function SkeletonMetricsGrid() {
  // Use a simple 1–3 column skeleton; CSS grid handles responsive display
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 16 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{
          padding: '18px 20px', borderRadius: 14,
          backgroundColor: '#111827', border: '1px solid #1e2d45',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <Skeleton width={90} height={11} />
          <Skeleton width={130} height={28} radius={6} />
          <Skeleton width={70} height={10} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonAdvancedMetrics() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} style={{
          padding: '14px 16px', borderRadius: 12,
          backgroundColor: '#111827', border: '1px solid #1e2d45',
          display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          <Skeleton width={70} height={10} />
          <Skeleton width={90} height={22} radius={5} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonAssetDayPanel() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      {[0, 1].map(i => (
        <div key={i} style={{
          borderRadius: 14, border: '1px solid #1e2d45',
          backgroundColor: '#111827', padding: '16px',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <Skeleton width={120} height={13} />
          {Array.from({ length: 4 }).map((_, j) => (
            <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Skeleton width={60} height={12} />
              <Skeleton height={12} />
              <Skeleton width={50} height={12} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── Dashboard / Calendar skeleton ───────────────────────────────────────────

export function SkeletonCalendarGrid() {
  return (
    <div>
      {/* Summary bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        {Array.from({ length: 4 }).map((_, i) => <SkeletonStatCard key={i} />)}
      </div>
      {/* Day-of-week headers — hidden on small screens, shown on larger */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 6 }}>
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(d => (
          <div key={d} style={{ textAlign: 'center', padding: '4px 0' }}>
            <Skeleton width={28} height={10} style={{ margin: '0 auto' }} />
          </div>
        ))}
      </div>
      {/* 5 weeks × 7 days or mobile list */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 6 }}>
        {Array.from({ length: 35 }).map((_, i) => <SkeletonCalendarCell key={i} />)}
      </div>
    </div>
  );
}

// ── Journal / Table skeleton ─────────────────────────────────────────────────

export function SkeletonJournalTable() {
  return (
    <div style={{
      borderRadius: 14, border: '1px solid #1e2d45',
      backgroundColor: '#111827', overflow: 'hidden',
    }}>
      {/* Filter bar skeleton */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #1e2d45', display: 'flex', gap: 8 }}>
        <Skeleton width={160} height={32} radius={8} />
        <Skeleton width={120} height={32} radius={8} />
        <Skeleton width={120} height={32} radius={8} />
        <Skeleton width={80} height={32} radius={8} style={{ marginLeft: 'auto' }} />
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        {/* Head */}
        <thead>
          <tr style={{ borderBottom: '1px solid #1e2d45' }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <th key={i} style={{ padding: '10px 12px', textAlign: 'left' }}>
                <Skeleton width={i === 0 ? 60 : 50} height={11} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonTableRow key={i} cols={8} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Global CSS injected once ─────────────────────────────────────────────────
// Tambahkan ke index.css atau inject via style tag di sini

const SKELETON_CSS = `
@keyframes skeleton-shimmer {
  0%   { background-position: 100% 0; }
  100% { background-position: -100% 0; }
}
`;

let injected = false;
export function injectSkeletonStyles() {
  if (injected || typeof document === 'undefined') return;
  const style = document.createElement('style');
  style.textContent = SKELETON_CSS;
  document.head.appendChild(style);
  injected = true;
}
