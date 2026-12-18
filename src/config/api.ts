/**
 * Konfigurasi API terpusat.
 *
 * - Dev  : Vite proxy /api -> http://localhost:3011
 * - Prod : Netlify _redirects /api/* -> https://backend-ixanex-production.up.railway.app/api/:splat
 *
 * Komponen & hook cukup import { API_BASE } dan gunakan path relatif /api/...
 * Tidak perlu menyebut domain backend secara langsung di dalam src/.
 */
export const API_BASE = '/api';

/** Alias query string untuk akun EA — bisa diganti sesuai alias di .env EA */
export const DEFAULT_ALIAS = 'exness-demo';
