import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { BarChart3, Layers, RefreshCw } from 'lucide-react';
import { getMetrics } from '../api/metrics';
import { extractApiError } from '../api/axios';
import { formatDecimal, formatPercent } from '../utils/formatters';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import MetricCard from '../components/MetricCard';
import StatusBadge from '../components/StatusBadge';
import ConfusionMatrix from '../components/charts/ConfusionMatrix';
import MetricsComparisonChart from '../components/charts/MetricsComparisonChart';
import MetricsRadarChart from '../components/charts/MetricsRadarChart';

function ModelSectionHeader({ title, subtitle, badgeTone, badgeLabel }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">{title}</h2>
        <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">{subtitle}</p>
      </div>
      <StatusBadge tone={badgeTone} label={badgeLabel} />
    </div>
  );
}

export default function Metrics() {
  const navigate = useNavigate();
  const { refreshNonce } = useOutletContext();

  const [metrics, setMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [unavailableState, setUnavailableState] = useState(null);

  const fetchMetrics = useCallback(async () => {
    setIsLoading(true);
    setUnavailableState(null);
    try {
      const data = await getMetrics();
      setMetrics(data?.metrics || null);
    } catch (err) {
      const parsed = extractApiError(err);
      setMetrics(null);
      setUnavailableState(parsed);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics, refreshNonce]);

  if (isLoading) {
    return <LoadingState message="Fetching model evaluation metrics..." />;
  }

  if (unavailableState) {
    const isConflict = unavailableState.status === 409;

    if (isConflict) {
      return (
        <div className="relative overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-10 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
          <div
            aria-hidden="true"
            className="pointer-events-none mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_35%,#EFF6FF_0%,#DBEAFE_65%,#93C5FD_100%)] dark:bg-blue-950/50"
          >
            <BarChart3 className="h-5 w-5 text-[#2563EB] dark:text-blue-400" />
          </div>
          <h2 className="text-base font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
            Performance Metrics Not Available Yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
            {unavailableState.message}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/ensemble')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-all duration-150 hover:bg-[#1D4ED8] active:scale-[0.98]"
            >
              <Layers className="h-3.5 w-3.5" />
              Go to Ensemble Evaluation
            </button>
            <button
              type="button"
              onClick={fetchMetrics}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-4 py-2 text-xs font-medium text-[#171717] transition-all duration-150 hover:bg-[#F5F5F5] active:scale-[0.98] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#737373]" />
              Check Again
            </button>
          </div>
        </div>
      );
    }

    return (
      <ErrorState
        title="Unable to fetch metrics"
        message={unavailableState.message}
        onRetry={fetchMetrics}
      />
    );
  }

  const softVoting = metrics?.soft_voting;
  const stacking = metrics?.stacking;

  if (!softVoting && !stacking) {
    return (
      <ErrorState
        title="Empty metrics payload"
        message="The backend returned no Soft Voting or Stacking metrics."
        onRetry={fetchMetrics}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Soft Voting KPI Row */}
      <section>
        <ModelSectionHeader
          title="Soft Voting Ensemble"
          subtitle="Averaged probability classifier (XGBoost + CatBoost + LightGBM)"
          badgeTone="neutral"
          badgeLabel="Soft Voting"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Accuracy"
            value={formatPercent(softVoting?.accuracy)}
            rawDecimal={formatDecimal(softVoting?.accuracy)}
          />
          <MetricCard
            label="Precision"
            value={formatPercent(softVoting?.precision)}
            rawDecimal={formatDecimal(softVoting?.precision)}
          />
          <MetricCard
            label="Recall"
            value={formatPercent(softVoting?.recall)}
            rawDecimal={formatDecimal(softVoting?.recall)}
          />
          <MetricCard
            label="F1 Score"
            value={formatPercent(softVoting?.f1_score)}
            rawDecimal={formatDecimal(softVoting?.f1_score)}
          />
        </div>
      </section>

      {/* Stacking KPI Row */}
      <section>
        <ModelSectionHeader
          title="Stacking Ensemble"
          subtitle="5-Fold StratifiedKFold meta-learner (XGBoost, KNN, Logistic Regression, Random Forest → Logistic Regression)"
          badgeTone="blue"
          badgeLabel="Stacking"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <MetricCard
            label="Accuracy"
            value={formatPercent(stacking?.accuracy)}
            rawDecimal={formatDecimal(stacking?.accuracy)}
            highlight
          />
          <MetricCard
            label="Precision"
            value={formatPercent(stacking?.precision)}
            rawDecimal={formatDecimal(stacking?.precision)}
            highlight
          />
          <MetricCard
            label="Recall"
            value={formatPercent(stacking?.recall)}
            rawDecimal={formatDecimal(stacking?.recall)}
            highlight
          />
          <MetricCard
            label="F1 Score"
            value={formatPercent(stacking?.f1_score)}
            rawDecimal={formatDecimal(stacking?.f1_score)}
            highlight
          />
          <MetricCard
            label="ROC AUC"
            value={formatPercent(stacking?.roc_auc)}
            rawDecimal={formatDecimal(stacking?.roc_auc)}
            highlight
            unavailable={typeof stacking?.roc_auc !== 'number'}
          />
          <MetricCard
            label="PR-AUC"
            value={formatPercent(stacking?.pr_auc)}
            rawDecimal={formatDecimal(stacking?.pr_auc)}
            highlight
            unavailable={typeof stacking?.pr_auc !== 'number'}
          />
        </div>
      </section>

      {/* Comparison Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MetricsComparisonChart softVoting={softVoting} stacking={stacking} />
        <MetricsRadarChart softVoting={softVoting} stacking={stacking} />
      </section>

      {/* Confusion Matrices */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ConfusionMatrix
          matrix={softVoting?.confusion_matrix}
          title="Soft Voting — Confusion Matrix"
        />
        <ConfusionMatrix
          matrix={stacking?.confusion_matrix}
          title="Stacking — Confusion Matrix"
          highlightBlue
        />
      </section>

      {/* Structured Comparison Table */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <div className="border-b border-[#E5E5E5] px-5 py-4 dark:border-neutral-800">
          <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
            Detailed Metric Breakdown
          </h3>
          <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
            Exact numerical values returned by GET /api/metrics (ROC AUC and PR-AUC are only
            included in Stacking output by the backend)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5]/70 text-[11px] font-medium uppercase tracking-wider text-[#737373] dark:border-neutral-800 dark:bg-neutral-900 dark:text-[#A3A3A3]">
                <th className="px-5 py-3">Metric</th>
                <th className="px-5 py-3">Soft Voting</th>
                <th className="px-5 py-3">Stacking</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] font-mono dark:divide-neutral-800">
              {[
                { label: 'Accuracy', key: 'accuracy' },
                { label: 'Precision', key: 'precision' },
                { label: 'Recall', key: 'recall' },
                { label: 'F1 Score', key: 'f1_score' },
                { label: 'ROC AUC', key: 'roc_auc' },
                { label: 'PR-AUC', key: 'pr_auc' },
              ].map((row) => {
                const svVal = softVoting?.[row.key];
                const stVal = stacking?.[row.key];
                return (
                  <tr key={row.key} className="hover:bg-[#F5F5F5]/50 dark:hover:bg-neutral-900/50">
                    <td className="px-5 py-3 font-sans font-medium text-[#171717] dark:text-[#F5F5F5]">
                      {row.label}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-[#525252] dark:text-neutral-300">
                      {typeof svVal === 'number'
                        ? `${formatPercent(svVal)} (${formatDecimal(svVal)})`
                        : 'Not provided'}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-[#525252] dark:text-neutral-300">
                      {typeof stVal === 'number'
                        ? `${formatPercent(stVal)} (${formatDecimal(stVal)})`
                        : 'Not provided'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
