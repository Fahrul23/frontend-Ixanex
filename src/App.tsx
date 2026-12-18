import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useLive }        from './hooks/useLive';
import { Sidebar }        from './components/layout/Sidebar';
import { Topbar }         from './components/layout/Topbar';
import { LivePageFull }   from './pages/live';
import { DashboardPage }  from './pages/dashboard';
import { JournalPage }    from './pages/journal';
import { AnalyticsPage }  from './pages/analytics';

export default function App() {
  const { data }   = useLive();
  const { pathname } = useLocation();

  // Ambil segment pertama sebagai ID halaman aktif untuk sidebar
  const active = pathname === '/' ? 'live' : pathname.replace('/', '').split('/')[0];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        active={active}
        status={data.status}
        updateAt={data.received_at}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar
          status={data.status}
          account={data.account}
          market={data.market}
          receivedAt={data.received_at}
        />

        <div className="flex-1 overflow-hidden">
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
    </div>
  );
}
