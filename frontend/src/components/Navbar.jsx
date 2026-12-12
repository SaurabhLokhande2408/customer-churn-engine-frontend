import { Menu, RefreshCw, Sun, Moon, ChevronRight, Power, Loader2 } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { formatCurrentDate } from '../utils/formatters';

export default function Navbar({
  pageTitle,
  onOpenMobileMenu,
  onRefresh,
  isRefreshing = false,
  onOpenCloseSession,
  isClosingSession = false,
}) {
  const { theme, toggleTheme } = useTheme();
  const currentDate = formatCurrentDate();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-white/90 backdrop-blur-md dark:border-neutral-800 dark:bg-[#111111]/90">
      <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: mobile menu + breadcrumb & title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex rounded-lg border border-[#E5E5E5] bg-white p-1.5 text-[#525252] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex min-w-0 items-center gap-1.5 text-sm">
            <span
              className="hidden text-[#737373] dark:text-[#A3A3A3] sm:inline"
              title="MEOW – Model Evaluation & Optimization Workbench"
            >
              MEOW
            </span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-[#A3A3A3] sm:inline" />
            <h1 className="truncate font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
              {pageTitle}
            </h1>
          </div>
        </div>

        {/* Right: close session, date, refresh, theme */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenCloseSession}
            disabled={isClosingSession}
            title="Close active backend session and reset state"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/80 px-2.5 text-xs font-medium text-red-700 transition-all duration-150 hover:border-red-300 hover:bg-red-100 active:scale-[0.98] disabled:opacity-60 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:border-red-800 dark:hover:bg-red-950/70"
          >
            {isClosingSession ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Power className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Close Session</span>
          </button>

          <span className="hidden h-4 w-px bg-[#E5E5E5] dark:bg-neutral-800 md:inline-block" />

          <span className="hidden text-xs font-medium text-[#737373] dark:text-[#A3A3A3] md:inline">
            {currentDate}
          </span>

          <span className="hidden h-4 w-px bg-[#E5E5E5] dark:bg-neutral-800 md:inline-block" />

          <button
            type="button"
            onClick={onRefresh}
            title="Refresh data"
            aria-label="Refresh data"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#525252] transition-all duration-150 hover:border-[#D4D4D4] hover:bg-[#F5F5F5] hover:text-[#171717] active:scale-[0.97] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#525252] transition-all duration-150 hover:border-[#D4D4D4] hover:bg-[#F5F5F5] hover:text-[#171717] active:scale-[0.97] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
