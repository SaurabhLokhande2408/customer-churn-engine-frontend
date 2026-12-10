import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Cpu,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  Terminal,
  Layers,
} from 'lucide-react';
import { getTrainingStatus, startTraining } from '../api/training';
import { extractApiError } from '../api/axios';
import { usePolling } from '../hooks/usePolling';
import { getJobStatusMeta } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import { IndeterminateProgress } from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import ConfirmationModal from '../components/ConfirmationModal';

const PIPELINE_STEPS = [
  'Data Loading & Leakage-Safe Train/Test Split',
  'Preprocessing & Feature Engineering Fit/Transform',
  '9 Baseline Models + 5-Fold Cross-Validation (KNN, LogReg, DT, RF, SVM, NB, XGBoost, CatBoost, LightGBM)',
  'Hyperparameter Optimization (XGBoost, CatBoost, LightGBM, Random Forest, Logistic Regression)',
  'Sanity Verification & Artifact Persistence (models/tuned_ensemble_models.pkl)',
];

export default function Training() {
  const navigate = useNavigate();
  const { health, refreshNonce } = useOutletContext();

  const [jobState, setJobState] = useState({ status: 'idle', result: null, error: null });
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const data = await getTrainingStatus();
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

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus, refreshNonce]);

  const isRunning = jobState.status === 'running';

  usePolling(fetchStatus, 2500, isRunning);

  const handleStartTraining = async () => {
    if (isRunning || isStarting) return;
    setIsStarting(true);
    setApiError(null);
    try {
      await startTraining();
      setConfirmOpen(false);
      await fetchStatus();
    } catch (err) {
      const parsed = extractApiError(err);
      setApiError(parsed.message);
      setConfirmOpen(false);
      await fetchStatus();
    } finally {
      setIsStarting(false);
    }
  };

  const statusMeta = getJobStatusMeta(jobState.status);

  return (
    <div className="space-y-6">
      {apiError && (
        <ErrorState
          title="Training API Error"
          message={apiError}
          onRetry={fetchStatus}
          compact
        />
      )}

      {/* Control Card */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] text-[#171717] dark:border-neutral-700 dark:bg-neutral-900 dark:text-[#F5F5F5]">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
                  Training Orchestration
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
                Executes the training and hyperparameter tuning pipeline via{' '}
                <code className="rounded bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[11px] text-[#171717] dark:bg-neutral-800 dark:text-neutral-200">
                  POST /api/training/start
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
              disabled={!health.isHealthy || isRunning || isStarting}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-2 text-xs font-medium text-white transition-all duration-150 hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-white dark:text-[#171717] dark:hover:bg-neutral-200"
            >
              <Play className="h-3.5 w-3.5" />
              {isRunning ? 'Training Running...' : isStarting ? 'Starting...' : 'Start Training'}
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-[#E5E5E5] pt-5 dark:border-neutral-800">
          {isRunning && (
            <div className="space-y-3 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-4 dark:border-blue-900/60 dark:bg-blue-950/25">
              <IndeterminateProgress label="Model training and hyperparameter tuning in progress (polling every 2.5s)..." />
              <p className="text-xs text-[#525252] dark:text-[#A3A3A3]">
                The backend does not emit step-by-step percentage progress. Open{' '}
                <button
                  type="button"
                  onClick={() => navigate('/logs')}
                  className="font-medium text-[#2563EB] underline-offset-2 hover:underline dark:text-blue-400"
                >
                  Live Logs
                </button>{' '}
                to inspect real-time model scores.
              </p>
            </div>
          )}

          {jobState.status === 'idle' && (
            <div className="flex items-start gap-3 rounded-xl border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#737373]" />
              <div>
                <h3 className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
                  Worker Idle
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
                  No training run has been triggered in this backend session. Click Start Training
                  to execute full model training and hyperparameter tuning.
                </p>
              </div>
            </div>
          )}

          {jobState.status === 'completed' && (
            <div className="flex flex-col gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h3 className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                    Training Completed
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-800 dark:text-emerald-300/90">
                    {jobState.result || 'Training completed successfully.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/ensemble')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3.5 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50 dark:border-emerald-800 dark:bg-neutral-900 dark:text-emerald-300"
              >
                <Layers className="h-3.5 w-3.5" />
                Proceed to Ensemble
              </button>
            </div>
          )}

          {jobState.status === 'failed' && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4 dark:border-red-900/60 dark:bg-red-950/25">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <div>
                <h3 className="text-xs font-semibold text-red-900 dark:text-red-200">
                  Training Failed
                </h3>
                <p className="mt-1 font-mono text-xs leading-relaxed text-red-700 dark:text-red-300">
                  {jobState.error || 'Unknown backend error during training.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Pipeline Scope Reference */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
          Backend Training Scope
        </h3>
        <p className="mt-0.5 text-xs text-[#737373] dark:text-[#A3A3A3]">
          Sequential stages executed by the training worker
        </p>

        <ol className="mt-4 divide-y divide-[#E5E5E5] rounded-xl border border-[#E5E5E5] dark:divide-neutral-800 dark:border-neutral-800">
          {PIPELINE_STEPS.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3.5 px-4 py-3 text-xs text-[#171717] dark:text-neutral-200"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F5F5F5] font-mono text-[11px] font-medium text-[#737373] dark:bg-neutral-800 dark:text-neutral-400">
                {index + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <ConfirmationModal
        isOpen={confirmOpen}
        title="Start Model Training?"
        description="This launches the backend training thread across 9 classifiers and 5 hyperparameter searches. Duplicate training runs are blocked while a job is active."
        confirmLabel="Launch Training"
        tone="primary"
        isLoading={isStarting}
        onConfirm={handleStartTraining}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
