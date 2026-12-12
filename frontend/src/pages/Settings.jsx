import { Sun, Moon, Info, Shield } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

const FRONTEND_VERSION = '1.0.0';

export default function Settings() {
  const { theme, setTheme } = useTheme();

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
    </div>
  );
}
