import { Loader2 } from 'lucide-react';

const TONE_CLASSES = {
  blue: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE] dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900',
  emerald:
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
  amber:
    'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
  rose: 'bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900',
  neutral:
    'bg-[#F5F5F5] text-[#525252] border-[#E5E5E5] dark:bg-neutral-900 dark:text-neutral-300 dark:border-neutral-800',
};

const DOT_CLASSES = {
  blue: 'bg-[#2563EB]',
  emerald: 'bg-emerald-600 dark:bg-emerald-400',
  amber: 'bg-amber-500',
  rose: 'bg-red-600 dark:bg-red-400',
  neutral: 'bg-[#A3A3A3]',
};

export default function StatusBadge({
  tone = 'neutral',
  label,
  pulse = false,
  spinning = false,
  size = 'sm',
}) {
  const padding = size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${padding} ${
        TONE_CLASSES[tone] || TONE_CLASSES.neutral
      }`}
    >
      {spinning ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : (
        <span className="relative flex h-1.5 w-1.5">
          {pulse && (
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                DOT_CLASSES[tone] || DOT_CLASSES.neutral
              }`}
            />
          )}
          <span
            className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
              DOT_CLASSES[tone] || DOT_CLASSES.neutral
            }`}
          />
        </span>
      )}
      <span>{label}</span>
    </span>
  );
}
