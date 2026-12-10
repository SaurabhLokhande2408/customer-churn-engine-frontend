import { Check, Loader2, X, Circle } from 'lucide-react';
import StatusBadge from './StatusBadge';

function resolveTrainingSubstageState(trainingStatus, isBackendHealthy) {
  if (!isBackendHealthy) {
    return { status: 'idle', label: 'Unknown', tone: 'neutral' };
  }
  switch (trainingStatus) {
    case 'running':
      return { status: 'active', label: 'Running', tone: 'blue' };
    case 'completed':
      return { status: 'completed', label: 'Completed', tone: 'emerald' };
    case 'failed':
      return { status: 'failed', label: 'Failed', tone: 'rose' };
    case 'idle':
    default:
      return { status: 'idle', label: 'Idle', tone: 'neutral' };
  }
}

function resolveEnsembleStageState(ensembleStatus, isBackendHealthy) {
  if (!isBackendHealthy) {
    return { status: 'idle', label: 'Unknown', tone: 'neutral' };
  }
  switch (ensembleStatus) {
    case 'running':
      return { status: 'active', label: 'Running', tone: 'blue' };
    case 'completed':
      return { status: 'completed', label: 'Completed', tone: 'emerald' };
    case 'failed':
      return { status: 'failed', label: 'Failed', tone: 'rose' };
    case 'idle':
    default:
      return { status: 'idle', label: 'Idle', tone: 'neutral' };
  }
}

function resolveMetricsStageState(metricsAvailable, ensembleStatus, isBackendHealthy) {
  if (!isBackendHealthy) {
    return { status: 'idle', label: 'Unknown', tone: 'neutral' };
  }
  if (metricsAvailable) {
    return { status: 'completed', label: 'Available', tone: 'emerald' };
  }
  if (ensembleStatus === 'running') {
    return { status: 'active', label: 'Pending', tone: 'blue' };
  }
  if (ensembleStatus === 'failed') {
    return { status: 'failed', label: 'Unavailable', tone: 'rose' };
  }
  return { status: 'idle', label: 'Unavailable', tone: 'neutral' };
}

function StageNode({ status }) {
  if (status === 'completed') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white dark:bg-emerald-500">
        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
      </span>
    );
  }
  if (status === 'active') {
    return (
      <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#2563EB]/40" />
        <Loader2 className="relative h-3.5 w-3.5 animate-spin" />
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600 text-white dark:bg-red-500">
        <X className="h-3.5 w-3.5 stroke-[2.5]" />
      </span>
    );
  }
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D4D4D4] bg-white text-[#A3A3A3] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-500">
      <Circle className="h-2 w-2 fill-current" />
    </span>
  );
}

export default function PipelineFlow({
  trainingStatus = 'idle',
  ensembleStatus = 'idle',
  metricsAvailable = false,
  isBackendHealthy = false,
}) {
  const trainState = resolveTrainingSubstageState(trainingStatus, isBackendHealthy);
  const ensembleState = resolveEnsembleStageState(ensembleStatus, isBackendHealthy);
  const metricsState = resolveMetricsStageState(
    metricsAvailable,
    ensembleStatus,
    isBackendHealthy
  );

  const stages = [
    {
      id: 'data',
      title: 'Data Processing',
      caption: 'Cleaning & feature split',
      state: trainState,
    },
    {
      id: 'training',
      title: 'Model Training',
      caption: '9 classifiers + K-Fold CV',
      state: trainState,
    },
    {
      id: 'tuning',
      title: 'Hyperparameter Tuning',
      caption: '5 tuned models & artifacts',
      state: trainState,
    },
    {
      id: 'ensemble',
      title: 'Ensemble Evaluation',
      caption: 'Soft Voting & Stacking',
      state: ensembleState,
    },
    {
      id: 'metrics',
      title: 'Performance Metrics',
      caption: 'Scores & confusion matrix',
      state: metricsState,
    },
  ];

  return (
    <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
            ML Pipeline Workflow
          </h2>
          <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
            Stages reflect confirmed execution status from the active backend session
          </p>
        </div>
      </div>

      {/* Horizontal workflow on lg+, vertical clean list on mobile */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5 lg:gap-0">
        {stages.map((stage, idx) => {
          const isCompleted = stage.state.status === 'completed';
          const isActive = stage.state.status === 'active';
          const connectorColor = isCompleted
            ? 'bg-emerald-500/50'
            : isActive
            ? 'bg-[#2563EB]/40'
            : 'bg-[#E5E5E5] dark:bg-neutral-800';

          return (
            <div key={stage.id} className="relative flex items-start gap-3 lg:flex-col lg:gap-0">
              {/* Top row: node + horizontal connector */}
              <div className="flex items-center lg:w-full">
                <StageNode status={stage.state.status} />
                {idx < stages.length - 1 && (
                  <div className={`hidden h-px flex-1 mx-2 lg:block ${connectorColor}`} />
                )}
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1 lg:mt-3 lg:pr-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
                    {stage.title}
                  </h3>
                  <StatusBadge tone={stage.state.tone} label={stage.state.label} />
                </div>
                <p className="mt-1 text-[11px] text-[#737373] dark:text-[#A3A3A3]">
                  {stage.caption}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
