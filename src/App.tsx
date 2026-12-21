import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useLive }        from './hooks/useLive';
import { useBreakpoint }  from './hooks/useBreakpoint';
import { Sidebar }        from './components/layout/Sidebar';
import { Topbar }         from './components/layout/Topbar';
import { LivePageFull }   from './pages/live';
import { DashboardPage }  from './pages/dashboard';
import { JournalPage }    from './pages/journal';
import { AnalyticsPage }  from './pages/analytics';
import { LoginPage }      from './pages/auth/LoginPage';
import { RegisterPage }   from './pages/auth/RegisterPage';
import { useAuth }        from './contexts/AuthContext';

function ProtectedApp() {
  const { user, loading } = useAuth();
  const { data }          = useLive();
  const { pathname }      = useLocation();
  const bp = useBreakpoint();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#0d1117',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#8b949e',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          fontSize: '14px',
          gap: '10px',
        }}
      >
        <span
          style={{
            display: 'inline-block',
            width: '16px',
            height: '16px',
            border: '2px solid #1e2d45',
            borderTopColor: '#2563eb',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite',
          }}
        />
        Memuat...
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Ambil segment pertama sebagai ID halaman aktif untuk sidebar
  const active = pathname === '/' ? 'live' : pathname.replace('/', '').split('/')[0];

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar hidden on mobile (replaced by bottom nav rendered inside Sidebar) */}
      {bp === 'mobile' ? null : (
        <Sidebar
          active={active}
          status={data.status}
          updateAt={data.received_at}
        />
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar
          status={data.status}
          account={data.account}
          market={data.market}
          receivedAt={data.received_at}
        />

        {/* On mobile, add bottom padding so content is not obscured by bottom nav */}
        <div className="flex-1 overflow-hidden" style={{ paddingBottom: bp === 'mobile' ? '60px' : 0 }}>
          <Routes>
            <Route path="/"           element={<Navigate to="/live" replace />} />
            <Route path="/live"       element={<LivePageFull data={data} />} />
            <Route path="/dashboard"  element={<DashboardPage />} />
            <Route path="/journal"    element={<JournalPage onNavigate={(id) => window.location.href = `/${id}`} />} />
            <Route path="/analytics"  element={<AnalyticsPage />} />
            {/* Fallback — redirect ke live */}
            <Route path="*"           element={<Navigate to="/live" replace />} />
          </Routes>
        </div>
      </div>

      {/* Mobile bottom nav rendered as a floating bar */}
      {bp === 'mobile' && (
        <Sidebar
          active={active}
          status={data.status}
          updateAt={data.received_at}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/*"        element={<ProtectedApp />} />
    </Routes>
  );
}
