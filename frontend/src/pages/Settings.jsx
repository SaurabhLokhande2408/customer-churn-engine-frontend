import { Sun, Moon, Info, Shield, Power, Loader2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

const FRONTEND_VERSION = '1.0.0';

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { openCloseSessionModal, isClosingSession } = useOutletContext();

  return (
    <div className="space-y-6">
      {/* Theme Preference */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <h2 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
          Theme Preference
        </h2>
        <p className="mt-1 text-xs text-[#737373] dark:text-[#A3A3A3]">
          Stored locally in your browser. Light enterprise workspace is enabled by default.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all duration-150 ${
              theme === 'light'
                ? 'border-[#2563EB] bg-[#EFF6FF]/60 ring-1 ring-[#2563EB]/20'
                : 'border-[#E5E5E5] hover:bg-[#F5F5F5] dark:border-neutral-800 dark:hover:bg-neutral-900'
            }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#2563EB]">
              <Sun className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
                Light Workspace (Default)
              </p>
              <p className="text-[11px] text-[#737373] dark:text-[#A3A3A3]">
                Crisp white cards with neutral borders and cool blue accents
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all duration-150 ${
              theme === 'dark'
                ? 'border-[#2563EB] bg-blue-950/30 ring-1 ring-[#2563EB]/30'
                : 'border-[#E5E5E5] hover:bg-[#F5F5F5] dark:border-neutral-800 dark:hover:bg-neutral-900'
            }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-700 bg-[#141414] text-neutral-200">
              <Moon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
                Dark Workspace
              </p>
              <p className="text-[11px] text-[#737373] dark:text-[#A3A3A3]">
                Low-glare charcoal surfaces for low-light environments
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Application Information */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-[#737373]" />
          <h2 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
            Application Information
          </h2>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <dt className="text-[11px] uppercase tracking-wider text-[#A3A3A3]">Platform</dt>
            <dd className="mt-1 text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
              MEOW – Model Evaluation & Optimization Workbench
            </dd>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <dt className="text-[11px] uppercase tracking-wider text-[#A3A3A3]">
              Frontend Version
            </dt>
            <dd className="mt-1 font-mono text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
              v{FRONTEND_VERSION}
            </dd>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <dt className="text-[11px] uppercase tracking-wider text-[#A3A3A3]">Frontend Stack</dt>
            <dd className="mt-1 text-xs font-medium text-[#525252] dark:text-neutral-300">
              React · Vite · Tailwind · Recharts
            </dd>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <dt className="text-[11px] uppercase tracking-wider text-[#A3A3A3]">Backend Service</dt>
            <dd className="mt-1 text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
              Customer Churn Prediction API
            </dd>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <dt className="text-[11px] uppercase tracking-wider text-[#A3A3A3]">
              Backend Version
            </dt>
            <dd className="mt-1 font-mono text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">
              v1.0.0
            </dd>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <dt className="text-[11px] uppercase tracking-wider text-[#A3A3A3]">
              Backend Stack
            </dt>
            <dd className="mt-1 text-xs font-medium leading-relaxed text-[#525252] dark:text-neutral-300">
              Python · FastAPI · Pydantic · WebSockets · Threading · Joblib
            </dd>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900 sm:col-span-2 lg:col-span-3">
            <dt className="text-[11px] uppercase tracking-wider text-[#A3A3A3]">
              ML Libraries, Models & Ensembles
            </dt>
            <dd className="mt-1 text-xs font-medium leading-relaxed text-[#525252] dark:text-neutral-300">
              NumPy · Pandas · Scikit-learn · XGBoost · CatBoost · LightGBM · Hyperparameter Tuning
              (RandomizedSearchCV) · Base Models (KNN, Logistic Regression, Decision Tree, Random
              Forest, SVM, Naive Bayes) · Ensembles (Soft Voting & 5-Fold StackingClassifier with
              Logistic Regression meta-learner)
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/50 p-3.5 text-xs text-[#737373] dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-[#A3A3A3]">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <p className="leading-relaxed">
            This frontend operates strictly as an observability and execution console over the
            existing FastAPI endpoints. Customer-level churn inference forms are reserved for a
            future phase once a prediction API endpoint is introduced.
          </p>
        </div>
      </section>

      {/* Session Management */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
              Session Management
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
              Stop any active training or ensemble evaluation job, clear generated artifacts and logs
              on the server, and reset the dashboard to a fresh idle session.
            </p>
          </div>
          <button
            type="button"
            onClick={openCloseSessionModal}
            disabled={isClosingSession}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700 transition-all duration-150 hover:border-red-300 hover:bg-red-100 active:scale-[0.98] disabled:opacity-60 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:border-red-800 dark:hover:bg-red-950/70"
          >
            {isClosingSession ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Power className="h-3.5 w-3.5" />
            )}
            Close Session
          </button>
        </div>
      </section>
    </div>
  );
}
