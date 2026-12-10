import { formatNumber, formatPercent } from '../../utils/formatters';

/**
 * Renders a 2x2 Confusion Matrix returned as [[TN, FP], [FN, TP]].
 */
export default function ConfusionMatrix({ matrix, title, highlightBlue = false }) {
  const isValid =
    Array.isArray(matrix) &&
    matrix.length === 2 &&
    Array.isArray(matrix[0]) &&
    matrix[0].length === 2 &&
    Array.isArray(matrix[1]) &&
    matrix[1].length === 2;

  if (!isValid) {
    return (
      <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">{title}</h3>
        <p className="mt-2 text-xs text-[#737373] dark:text-[#A3A3A3]">
          Confusion matrix data is not available.
        </p>
      </div>
    );
  }

  const [[tn, fp], [fn, tp]] = matrix;
  const total = tn + fp + fn + tp;
  const correct = tn + tp;
  const errors = fp + fn;

  const pct = (val) => (total > 0 ? formatPercent(val / total, 1) : '0.0%');

  const correctCell = highlightBlue
    ? 'border-[#DBEAFE] bg-[#EFF6FF] text-[#172554] dark:border-blue-900/70 dark:bg-blue-950/35 dark:text-blue-100'
    : 'border-[#E5E5E5] bg-[#F5F5F5] text-[#171717] dark:border-neutral-700 dark:bg-neutral-800/70 dark:text-[#F5F5F5]';

  const errorCell =
    'border-[#E5E5E5] bg-white text-[#737373] dark:border-neutral-800 dark:bg-[#111111] dark:text-[#A3A3A3]';

  return (
    <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">{title}</h3>
          <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
            Test evaluation across {formatNumber(total)} samples
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-[#171717] dark:text-[#F5F5F5]">
            Correct: <span className="font-semibold">{formatNumber(correct)}</span>
          </span>
          <span className="text-[#737373] dark:text-[#A3A3A3]">
            Errors: <span className="font-semibold">{formatNumber(errors)}</span>
          </span>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 grid grid-cols-[84px_1fr_1fr] items-center gap-2 text-center">
          <div />
          <div className="text-[11px] font-medium text-[#737373] dark:text-[#A3A3A3]">
            Pred: Retain (0)
          </div>
          <div className="text-[11px] font-medium text-[#737373] dark:text-[#A3A3A3]">
            Pred: Churn (1)
          </div>
        </div>

        <div className="mb-2 grid grid-cols-[84px_1fr_1fr] items-stretch gap-2">
          <div className="flex items-center justify-end pr-2 text-right text-[11px] font-medium text-[#737373] dark:text-[#A3A3A3]">
            Actual (0)
          </div>
          <div className={`rounded-lg border p-3.5 text-center ${correctCell}`}>
            <span className="block text-[10px] font-medium uppercase tracking-wider opacity-70">
              True Negative
            </span>
            <span className="mt-1 block font-mono text-xl font-semibold tabular-nums">
              {formatNumber(tn)}
            </span>
            <span className="mt-0.5 block font-mono text-[11px] opacity-75">{pct(tn)}</span>
          </div>
          <div className={`rounded-lg border p-3.5 text-center ${errorCell}`}>
            <span className="block text-[10px] font-medium uppercase tracking-wider opacity-70">
              False Positive
            </span>
            <span className="mt-1 block font-mono text-xl font-semibold tabular-nums text-[#171717] dark:text-[#F5F5F5]">
              {formatNumber(fp)}
            </span>
            <span className="mt-0.5 block font-mono text-[11px]">{pct(fp)}</span>
          </div>
        </div>

        <div className="grid grid-cols-[84px_1fr_1fr] items-stretch gap-2">
          <div className="flex items-center justify-end pr-2 text-right text-[11px] font-medium text-[#737373] dark:text-[#A3A3A3]">
            Actual (1)
          </div>
          <div className={`rounded-lg border p-3.5 text-center ${errorCell}`}>
            <span className="block text-[10px] font-medium uppercase tracking-wider opacity-70">
              False Negative
            </span>
            <span className="mt-1 block font-mono text-xl font-semibold tabular-nums text-[#171717] dark:text-[#F5F5F5]">
              {formatNumber(fn)}
            </span>
            <span className="mt-0.5 block font-mono text-[11px]">{pct(fn)}</span>
          </div>
          <div className={`rounded-lg border p-3.5 text-center ${correctCell}`}>
            <span className="block text-[10px] font-medium uppercase tracking-wider opacity-70">
              True Positive
            </span>
            <span className="mt-1 block font-mono text-xl font-semibold tabular-nums">
              {formatNumber(tp)}
            </span>
            <span className="mt-0.5 block font-mono text-[11px] opacity-75">{pct(tp)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
