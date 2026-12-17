import React from 'react';

interface Props {
  children:  React.ReactNode;
  className?: string;
  style?:    React.CSSProperties;
  padding?:  string;
}

export function Card({ children, className = '', style, padding = '20px' }: Props) {
  return (
    <div
      className={className}
      style={{
        backgroundColor: '#141d2e',
        border:          '1px solid #1e2d45',
        borderRadius:    '16px',
        padding,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Stat card: label + big value + optional sub-text */
export function StatCard({ label, value, valueColor, sub }: {
  label: string; value: React.ReactNode; valueColor?: string; sub?: string;
}) {
  return (
    <Card style={{ flex: 1, minWidth: 0 }} padding="16px 20px">
      <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7a99', letterSpacing: '0.07em', textTransform: 'uppercase', margin: 0 }}>
        {label}
      </p>
      <p style={{ fontSize: '22px', fontWeight: 700, color: valueColor ?? '#e2e8f0', fontVariantNumeric: 'tabular-nums', lineHeight: 1.2, margin: '4px 0 0' }}>
        {value}
      </p>
      {sub && <p style={{ fontSize: '11px', color: '#8899bb', margin: '3px 0 0' }}>{sub}</p>}
    </Card>
  );
}

/** Metric card for Analytics: icon + title + big value + note */
export function MetricCard({ icon, title, value, sub, note }: {
  icon: React.ReactNode; title: string; value: React.ReactNode;
  sub?: React.ReactNode; note?: string;
}) {
  return (
    <Card style={{ minHeight: '130px', display: 'flex', flexDirection: 'column', gap: '4px' }} padding="20px">
      <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#1a2744', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px' }}>
        {icon}
      </div>
      <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7a99', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>{title}</p>
      <div style={{ fontSize: '28px', fontWeight: 700, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      {sub  && <div style={{ fontSize: '12px', color: '#6b7a99', marginTop: '2px' }}>{sub}</div>}
      {note && <div style={{ fontSize: '11px', color: '#4b5a7a', marginTop: 'auto', paddingTop: '8px' }}>{note}</div>}
    </Card>
  );
}
