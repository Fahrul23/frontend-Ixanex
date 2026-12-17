import { useState }       from 'react';
import { useLive }        from './hooks/useLive';
import { Sidebar }        from './components/layout/Sidebar';
import { Topbar }         from './components/layout/Topbar';
import { LivePageFull }   from './pages/live';
import { DashboardPage }  from './pages/dashboard';
import { JournalPage }    from './pages/journal';
import { AnalyticsPage }  from './pages/analytics';

type Page = 'live' | 'dashboard' | 'journal' | 'analytics';

export default function App() {
  const [page, setPage] = useState<Page>('live');
  const { data } = useLive();

  const navigate = (id: string) => setPage(id as Page);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        active={page}
        status={data.status}
        updateAt={data.received_at}
        onNavigate={navigate}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar
          status={data.status}
          account={data.account}
          market={data.market}
          receivedAt={data.received_at}
        />

        <div className="flex-1 overflow-hidden">
          {page === 'live'      && <LivePageFull  data={data} />}
          {page === 'dashboard' && <DashboardPage />}
          {page === 'journal'   && <JournalPage   onNavigate={navigate} />}
          {page === 'analytics' && <AnalyticsPage />}
        </div>
      </div>
    </div>
  );
}
