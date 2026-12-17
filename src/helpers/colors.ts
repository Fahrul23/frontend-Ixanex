/** Shared color tokens and color-picker helpers */

export const COLORS = {
  bg:       '#0d1117',
  card:     '#141d2e',
  border:   '#1e2d45',
  border2:  '#1a2235',
  textMain: '#e2e8f0',
  textSub:  '#8899bb',
  textDim:  '#4b5a7a',
  green:    '#34d399',
  red:      '#f87171',
  amber:    '#fbbf24',
  blue:     '#2563eb',
} as const;

/** Returns green/red/neutral based on sign */
export function colorOfValue(val: number, invert = false): string {
  if (val === 0) return COLORS.textMain;
  const pos = val > 0;
  if (invert) return pos ? COLORS.red : COLORS.green;
  return pos ? COLORS.green : COLORS.red;
}
