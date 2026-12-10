import StatusBadge from './StatusBadge';

export default function StatusCard({
  title,
  value,
  subtitle,
  badgeLabel,
  tone = 'neutral',
  pulse = false,
  spinning = false,
  icon: Icon,
  onClick,
}) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group w-full rounded-xl border border-[#E5E5E5] bg-white p-5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-150 dark:border-neutral-800 dark:bg-[#141414] ${
        onClick
          ? 'cursor-pointer hover:-translate-y-0.5 hover:border-[#D4D4D4] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:hover:border-neutral-700'
          : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#737373] dark:text-[#A3A3A3]">
          {Icon && <Icon className="h-4 w-4 shrink-0" />}
          <span className="text-xs font-medium">{title}</span>
        </div>
        {badgeLabel && (
          <StatusBadge
            tone={tone}
            label={badgeLabel}
            pulse={pulse}
            spinning={spinning}
          />
        )}
      </div>

      <div className="mt-3.5">
        <p className="text-2xl font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
          {value}
        </p>
        {subtitle && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
            {subtitle}
          </p>
        )}
      </div>
    </Tag>
  );
}
