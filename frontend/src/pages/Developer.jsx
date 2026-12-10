import { useState } from 'react';
import { Mail, Copy, Check, ArrowUpRight } from 'lucide-react';
import AsciiAnimation from '../components/AsciiAnimation';

const DEVELOPER = {
  name: 'Saurabh Lokhande',
  initials: 'SL',
  role: 'ML & Full-Stack Engineer',
  email: 'saurabhlokhande664@gmail.com',
  linkedin: 'https://www.linkedin.com/in/saurabh-lokhande-111459376/',
  github: 'https://github.com/SaurabhLokhande2408',
};

const TECHNICAL_STACK = [
  {
    category: 'Programming Languages',
    items: ['Python', 'C++', 'Java (Basics)'],
  },
  {
    category: 'Frontend Development',
    items: ['React.js'],
  },
  {
    category: 'Backend Development',
    items: ['FastAPI', 'REST APIs', 'JWT Authentication', 'SQLAlchemy'],
  },
  {
    category: 'Machine Learning & NLP',
    items: ['NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn', 'XGBoost', 'CatBoost', 'LightGBM', 'NLP'],
  },
  {
    category: 'Cloud & Deployment',
    items: ['AWS', 'Vercel', 'Railway'],
  },
  {
    category: 'Developer Tools',
    items: ['Git', 'GitHub', 'VS Code', 'Conda', 'pip', 'npm', 'Uvicorn'],
  },
];

function LinkedInIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function GitHubIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33c.85 0 1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

export default function Developer() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Hero Card */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            {!avatarError ? (
              <img
                src="/profile.jpg"
                alt={DEVELOPER.name}
                onError={() => setAvatarError(true)}
                className="h-16 w-16 shrink-0 rounded-2xl border border-[#E5E5E5] object-cover dark:border-neutral-700"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#171717] text-base font-semibold tracking-tight text-white dark:bg-white dark:text-[#171717]">
                {DEVELOPER.initials}
              </div>
            )}
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
                  {DEVELOPER.name}
                </h2>
                <span className="inline-flex items-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1D4ED8] dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
                  {DEVELOPER.role}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#525252] dark:text-[#A3A3A3] sm:text-[13px]">
                I designed and built the{' '}
                <span className="font-medium text-[#171717] dark:text-[#F5F5F5]">
                  Customer Churn Prediction Engine
                </span>
                —combining an end-to-end scikit-learn & gradient-boosting ML pipeline with a
                FastAPI orchestration backend and this real-time analytics console.
              </p>
            </div>
          </div>

          {/* Contact & Social Links */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={DEVELOPER.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white transition-all duration-150 hover:bg-[#1D4ED8] active:scale-[0.98]"
            >
              <LinkedInIcon className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
            </a>

            <a
              href={DEVELOPER.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#171717] px-3.5 py-2 text-xs font-medium text-white transition-all duration-150 hover:bg-neutral-800 active:scale-[0.98] dark:bg-white dark:text-[#171717] dark:hover:bg-neutral-200"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
            </a>

            <a
              href={`mailto:${DEVELOPER.email}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] transition-all duration-150 hover:bg-[#F5F5F5] active:scale-[0.98] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Mail className="h-3.5 w-3.5 text-[#737373]" />
              <span>{DEVELOPER.email}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              title="Copy email address"
              aria-label="Copy email address"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#525252] transition-all duration-150 hover:bg-[#F5F5F5] hover:text-[#171717] active:scale-[0.97] dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Technical Stack */}
      <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
        <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
          Technical Stack
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TECHNICAL_STACK.map((group) => (
            <div
              key={group.category}
              className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 p-4 dark:border-neutral-800 dark:bg-neutral-900/70"
            >
              <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
                {group.category}
              </h4>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-md border border-[#E5E5E5] bg-white px-2 py-0.5 text-xs font-medium text-[#171717] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ASCII Animation Terminal Window */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#141414] shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-neutral-800">
        <div className="flex items-center border-b border-neutral-800 bg-[#1A1A1A] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-600" />
          </div>
        </div>

        <div className="flex min-h-[320px] flex-col items-center justify-center p-4">
          <AsciiAnimation
            src="/animation.webp"
            alt="ASCII animation of developer working"
            columns={92}
          />
        </div>
      </section>
    </div>
  );
}
