import { useCallback, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useBackendHealth } from '../hooks/useBackendHealth';

const ROUTE_TITLES = {
  '/': 'Overview',
  '/training': 'Model Training',
  '/ensemble': 'Ensemble Evaluation',
  '/metrics': 'Performance Metrics',
  '/logs': 'Live Logs',
  '/settings': 'Settings',
  '/developer': 'Developer',
};

export default function DashboardLayout() {
  const { pathname } = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const health = useBackendHealth({ intervalMs: 30000 });
  const pageTitle = ROUTE_TITLES[pathname] || 'Overview';

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setRefreshNonce((n) => n + 1);
    await health.checkHealth();
    setTimeout(() => setIsRefreshing(false), 300);
  }, [health]);

  return (
    <div className="flex min-h-screen bg-[#F5F5F5] text-[#171717] dark:bg-[#0A0A0A] dark:text-[#F5F5F5]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          pageTitle={pageTitle}
          health={health}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing || health.isChecking}
        />

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <div key={pathname} className="animate-page-in">
            <Outlet
              context={{
                health,
                refreshNonce,
                triggerRefresh: handleRefresh,
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
