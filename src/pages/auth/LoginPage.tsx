import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [account, setAccount] = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = account.trim();
    if (!trimmed || trimmed.length < 4) {
      setError('Masukkan nomor akun broker yang valid.');
      return;
    }
    setLoading(true);
    try {
      await login(trimmed);
      navigate('/live', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0d1117',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>

        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '56px', height: '56px', borderRadius: '14px',
            backgroundColor: '#1e3a5f', marginBottom: '16px',
            border: '1px solid #2563eb40',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M3 3V21M3 7H21M7 7V21M11 7V21M15 7V21M19 7V21"
                stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 12H21" stroke="#60a5fa" strokeWidth="1.4"
                strokeLinecap="round" strokeDasharray="2 2"/>
            </svg>
          </div>
          <h1 style={{ color: '#f0f6fc', fontSize: '22px', fontWeight: 700, margin: '0 0 6px' }}>
            PTrack Dashboard
          </h1>
          <p style={{ color: '#8b949e', fontSize: '14px', margin: 0 }}>
            Masukkan nomor akun broker MT5 Anda
          </p>
        </div>

        {/* Card */}
        <div style={{
          backgroundColor: '#111827',
          border: '1px solid #1e2d45',
          borderRadius: '12px',
          padding: '28px 24px',
        }}>
          <form onSubmit={handleSubmit} noValidate>

            <div style={{ marginBottom: '20px' }}>
              <label
                htmlFor="account"
                style={{
                  display: 'block', color: '#8b949e',
                  fontSize: '13px', fontWeight: 500, marginBottom: '6px',
                }}
              >
                Nomor Akun Broker
              </label>
              <input
                id="account"
                type="text"
                inputMode="numeric"
                placeholder="Contoh: 464231480"
                value={account}
                onChange={e => setAccount(e.target.value)}
                autoFocus
                style={{
                  width: '100%', boxSizing: 'border-box',
                  backgroundColor: '#0d1117', border: '1px solid #1e2d45',
                  borderRadius: '8px', padding: '10px 12px',
                  color: '#f0f6fc', fontSize: '15px',
                  outline: 'none', transition: 'border-color 0.15s',
                  letterSpacing: '0.03em',
                }}
                onFocus={e => { e.target.style.borderColor = '#2563eb'; }}
                onBlur={e =>  { e.target.style.borderColor = '#1e2d45'; }}
              />
              <p style={{ color: '#484f58', fontSize: '12px', marginTop: '6px', marginBottom: 0 }}>
                Nomor login MT5 yang sama dengan yang dipakai EA
              </p>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                backgroundColor: '#2d1515', border: '1px solid #7f1d1d',
                borderRadius: '6px', padding: '10px 12px',
                marginBottom: '16px', color: '#fca5a5', fontSize: '13px',
              }}>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                backgroundColor: loading ? '#1d4ed8' : '#2563eb',
                color: '#ffffff', border: 'none', borderRadius: '8px',
                padding: '11px 16px', fontSize: '15px', fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.75 : 1,
                transition: 'background-color 0.15s, opacity 0.15s',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '8px',
              }}
              onMouseEnter={e => { if (!loading) (e.currentTarget.style.backgroundColor = '#1d4ed8'); }}
              onMouseLeave={e => { if (!loading) (e.currentTarget.style.backgroundColor = '#2563eb'); }}
            >
              {loading ? (
                <>
                  <span style={{
                    display: 'inline-block', width: '14px', height: '14px',
                    border: '2px solid #ffffff40', borderTopColor: '#ffffff',
                    borderRadius: '50%', animation: 'spin 0.6s linear infinite',
                  }} />
                  Masuk...
                </>
              ) : 'Masuk'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', color: '#484f58', fontSize: '12px' }}>
          PTrack · EA Live Dashboard
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
