import { Loader2 } from 'lucide-react';

export function IndeterminateProgress({ label = 'Processing in background...' }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs text-[#525252] dark:text-neutral-300">
        <span className="inline-flex items-center gap-2 font-medium">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
          {label}
        </span>
        <span className="font-mono text-[11px] text-[#737373] dark:text-[#A3A3A3]">
          Active worker
        </span>
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#EEEEEE] dark:bg-neutral-800">
        <div className="animate-indeterminate h-full w-2/5 rounded-full bg-[#2563EB]" />
      </div>
    </div>
  );
}

export default function LoadingState({ message = 'Loading telemetry...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-white px-6 py-14 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
      <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
      <p className="mt-3 text-xs font-medium text-[#737373] dark:text-[#A3A3A3]">{message}</p>
    </div>
  );
}
