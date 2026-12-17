import React from 'react';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?:    'sm' | 'md';
  leftIcon?: React.ReactNode;
}

export function Button({ variant = 'secondary', size = 'md', leftIcon, children, style, onMouseEnter, onMouseLeave, ...rest }: Props) {
  const base: React.CSSProperties = {
    display:        'inline-flex',
    alignItems:     'center',
    gap:            '6px',
    borderRadius:   '8px',
    fontWeight:     600,
    cursor:         rest.disabled ? 'not-allowed' : 'pointer',
    transition:     'background-color 0.2s, color 0.2s',
    border:         'none',
    fontSize:       size === 'sm' ? '12px' : '13px',
    padding:        size === 'sm' ? '6px 12px' : '8px 16px',
  };

  const variants: Record<string, React.CSSProperties> = {
    primary:   { backgroundColor: '#2563eb', color: '#fff' },
    secondary: { backgroundColor: '#141d2e', color: '#8899bb', border: '1px solid #1e2d45' },
    ghost:     { backgroundColor: 'transparent', color: '#8899bb' },
  };

  return (
    <button
      style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={e => {
        if (variant === 'primary') (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1d4ed8';
        else (e.currentTarget as HTMLButtonElement).style.color = '#e2e8f0';
        onMouseEnter?.(e);
      }}
      onMouseLeave={e => {
        if (variant === 'primary') (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2563eb';
        else (e.currentTarget as HTMLButtonElement).style.color = '#8899bb';
        onMouseLeave?.(e);
      }}
      {...rest}
    >
      {leftIcon}
      {children}
    </button>
  );
}
