import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Layers,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  BarChart3,
  Terminal,
} from 'lucide-react';
import {
  getEnsembleArtifactStatus,
  getEnsembleStatus,
  startEnsemble,
} from '../api/ensemble';
import { extractApiError } from '../api/axios';
import { usePolling } from '../hooks/usePolling';
import { formatDecimal, formatPercent, getJobStatusMeta } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import MetricCard from '../components/MetricCard';
import { IndeterminateProgress } from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import ConfirmationModal from '../components/ConfirmationModal';
import ConfusionMatrix from '../components/charts/ConfusionMatrix';
import MetricsComparisonChart from '../components/charts/MetricsComparisonChart';

function EnsembleResultBlock({
  title,
  subtitle,
  metrics,
  highlightBlue = false,
  includeAuc = false,
}) {
  if (!metrics) return null;

  return (
    <div className="space-y-4 rounded-xl border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">{title}</h3>
          <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">{subtitle}</p>
        </div>
        <StatusBadge tone={highlightBlue ? 'blue' : 'neutral'} label="Evaluated" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetricCard
          label="Accuracy"
          value={formatPercent(metrics.accuracy)}
          rawDecimal={formatDecimal(metrics.accuracy)}
          highlight={highlightBlue}
        />
        <MetricCard
          label="Precision"
          value={formatPercent(metrics.precision)}
          rawDecimal={formatDecimal(metrics.precision)}
          highlight={highlightBlue}
        />
        <MetricCard
          label="Recall"
          value={formatPercent(metrics.recall)}
          rawDecimal={formatDecimal(metrics.recall)}
          highlight={highlightBlue}
        />
        <MetricCard
          label="F1 Score"
          value={formatPercent(metrics.f1_score)}
          rawDecimal={formatDecimal(metrics.f1_score)}
          highlight={highlightBlue}
        />
      </div>

      {includeAuc && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <MetricCard
            label="ROC AUC"
            value={formatPercent(metrics.roc_auc)}
            rawDecimal={formatDecimal(metrics.roc_auc)}
            highlight={highlightBlue}
            unavailable={typeof metrics.roc_auc !== 'number'}
          />
          <MetricCard
            label="PR-AUC"
            value={formatPercent(metrics.pr_auc)}
            rawDecimal={formatDecimal(metrics.pr_auc)}
            highlight={highlightBlue}
            unavailable={typeof metrics.pr_auc !== 'number'}
          />
        </div>
      )}

      <ConfusionMatrix
        matrix={metrics.confusion_matrix}
        title={`${title} Confusion Matrix`}
        highlightBlue={highlightBlue}
      />
    </div>
  );
}

export default function Ensemble() {
  const navigate = useNavigate();
  const { health, refreshNonce } = useOutletContext();

  const [jobState, setJobState] = useState({ status: 'idle', result: null, error: null });
  const [artifactStatus, setArtifactStatus] = useState(null);
  const [artifactCheckError, setArtifactCheckError] = useState(null);
  const [isCheckingArtifacts, setIsCheckingArtifacts] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const data = await getEnsembleStatus();
      setJobState({
        status: data?.status || 'idle',
        result: data?.result ?? null,
        error: data?.error ?? null,
      });
      setApiError(null);
    } catch (err) {
      const parsed = extractApiError(err);
      setApiError(parsed.message);
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  const fetchArtifactStatus = useCallback(async () => {
    setIsCheckingArtifacts(true);
    try {
      const data = await getEnsembleArtifactStatus();
      setArtifactStatus(data);
      setArtifactCheckError(null);
    } catch (err) {
      const parsed = extractApiError(err);
      setArtifactStatus(null);
      setArtifactCheckError(parsed.message);
    } finally {
      setIsCheckingArtifacts(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    fetchArtifactStatus();
  }, [fetchStatus, fetchArtifactStatus, refreshNonce]);

  const isRunning = jobState.status === 'running';

  usePolling(fetchStatus, 2500, isRunning);

  const handleStartEnsemble = async () => {
    if (isRunning || isStarting) return;
    setIsStarting(true);
    setApiError(null);
    try {
      await startEnsemble();
      setConfirmOpen(false);
      await fetchStatus();
    } catch (err) {
      const parsed = extractApiError(err);
      setApiError(parsed.message);
      setConfirmOpen(false);
      await fetchStatus();
      await fetchArtifactStatus();
    } finally {
      setIsStarting(false);
    }
  };

  const statusMeta = getJobStatusMeta(jobState.status);
  const softVoting = jobState.result?.soft_voting;
  const stacking = jobState.result?.stacking;

  return (
    <div className="space-y-6">
      {apiError && (
        <ErrorState
          title="Ensemble API Error"
          message={apiError}
          onRetry={fetchStatus}
          compact
        />
      )}

      <div className={`flex items-start gap-3 rounded-xl border p-4 ${
        artifactStatus?.present
          ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/20'
          : 'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/20'
      }`}>
        {artifactStatus?.present ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        )}
        <div className={`text-xs leading-relaxed ${
          artifactStatus?.present
            ? 'text-emerald-900 dark:text-emerald-200'
            : 'text-amber-900 dark:text-amber-200'
        }`}>
          <span className="font-semibold">
            {isCheckingArtifacts
              ? 'Checking training artifacts...'
              : artifactCheckError
              ? 'Could not verify training artifacts'
              : artifactStatus?.present
              ? 'Training artifact available'
              : 'Training artifact required'}
          </span>{' '}
          {artifactCheckError ? (
            artifactCheckError
          ) : (
            <>
              Ensemble evaluation requires{' '}
              <code className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
                artifactStatus?.present
                  ? 'bg-emerald-100 dark:bg-emerald-900/40'
                  : 'bg-amber-100 dark:bg-amber-900/40'
              }`}>
                {artifactStatus?.path || 'models/tuned_ensemble_models.pkl'}
              </code>
              {isCheckingArtifacts
                ? '.'
                : artifactStatus?.present
                ? ' and it is present.'
                : '. Run the training pipeline before starting evaluation.'}
            </>
          )}
          {!isCheckingArtifacts && (
            <button
              type="button"
              onClick={fetchArtifactStatus}
              className="ml-2 font-semibold underline underline-offset-2"
            >
              Check again
            </button>
          )}
        </div>
      </div>

      {/* Control Card */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] text-[#171717] dark:border-neutral-700 dark:bg-neutral-900 dark:text-[#F5F5F5]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
                  Ensemble Evaluation Runner
                </h2>
                <StatusBadge
                  tone={statusMeta.tone}
                  label={isInitialLoading ? 'Checking...' : statusMeta.label}
                  pulse={isRunning}
                  spinning={isRunning || isInitialLoading}
                  size="md"
                />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
                Runs Soft Voting (XGBoost, CatBoost, LightGBM) and 5-Fold Stacking (XGBoost, KNN,
                Logistic Regression, Random Forest) via{' '}
                <code className="rounded bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[11px] text-[#171717] dark:bg-neutral-800 dark:text-neutral-200">
                  POST /api/ensemble/start
                </code>
                .
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/logs')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] transition-all duration-150 hover:bg-[#F5F5F5] active:scale-[0.98] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Terminal className="h-3.5 w-3.5 text-[#737373]" />
              Live Logs
            </button>

            <button
              type="button"
              disabled={
                !health.isHealthy ||
                isRunning ||
                isStarting ||
                isCheckingArtifacts ||
                artifactStatus?.present !== true ||
                Boolean(artifactCheckError)
              }
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-all duration-150 hover:bg-[#1D4ED8] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Play className="h-3.5 w-3.5" />
              {isRunning
                ? 'Evaluating Ensembles...'
                : isStarting
                ? 'Starting...'
                : 'Start Ensemble Evaluation'}
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-[#E5E5E5] pt-5 dark:border-neutral-800">
          {isRunning && (
            <div className="space-y-3 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-4 dark:border-blue-900/60 dark:bg-blue-950/25">
              <IndeterminateProgress label="Evaluating Soft Voting and Stacking ensembles (polling every 2.5s)..." />
              <p className="text-xs text-[#525252] dark:text-[#A3A3A3]">
                Stacking fits a 5-fold StratifiedKFold meta-classifier over the base estimators.
                Progress percentage is not exposed by the backend.
              </p>
            </div>
          )}

          {jobState.status === 'idle' && (
            <div className="flex items-start gap-3 rounded-xl border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#737373]" />
              <div>
                <h3 className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
                  Ensemble Evaluation Idle
                </h3>
                <p className="mt-1 text-xs text-[#737373] dark:text-[#A3A3A3]">
                  Start evaluation to compute Soft Voting and Stacking performance on the test
                  split.
                </p>
              </div>
            </div>
          )}

          {jobState.status === 'completed' && (
            <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h3 className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                    Ensemble Evaluation Completed
                  </h3>
                  <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300/90">
                    Results for both Soft Voting and Stacking are displayed below and available in
                    Performance Metrics.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/metrics')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3.5 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50 dark:border-emerald-800 dark:bg-neutral-900 dark:text-emerald-300"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Open Performance Metrics
              </button>
            </div>
          )}

          {jobState.status === 'failed' && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4 dark:border-red-900/60 dark:bg-red-950/25">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <div>
                <h3 className="text-xs font-semibold text-red-900 dark:text-red-200">
                  Ensemble Evaluation Failed
                </h3>
                <p className="mt-1 font-mono text-xs leading-relaxed text-red-700 dark:text-red-300">
                  {jobState.error || 'Unknown backend error during ensemble evaluation.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Results Display */}
      {jobState.status === 'completed' && (softVoting || stacking) && (
        <section className="space-y-6">
          <MetricsComparisonChart softVoting={softVoting} stacking={stacking} />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <EnsembleResultBlock
              title="Soft Voting Ensemble"
              subtitle="Mean probability blend of tuned XGBoost, CatBoost, and LightGBM"
              metrics={softVoting}
              highlightBlue={false}
              includeAuc={false}
            />
            <EnsembleResultBlock
              title="Stacking Ensemble"
              subtitle="5-Fold StratifiedKFold StackingClassifier with LogisticRegression meta-learner"
              metrics={stacking}
              highlightBlue
              includeAuc
            />
          </div>
        </section>
      )}

      <ConfirmationModal
        isOpen={confirmOpen}
        title="Start Ensemble Evaluation?"
        description="This triggers Soft Voting and 5-Fold Stacking evaluation on the backend using saved training artifacts. Duplicate requests are blocked while running."
        confirmLabel="Run Ensemble Evaluation"
        tone="blue"
        isLoading={isStarting}
        onConfirm={handleStartEnsemble}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
