import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import ConfirmationModal from '../components/ConfirmationModal';
import { useBackendHealth } from '../hooks/useBackendHealth';
import { getTrainingStatus } from '../api/training';
import { getEnsembleStatus } from '../api/ensemble';
import { getMetrics } from '../api/metrics';
import { closeBackendSession, sendCloseSessionBeacon } from '../api/session';
import { extractApiError } from '../api/axios';

const ROUTE_TITLES = {
  '/': 'Overview',
  '/training': 'Model Training',
  '/ensemble': 'Ensemble Evaluation',
  '/metrics': 'Performance Metrics',
  '/logs': 'Live Logs',
  '/settings': 'Settings',
  '/developer': 'Developer',
};

const THEME_STORAGE_KEY = 'churn_engine_theme_mode';

function clearSessionBrowserStorage() {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.clear();
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key !== THEME_STORAGE_KEY) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    }
  } catch {
    // Ignore storage access errors
  }
}

export default function DashboardLayout() {
  const { pathname } = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [sessionResetNonce, setSessionResetNonce] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [sessionActivity, setSessionActivity] = useState({
    isTrainingRunning: false,
    isEnsembleRunning: false,
    hasCompletedResults: false,
  });

  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [isClosingSession, setIsClosingSession] = useState(false);
  const [closeError, setCloseError] = useState(null);
  const [sessionToast, setSessionToast] = useState(null);

  const health = useBackendHealth({ intervalMs: 30000 });
  const pageTitle = ROUTE_TITLES[pathname] || 'Overview';

  const syncSessionActivity = useCallback(async () => {
    try {
      const [trainRes, ensRes] = await Promise.all([
        getTrainingStatus().catch(() => null),
        getEnsembleStatus().catch(() => null),
      ]);

      const isTrainingRunning = trainRes?.status === 'running';
      const isEnsembleRunning = ensRes?.status === 'running';
      let hasCompletedResults =
        trainRes?.status === 'completed' || ensRes?.status === 'completed';

      if (!hasCompletedResults) {
        try {
          const metricsRes = await getMetrics();
          if (metricsRes?.metrics && Object.keys(metricsRes.metrics).length > 0) {
            hasCompletedResults = true;
          }
        } catch {
          // Metrics unavailable when idle
        }
      }

      setSessionActivity({
        isTrainingRunning,
        isEnsembleRunning,
        hasCompletedResults,
      });
    } catch {
      // Keep existing state if backend is unreachable
    }
  }, []);

  useEffect(() => {
    syncSessionActivity();
  }, [syncSessionActivity, refreshNonce, pathname]);

  const isPipelineRunning =
    sessionActivity.isTrainingRunning || sessionActivity.isEnsembleRunning;
  const hasActiveSession = isPipelineRunning || sessionActivity.hasCompletedResults;

  useEffect(() => {
    const intervalMs = isPipelineRunning ? 4000 : 15000;
    const timer = setInterval(() => {
      syncSessionActivity();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPipelineRunning, syncSessionActivity]);

  const hasActiveSessionRef = useRef(hasActiveSession);
  useEffect(() => {
    hasActiveSessionRef.current = hasActiveSession;
  }, [hasActiveSession]);

  // Native browser close/reload warning only when a session is active or running
  useEffect(() => {
    if (!hasActiveSession) return undefined;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasActiveSession]);

  // Automatic backend cleanup beacon when the user actually leaves/closes the tab
  useEffect(() => {
    const handlePageHide = () => {
      if (hasActiveSessionRef.current) {
        sendCloseSessionBeacon();
      }
    };

    window.addEventListener('pagehide', handlePageHide);
    return () => window.removeEventListener('pagehide', handlePageHide);
  }, []);

  useEffect(() => {
    if (!sessionToast) return undefined;
    const timer = setTimeout(() => setSessionToast(null), 4500);
    return () => clearTimeout(timer);
  }, [sessionToast]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setRefreshNonce((n) => n + 1);
    await Promise.all([health.checkHealth(), syncSessionActivity()]);
    setTimeout(() => setIsRefreshing(false), 300);
  }, [health, syncSessionActivity]);

  const openCloseSessionModal = useCallback(() => {
    setCloseError(null);
    setCloseModalOpen(true);
  }, []);

  const handleConfirmCloseSession = useCallback(async () => {
    setIsClosingSession(true);
    setCloseError(null);
    try {
      await closeBackendSession();
      clearSessionBrowserStorage();
      setSessionActivity({
        isTrainingRunning: false,
        isEnsembleRunning: false,
        hasCompletedResults: false,
      });
      setCloseModalOpen(false);
      setSessionResetNonce((n) => n + 1);
      setRefreshNonce((n) => n + 1);
      await health.checkHealth();
      setSessionToast('Session closed. Backend reset to idle.');
    } catch (err) {
      const parsed = extractApiError(err);
      setCloseError(parsed.message);
    } finally {
      setIsClosingSession(false);
    }
  }, [health]);

  const modalTitle = isPipelineRunning
    ? 'Stop Training & Close Session?'
    : 'Close Session & Clear Records?';
  const modalDescription = isPipelineRunning
    ? 'A training pipeline is currently running on the server. Closing the session will immediately stop training, delete generated model artifacts, and reset the backend to its initial idle state.'
    : 'This will clear all completed training results, evaluation metrics, logs, and saved artifacts from the server and reset the dashboard to a fresh session.';
  const modalConfirmLabel = isPipelineRunning ? 'Stop & Close Session' : 'Close Session';
  const modalCancelLabel = isPipelineRunning ? 'Keep Running' : 'Cancel';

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
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing || health.isChecking}
          onOpenCloseSession={openCloseSessionModal}
          isClosingSession={isClosingSession}
        />

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <div key={pathname} className="animate-page-in">
            <Outlet
              context={{
                health,
                refreshNonce,
                sessionResetNonce,
                triggerRefresh: handleRefresh,
                openCloseSessionModal,
                isClosingSession,
                sessionActivity,
              }}
            />
          </div>
        </main>
      </div>

      <ConfirmationModal
        isOpen={closeModalOpen}
        title={modalTitle}
        description={modalDescription}
        confirmLabel={modalConfirmLabel}
        cancelLabel={modalCancelLabel}
        tone="danger"
        isLoading={isClosingSession}
        error={closeError}
        onConfirm={handleConfirmCloseSession}
        onCancel={() => {
          if (!isClosingSession) {
            setCloseModalOpen(false);
            setCloseError(null);
          }
        }}
      />

      {sessionToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs font-medium text-[#171717] shadow-lg dark:border-emerald-900/60 dark:bg-[#141414] dark:text-[#F5F5F5]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{sessionToast}</span>
          <button
            type="button"
            onClick={() => setSessionToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 rounded p-0.5 text-[#A3A3A3] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
