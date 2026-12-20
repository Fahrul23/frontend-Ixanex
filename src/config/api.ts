/**
 * Konfigurasi API terpusat.
 *
 * - Dev  : Vite proxy /api -> http://localhost:3011
 * - Prod : Netlify _redirects /api/* -> https://backend-ixanex-production.up.railway.app/api/:splat
 *
 * Alias bisa di-override lewat query string URL:
 *   https://ixanex.netlify.app/live?alias=12345678
 */
export const API_BASE = '/api';

/**
 * Ambil alias aktif:
 * 1. Dari query string ?alias=... di URL
 * 2. Fallback ke localStorage (alias terakhir yang dipakai)
 * 3. Fallback ke 'default'
 */
export function getActiveAlias(): string {
  if (typeof window === 'undefined') return 'default';

  // 1. Query string
  const params = new URLSearchParams(window.location.search);
  const qAlias = params.get('alias');
  if (qAlias && qAlias.trim()) {
    // Simpan ke localStorage supaya persist saat navigasi antar halaman
    localStorage.setItem('ptrack_alias', qAlias.trim());
    return qAlias.trim();
  }

  // 2. localStorage
  const stored = localStorage.getItem('ptrack_alias');
  if (stored && stored.trim()) return stored.trim();

  // 3. Default
  return 'default';
}

/** Alias saat ini (computed sekali saat module di-load) */
export const DEFAULT_ALIAS = getActiveAlias();
