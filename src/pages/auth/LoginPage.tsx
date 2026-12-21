import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [brokerAccountNumber, setBrokerAccountNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!brokerAccountNumber.trim() || !password) {
      setError('Nomor akun dan password wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      await login(brokerAccountNumber.trim(), password);
      navigate('/live', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0d1117',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
        }}
      >
        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: '#1e3a5f',
              marginBottom: '16px',
              border: '1px solid #2563eb40',
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 3V21M3 7H21M7 7V21M11 7V21M15 7V21M19 7V21" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 12H21" stroke="#60a5fa" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 2"/>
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
        <div
          style={{
            backgroundColor: '#111827',
            border: '1px solid #1e2d45',
            borderRadius: '12px',
            padding: '28px 24px',
          }}
        >
          <form onSubmit={handleSubmit} noValidate>
            {/* Broker Account Number */}
            <div style={{ marginBottom: '16px' }}>
              <label
                htmlFor="brokerAccountNumber"
                style={{ display: 'block', color: '#8b949e', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}
              >
                Nomor Akun Broker
              </label>
              <input
                id="brokerAccountNumber"
                type="text"
                inputMode="numeric"
                placeholder="464231480"
                value={brokerAccountNumber}
                onChange={e => setBrokerAccountNumber(e.target.value)}
                autoComplete="username"
                autoFocus
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  backgroundColor: '#0d1117',
                  border: '1px solid #1e2d45',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  color: '#f0f6fc',
                  fontSize: '15px',
                  outline: 'none',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => { e.target.style.borderColor = '#2563eb'; }}
                onBlur={e => { e.target.style.borderColor = '#1e2d45'; }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: '20px' }}>
              <label
                htmlFor="password"
                style={{ display: 'block', color: '#8b949e', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  backgroundColor: '#0d1117',
                  border: '1px solid #1e2d45',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  color: '#f0f6fc',
                  fontSize: '15px',
                  outline: 'none',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => { e.target.style.borderColor = '#2563eb'; }}
                onBlur={e => { e.target.style.borderColor = '#1e2d45'; }}
              />
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  backgroundColor: '#2d1515',
                  border: '1px solid #7f1d1d',
                  borderRadius: '6px',
                  padding: '10px 12px',
                  marginBottom: '16px',
                  color: '#fca5a5',
                  fontSize: '13px',
                }}
              >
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
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '11px 16px',
                fontSize: '15px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.75 : 1,
                transition: 'background-color 0.15s, opacity 0.15s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              {loading ? (
                <>
                  <span
                    style={{
                      display: 'inline-block',
                      width: '14px',
                      height: '14px',
                      border: '2px solid #ffffff40',
                      borderTopColor: '#ffffff',
                      borderRadius: '50%',
                      animation: 'spin 0.6s linear infinite',
                    }}
                  />
                  Masuk...
                </>
              ) : (
                'Masuk'
              )}
            </button>
          </form>

          {/* Register link */}
          <p style={{ textAlign: 'center', marginTop: '20px', marginBottom: 0, color: '#8b949e', fontSize: '13px' }}>
            Belum punya akun?{' '}
            <a
              href="/register"
              onClick={e => { e.preventDefault(); navigate('/register'); }}
              style={{ color: '#60a5fa', textDecoration: 'none', fontWeight: 500 }}
              onMouseOver={e => { (e.target as HTMLElement).style.textDecoration = 'underline'; }}
              onMouseOut={e => { (e.target as HTMLElement).style.textDecoration = 'none'; }}
            >
              Daftar di sini
            </a>
          </p>
        </div>

        {/* Footer note */}
        <p style={{ textAlign: 'center', marginTop: '20px', color: '#484f58', fontSize: '12px' }}>
          PTrack · EA Live Dashboard
        </p>
      </div>

      {/* Spin animation */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
