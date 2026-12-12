import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Activity,
  Cpu,
  Layers,
  BarChart3,
  Play,
  Terminal,
  ArrowUpRight,
} from 'lucide-react';
import { getTrainingStatus, startTraining } from '../api/training';
import { getEnsembleStatus, startEnsemble } from '../api/ensemble';
import { getMetrics } from '../api/metrics';
import { extractApiError } from '../api/axios';
import { usePolling } from '../hooks/usePolling';
import { formatPercent, getJobStatusMeta } from '../utils/formatters';
import StatusCard from '../components/StatusCard';
import PipelineFlow from '../components/PipelineFlow';
import ConfirmationModal from '../components/ConfirmationModal';
import ErrorState from '../components/ErrorState';

export default function Dashboard() {
  const navigate = useNavigate();
  const { health, refreshNonce, sessionResetNonce } = useOutletContext();

  const [trainingState, setTrainingState] = useState({ status: 'idle', result: null, error: null });
  const [ensembleState, setEnsembleState] = useState({ status: 'idle', result: null, error: null });
  const [metricsState, setMetricsState] = useState({
    available: false,
    metrics: null,
    reason: 'Checking metrics availability...',
  });
  const [actionError, setActionError] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadDashboardTelemetry = useCallback(async () => {
    try {
      const [trainRes, ensRes] = await Promise.all([
        getTrainingStatus(),
        getEnsembleStatus(),
      ]);
      setTrainingState(trainRes);
      setEnsembleState(ensRes);

      try {
        const metricsRes = await getMetrics();
        setMetricsState({
          available: true,
          metrics: metricsRes?.metrics || null,
          reason: 'Evaluation metrics ready to inspect.',
        });
      } catch (mErr) {
        const parsed = extractApiError(mErr);
        setMetricsState({
          available: false,
          metrics: null,
          reason: parsed.message,
        });
      }
    } catch {
      // Telemetry unavailable; status cards reflect current availability
    }
  }, []);

  useEffect(() => {
    loadDashboardTelemetry();
  }, [loadDashboardTelemetry, refreshNonce]);

  useEffect(() => {
    if (sessionResetNonce > 0) {
      setActionError(null);
      setConfirmAction(null);
      setTrainingState({ status: 'idle', result: null, error: null });
      setEnsembleState({ status: 'idle', result: null, error: null });
      setMetricsState({
        available: false,
        metrics: null,
        reason: 'No metrics available yet.',
      });
    }
  }, [sessionResetNonce]);

  const anyRunning =
    trainingState?.status === 'running' || ensembleState?.status === 'running';

  usePolling(loadDashboardTelemetry, 3000, anyRunning);

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setIsSubmitting(true);
    setActionError(null);
    try {
      if (confirmAction === 'training') {
        await startTraining();
        setConfirmAction(null);
        await loadDashboardTelemetry();
      } else if (confirmAction === 'ensemble') {
        await startEnsemble();
        setConfirmAction(null);
        await loadDashboardTelemetry();
      }
    } catch (err) {
      const parsed = extractApiError(err);
      setActionError(parsed.message);
      setConfirmAction(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const trainMeta = getJobStatusMeta(trainingState?.status);
  const ensMeta = getJobStatusMeta(ensembleState?.status);

  const healthCardTone =
    health.status === 'healthy'
      ? 'emerald'
      : health.status === 'checking'
      ? 'blue'
      : 'rose';

  const evalTone = metricsState.available
    ? 'emerald'
    : ensembleState?.status === 'running'
    ? 'blue'
    : ensembleState?.status === 'failed'
    ? 'rose'
    : 'neutral';

  const softVoting = metricsState.metrics?.soft_voting;
  const stacking = metricsState.metrics?.stacking;

  return (
    <div className="space-y-6">
      {/* Subtle Welcome Header with restrained glass-like blue orb */}
      <section className="relative overflow-hidden rounded-xl border border-[#E5E5E5] bg-white px-6 py-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 right-6 h-36 w-36 rounded-full bg-[radial-gradient(circle_at_35%_35%,#EFF6FF_0%,#DBEAFE_45%,#93C5FD_100%)] opacity-70 blur-[1px] dark:opacity-15"
        />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
              Customer Churn Prediction Engine
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
              Monitor model training, orchestrate Soft Voting and Stacking ensemble evaluations, and
              inspect live execution telemetry.
            </p>
          </div>
          {anyRunning && (
            <span className="inline-flex shrink-0 items-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 font-mono text-[11px] font-medium text-[#1D4ED8] dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
              Polling active job (3s)
            </span>
          )}
        </div>
      </section>

      {actionError && (
        <ErrorState
          title="Operation rejected by backend"
          message={actionError}
          onRetry={() => setActionError(null)}
          compact
        />
      )}

      {/* Status Overview */}
      <section>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatusCard
            title="Backend Health"
            value={
              health.status === 'healthy'
                ? 'Operational'
                : health.status === 'checking'
                ? 'Connecting...'
                : 'Offline'
            }
            subtitle={health.message}
            badgeLabel={
              health.status === 'healthy'
                ? 'Healthy'
                : health.status === 'checking'
                ? 'Checking'
                : 'Offline'
            }
            tone={healthCardTone}
            spinning={health.status === 'checking'}
            icon={Activity}
            onClick={() => navigate('/settings')}
          />

          <StatusCard
            title="Model Training"
            value={trainMeta.label}
            subtitle={
              trainingState?.error
                ? trainingState.error
                : trainingState?.result || trainMeta.description
            }
            badgeLabel={trainMeta.label}
            tone={trainMeta.tone}
            pulse={trainingState?.status === 'running'}
            spinning={trainingState?.status === 'running'}
            icon={Cpu}
            onClick={() => navigate('/training')}
          />

          <StatusCard
            title="Ensemble Evaluation"
            value={ensMeta.label}
            subtitle={
              ensembleState?.error
                ? ensembleState.error
                : ensembleState?.status === 'completed'
                ? 'Soft Voting & Stacking results ready.'
                : ensMeta.description
            }
            badgeLabel={ensMeta.label}
            tone={ensMeta.tone}
            pulse={ensembleState?.status === 'running'}
            spinning={ensembleState?.status === 'running'}
            icon={Layers}
            onClick={() => navigate('/ensemble')}
          />

          <StatusCard
            title="Evaluation Metrics"
            value={metricsState.available ? 'Available' : 'Unavailable'}
            subtitle={metricsState.reason}
            badgeLabel={metricsState.available ? 'Ready' : 'Pending'}
            tone={evalTone}
            icon={BarChart3}
            onClick={() => navigate('/metrics')}
          />
        </div>
      </section>

      {/* ML Pipeline Flow */}
      <section>
        <PipelineFlow
          trainingStatus={trainingState?.status}
          ensembleStatus={ensembleState?.status}
          metricsAvailable={metricsState.available}
          isBackendHealthy={health.isHealthy}
        />
      </section>

      {/* Quick Actions + Snapshot */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414] lg:col-span-7">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
              Quick Actions
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
              Execute backend ML pipelines or inspect diagnostics
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={!health.isHealthy || trainingState?.status === 'running'}
              onClick={() => setConfirmAction('training')}
              className="group flex items-start justify-between rounded-xl border border-[#171717] bg-[#171717] p-4 text-left text-white transition-all duration-150 hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 dark:border-white dark:bg-white dark:text-[#171717] dark:hover:bg-neutral-200"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Play className="h-3.5 w-3.5" />
                  <span>Start Training</span>
                </div>
                <p className="mt-1 text-[11px] opacity-75">
                  {trainingState?.status === 'running'
                    ? 'Training job is currently running'
                    : '9 base models & 5-model tuning'}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              disabled={!health.isHealthy || ensembleState?.status === 'running'}
              onClick={() => setConfirmAction('ensemble')}
              className="group flex items-start justify-between rounded-xl border border-[#2563EB] bg-[#2563EB] p-4 text-left text-white transition-all duration-150 hover:bg-[#1D4ED8] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Run Ensemble Evaluation</span>
                </div>
                <p className="mt-1 text-[11px] text-blue-100">
                  {ensembleState?.status === 'running'
                    ? 'Ensemble job is currently running'
                    : 'Evaluate Soft Voting & Stacking'}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-blue-100 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/metrics')}
              className="group flex items-start justify-between rounded-xl border border-[#E5E5E5] bg-white p-4 text-left transition-all duration-150 hover:border-[#D4D4D4] hover:bg-[#F5F5F5]/60 active:scale-[0.99] dark:border-neutral-800 dark:bg-[#141414] dark:hover:bg-neutral-900"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
                  <BarChart3 className="h-3.5 w-3.5 text-[#737373]" />
                  <span>View Performance Metrics</span>
                </div>
                <p className="mt-1 text-[11px] text-[#737373] dark:text-[#A3A3A3]">
                  Inspect charts & confusion matrices
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A3A3A3] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/logs')}
              className="group flex items-start justify-between rounded-xl border border-[#E5E5E5] bg-white p-4 text-left transition-all duration-150 hover:border-[#D4D4D4] hover:bg-[#F5F5F5]/60 active:scale-[0.99] dark:border-neutral-800 dark:bg-[#141414] dark:hover:bg-neutral-900"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
                  <Terminal className="h-3.5 w-3.5 text-[#737373]" />
                  <span>Open Live Logs</span>
                </div>
                <p className="mt-1 text-[11px] text-[#737373] dark:text-[#A3A3A3]">
                  Stream real-time worker output
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A3A3A3] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Evaluation Snapshot */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414] lg:col-span-5">
          <div>
            <h2 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
              Evaluation Snapshot
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
              Latest ensemble results from the current session
            </p>

            {metricsState.available && (softVoting || stacking) ? (
              <div className="mt-4 space-y-3">
                <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-3.5 dark:border-neutral-800 dark:bg-neutral-900">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
                      Soft Voting
                    </span>
                    <span className="font-mono text-[11px] text-[#737373]">
                      XGB + CatBoost + LGBM
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
                    <div>
                      <span className="text-[#737373]">Accuracy </span>
                      <span className="font-semibold text-[#171717] dark:text-[#F5F5F5]">
                        {formatPercent(softVoting?.accuracy)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#737373]">F1 Score </span>
                      <span className="font-semibold text-[#171717] dark:text-[#F5F5F5]">
                        {formatPercent(softVoting?.f1_score)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#DBEAFE] bg-[#EFF6FF]/60 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/25">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#172554] dark:text-blue-200">
                      Stacking Ensemble
                    </span>
                    <span className="font-mono text-[11px] text-[#2563EB] dark:text-blue-400">
                      5-Fold Meta LR
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
                    <div>
                      <span className="text-[#737373] dark:text-neutral-400">Accuracy </span>
                      <span className="font-semibold text-[#171717] dark:text-[#F5F5F5]">
                        {formatPercent(stacking?.accuracy)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#737373] dark:text-neutral-400">F1 Score </span>
                      <span className="font-semibold text-[#171717] dark:text-[#F5F5F5]">
                        {formatPercent(stacking?.f1_score)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-[#D4D4D4] bg-[#F5F5F5]/50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
                <p className="text-xs font-medium text-[#171717] dark:text-[#F5F5F5]">
                  No evaluation metrics loaded
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
                  {metricsState.reason}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-[#E5E5E5] pt-3 text-[11px] text-[#A3A3A3] dark:border-neutral-800">
            Telemetry synced directly with FastAPI endpoints.
          </div>
        </div>
      </section>

      <ConfirmationModal
        isOpen={Boolean(confirmAction)}
        title={
          confirmAction === 'training'
            ? 'Start Model Training Pipeline?'
            : 'Run Ensemble Evaluation?'
        }
        description={
          confirmAction === 'training'
            ? 'This triggers preprocessing, 9-model training with K-Fold cross-validation, and 5-model hyperparameter tuning on the backend.'
            : 'This evaluates the Soft Voting and Stacking ensembles using saved model artifacts (models/tuned_ensemble_models.pkl).'
        }
        confirmLabel={confirmAction === 'training' ? 'Start Training' : 'Run Evaluation'}
        tone={confirmAction === 'ensemble' ? 'blue' : 'primary'}
        isLoading={isSubmitting}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
