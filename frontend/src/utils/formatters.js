/**
 * Formats a metric score (0..1) as a percentage string, e.g. 0.8512 -> "85.12%".
 * Returns "N/A" if the value is null, undefined, or non-numeric.
 */
export function formatPercent(value, decimals = 2) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'N/A';
  }
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Formats a raw floating-point metric (0..1) to fixed decimals, e.g. 0.9116.
 */
export function formatDecimal(value, decimals = 4) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'N/A';
  }
  return value.toFixed(decimals);
}

/**
 * Formats an integer count with locale separators.
 */
export function formatNumber(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'N/A';
  }
  return value.toLocaleString();
}

/**
 * Formats the current date for the top navbar.
 */
export function formatCurrentDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats a timestamp for status indicators.
 */
export function formatTime(date) {
  if (!date) return '—';
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Classifies a log line into a visual level for terminal highlighting.
 * Matches standard Python/ML logging tokens and traceback/metric patterns.
 */
export function classifyLogLine(line) {
  if (!line || !line.trim()) {
    return 'empty';
  }
  const upper = line.toUpperCase();

  if (
    /\b(ERROR|CRITICAL|FATAL|EXCEPTION|TRACEBACK|FAILED)\b/.test(upper) ||
    line.trim().startsWith('File "') ||
    /^\s*\^+\s*$/.test(line)
  ) {
    return 'error';
  }

  if (/\b(WARNING|WARN|USERWARNING|FUTUREWARNING)\b/.test(upper)) {
    return 'warning';
  }

  if (
    /^={10,}$/.test(line.trim()) ||
    /Experiment started:/i.test(line) ||
    /^(Soft Voting Ensemble|Stacking Ensemble|Sanity Checks)/i.test(line.trim())
  ) {
    return 'section';
  }

  if (
    /\bINFO\b/.test(upper) ||
    /^(Accuracy|Precision|Recall|F1 Score|ROC AUC|PR-AUC|Best Parameters|Best CV|Mean CV score)/i.test(
      line.trim()
    ) ||
    /completed successfully/i.test(line)
  ) {
    return 'info';
  }

  return 'default';
}

/**
 * Maps backend job states ('idle' | 'running' | 'completed' | 'failed') to UI metadata.
 */
export function getJobStatusMeta(status) {
  switch (status) {
    case 'running':
      return {
        label: 'Running',
        tone: 'blue',
        description: 'Execution is currently active in the backend worker.',
      };
    case 'completed':
      return {
        label: 'Completed',
        tone: 'emerald',
        description: 'Execution finished without errors.',
      };
    case 'failed':
      return {
        label: 'Failed',
        tone: 'rose',
        description: 'Execution stopped due to an error.',
      };
    case 'idle':
    default:
      return {
        label: 'Idle',
        tone: 'neutral',
        description: 'No execution started in the current backend session.',
      };
  }
}
