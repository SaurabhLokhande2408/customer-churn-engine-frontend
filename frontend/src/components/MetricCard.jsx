export default function MetricCard({
  label,
  value,
  rawDecimal,
  highlight = false,
  description,
  unavailable = false,
}) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors dark:bg-[#141414] ${
        highlight && !unavailable
          ? 'border-[#DBEAFE] dark:border-blue-900/60'
          : 'border-[#E5E5E5] dark:border-neutral-800'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3]">{label}</span>
        {rawDecimal && !unavailable && (
          <span className="font-mono text-[11px] text-[#A3A3A3] dark:text-neutral-500">
            {rawDecimal}
          </span>
        )}
      </div>

      <div className="mt-2">
        <span
          className={`text-2xl font-semibold tabular-nums tracking-tight ${
            unavailable
              ? 'text-[#A3A3A3] dark:text-neutral-600'
              : highlight
              ? 'text-[#2563EB] dark:text-[#60A5FA]'
              : 'text-[#171717] dark:text-[#F5F5F5]'
          }`}
        >
          {value}
        </span>
      </div>

      {description && (
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
          {description}
        </p>
      )}
    </div>
  );
}
