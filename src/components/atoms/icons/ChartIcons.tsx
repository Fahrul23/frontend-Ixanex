/**
 * Chart / metric / trading icons — used in Analytics, Live, Dashboard sections
 */
import { IconProps } from './types';

const base = (size = 16) => ({
  width: size, height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

/** Bar chart (logo / analytics) */
export const IcoBarChart = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6"  y1="20" x2="6"  y2="14"/>
    <polyline points="2 20 22 20"/>
  </svg>
);

/** Trending up — net P&L positive, avg win, TWR up */
export const IcoTrendUp = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
    <polyline points="16 7 22 7 22 13"/>
  </svg>
);

/** Trending down — avg loss */
export const IcoTrendDown = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/>
    <polyline points="16 17 22 17 22 11"/>
  </svg>
);

/** Pulse / ECG — Sharpe, Sortino, live signal */
export const IcoPulse = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

/** Dollar sign — net P&L, profit factor */
export const IcoDollar = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <line x1="12" y1="1" x2="12" y2="23"/>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
  </svg>
);

/** Column bars (vertical) — avg R, bar chart section */
export const IcoColumnBars = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6"  y1="20" x2="6"  y2="14"/>
  </svg>
);

/** Clock — open duration, win rate */
export const IcoClock = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

/** List rows — trade count, journal rows */
export const IcoListRows = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <line x1="8"  y1="6"  x2="21" y2="6"/>
    <line x1="8"  y1="12" x2="21" y2="12"/>
    <line x1="8"  y1="18" x2="21" y2="18"/>
    <line x1="3"  y1="6"  x2="3.01" y2="6"/>
    <line x1="3"  y1="12" x2="3.01" y2="12"/>
    <line x1="3"  y1="18" x2="3.01" y2="18"/>
  </svg>
);

/** Smooth wave up — Sharpe curve */
export const IcoWaveUp = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M2 20 Q6 4 12 12 Q18 20 22 4"/>
  </svg>
);

/** Smooth wave down — Sortino curve */
export const IcoWaveDown = ({ size = 16 }: IconProps) => (
  <svg {...base(size)}>
    <path d="M2 20 Q6 10 12 12 Q18 14 22 4"/>
  </svg>
);
