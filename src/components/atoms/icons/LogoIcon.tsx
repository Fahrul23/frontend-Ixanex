/** PTrack app logo — vertical bar chart */
import { IconProps } from './types';

export const LogoIcon = ({ size = 18, color = '#fff' }: IconProps) => (
  <svg
    width={size} height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2.5"
    strokeLinecap="round"
  >
    <line x1="4"  y1="20" x2="4"  y2="12"/>
    <line x1="10" y1="20" x2="10" y2="4"/>
    <line x1="16" y1="20" x2="16" y2="8"/>
    <line x1="22" y1="20" x2="22" y2="14"/>
  </svg>
);
