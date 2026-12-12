import { useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Terminal,
  Pause,
  Play,
  Copy,
  Check,
  RefreshCw,
  Search,
  ArrowDownToLine,
  WrapText,
  Eraser,
} from 'lucide-react';
import { useLogStream } from '../hooks/useLogStream';
import { classifyLogLine } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import ErrorState from '../components/ErrorState';

const LEVEL_LINE_CLASSES = {
  error: 'bg-red-500/10 text-red-300 border-l-2 border-red-400',
  warning: 'bg-amber-500/10 text-amber-300 border-l-2 border-amber-400',
  section: 'text-blue-300 font-medium border-l-2 border-blue-500 bg-blue-500/5',
  info: 'text-neutral-200 border-l-2 border-neutral-500',
  default: 'text-neutral-300 border-l-2 border-transparent',
  empty: 'text-neutral-600 border-l-2 border-transparent',
};

const WS_STATUS_META = {
  connected: { tone: 'emerald', label: 'WebSocket Live', pulse: true },
  connecting: { tone: 'blue', label: 'Connecting...', spinning: true },
  reconnecting: { tone: 'amber', label: 'Reconnecting...', spinning: true },
  disconnected: { tone: 'rose', label: 'Disconnected', pulse: false },
};

export default function Logs() {
  const { refreshNonce, sessionResetNonce } = useOutletContext();
  const [tailLimit, setTailLimit] = useState(1000);
  const [autoScroll, setAutoScroll] = useState(true);
  const [wrapLines, setWrapLines] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [copied, setCopied] = useState(false);

  const {
    logs,
    available,
    isLoading,
    restError,
    wsStatus,
    loadRecentLogs,
    reconnect,
    clearDisplay,
  } = useLogStream({ initialLimit: tailLimit });

  const containerRef = useRef(null);

  useEffect(() => {
    if (refreshNonce > 0) {
      loadRecentLogs(tailLimit);
    }
  }, [refreshNonce, loadRecentLogs, tailLimit]);

  useEffect(() => {
    if (sessionResetNonce > 0) {
      clearDisplay();
      reconnect();
      loadRecentLogs(tailLimit);
    }
  }, [sessionResetNonce, clearDisplay, reconnect, loadRecentLogs, tailLimit]);

  const classifiedLogs = useMemo(
    () =>
      logs.map((line, index) => ({
        index,
        text: line,
        level: classifyLogLine(line),
      })),
    [logs]
  );

  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return classifiedLogs.filter((entry) => {
      if (levelFilter !== 'all' && entry.level !== levelFilter) {
        return false;
      }
      if (query && !entry.text.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [classifiedLogs, levelFilter, searchQuery]);

  useEffect(() => {
    if (!autoScroll || !containerRef.current) return;
    containerRef.current.scrollTop = containerRef.current.scrollHeight;
  }, [filteredLogs, autoScroll]);

  const handleCopy = async () => {
    const payload = filteredLogs.map((l) => l.text).join('\n');
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const jumpToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  };

  const wsMeta = WS_STATUS_META[wsStatus] || WS_STATUS_META.disconnected;

  return (
    <div className="space-y-4">
      {restError && (
        <ErrorState
          title="Unable to fetch recent logs"
          message={restError}
          onRetry={() => loadRecentLogs(tailLimit)}
          compact
        />
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E5E5E5] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
              <Terminal className="h-4 w-4 text-[#737373]" />
              <span>Execution Stream</span>
            </div>
            <StatusBadge
              tone={wsMeta.tone}
              label={wsMeta.label}
              pulse={wsMeta.pulse}
              spinning={wsMeta.spinning}
              size="md"
            />
            <span className="font-mono text-[11px] text-[#737373] dark:text-[#A3A3A3]">
              {filteredLogs.length} / {logs.length} lines
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoScroll((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.98] ${
                autoScroll
                  ? 'border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB] dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300'
                  : 'border-[#E5E5E5] bg-white text-[#525252] hover:bg-[#F5F5F5] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300'
              }`}
            >
              {autoScroll ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {autoScroll ? 'Auto-scroll On' : 'Auto-scroll Paused'}
            </button>

            <button
              type="button"
              onClick={jumpToBottom}
              title="Scroll to latest line"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] transition-all duration-150 hover:bg-[#F5F5F5] active:scale-[0.98] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-[#737373]" />
              Bottom
            </button>

            <button
              type="button"
              onClick={() => setWrapLines((w) => !w)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.98] ${
                wrapLines
                  ? 'border-[#D4D4D4] bg-[#F5F5F5] text-[#171717] dark:border-neutral-700 dark:bg-neutral-800 dark:text-white'
                  : 'border-[#E5E5E5] bg-white text-[#525252] hover:bg-[#F5F5F5] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300'
              }`}
            >
              <WrapText className="h-3.5 w-3.5 text-[#737373]" />
              Wrap
            </button>

            <button
              type="button"
              onClick={handleCopy}
              disabled={filteredLogs.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] transition-all duration-150 hover:bg-[#F5F5F5] active:scale-[0.98] disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#737373]" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={clearDisplay}
              disabled={logs.length === 0}
              title="Clear frontend display only (backend logs.txt is untouched)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] transition-all duration-150 hover:bg-[#F5F5F5] active:scale-[0.98] disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Eraser className="h-3.5 w-3.5 text-[#737373]" />
              Clear View
            </button>

            <button
              type="button"
              onClick={reconnect}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] transition-all duration-150 hover:bg-[#F5F5F5] active:scale-[0.98] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#737373]" />
              Reconnect
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col gap-2.5 border-t border-[#E5E5E5] pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter log lines..."
              className="w-full rounded-lg border border-[#E5E5E5] bg-white py-1.5 pr-3 pl-8 text-xs text-[#171717] placeholder-[#A3A3A3] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:border-neutral-700 dark:bg-neutral-900 dark:text-[#F5F5F5]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'info', label: 'Info / Metrics' },
              { id: 'warning', label: 'Warnings' },
              { id: 'error', label: 'Errors' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLevelFilter(item.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  levelFilter === item.id
                    ? 'bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-950/50 dark:text-blue-300'
                    : 'text-[#737373] hover:bg-[#F5F5F5] hover:text-[#171717] dark:text-[#A3A3A3] dark:hover:bg-neutral-800'
                }`}
              >
                {item.label}
              </button>
            ))}

            <label className="ml-1 flex items-center gap-1.5 text-[11px] text-[#737373] dark:text-[#A3A3A3]">
              <span>Initial tail:</span>
              <select
                value={tailLimit}
                onChange={(e) => setTailLimit(Number(e.target.value))}
                className="rounded-md border border-[#E5E5E5] bg-white px-2 py-1 font-mono text-[11px] text-[#171717] outline-none focus:border-[#2563EB] dark:border-neutral-700 dark:bg-neutral-900 dark:text-[#F5F5F5]"
              >
                <option value={100}>100</option>
                <option value={200}>200</option>
                <option value={500}>500</option>
                <option value={1000}>1000</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Terminal Viewport */}
      <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#141414] shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-neutral-800">
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#1A1A1A] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="ml-2 font-mono text-[11px] text-neutral-400">
              logs.txt — /ws/logs
            </span>
          </div>
          <span className="font-mono text-[10px] text-neutral-500">
            Session-only memory · backend logs preserved
          </span>
        </div>

        <div
          ref={containerRef}
          className="custom-scrollbar h-[62vh] min-h-[380px] overflow-auto p-3 font-mono text-xs leading-relaxed"
        >
          {isLoading && logs.length === 0 ? (
            <div className="py-12 text-center text-neutral-400">Loading recent logs...</div>
          ) : !available && logs.length === 0 ? (
            <div className="py-12 text-center text-neutral-400">
              Log file is not yet available on the backend. Start training or ensemble evaluation to
              generate logs.
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="py-12 text-center text-neutral-500">
              No log entries match the current filter.
            </div>
          ) : (
            <div className="space-y-0.5">
              {filteredLogs.map((entry) => (
                <div
                  key={entry.index}
                  className={`flex gap-3 rounded-xs px-2 py-0.5 ${
                    LEVEL_LINE_CLASSES[entry.level] || LEVEL_LINE_CLASSES.default
                  }`}
                >
                  <span className="w-10 shrink-0 select-none text-right text-[11px] text-neutral-600 tabular-nums">
                    {entry.index + 1}
                  </span>
                  <span
                    className={
                      wrapLines
                        ? 'min-w-0 flex-1 break-all whitespace-pre-wrap'
                        : 'min-w-0 flex-1 whitespace-pre'
                    }
                  >
                    {entry.text || ' '}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
