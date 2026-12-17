import React from 'react';

interface Props {
  breadcrumb?: string;
  title:       string;
  subtitle?:   string;
  actions?:    React.ReactNode;
  icon?:       React.ReactNode;
}

export function PageHeader({ breadcrumb, title, subtitle, actions, icon }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
      <div>
        {breadcrumb && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            {icon}
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#6b7a99', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
              {breadcrumb}
            </span>
          </div>
        )}
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#e2e8f0', margin: 0 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: '13px', color: '#8899bb', marginTop: '4px' }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>{actions}</div>}
    </div>
  );
}
