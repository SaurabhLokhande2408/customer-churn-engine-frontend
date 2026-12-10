import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useTheme } from '../../hooks/useTheme';
import { formatPercent } from '../../utils/formatters';

function RadarTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 shadow-md dark:border-neutral-700 dark:bg-[#171717]">
      <p className="mb-1 text-xs font-semibold text-[#171717] dark:text-[#F5F5F5]">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-[#737373] dark:text-[#A3A3A3]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#171717] dark:text-[#F5F5F5]">
              {formatPercent(entry.value, 2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function computeSpecificity(confusionMatrix) {
  if (
    !Array.isArray(confusionMatrix) ||
    confusionMatrix.length !== 2 ||
    !Array.isArray(confusionMatrix[0])
  ) {
    return null;
  }
  const tn = confusionMatrix[0][0];
  const fp = confusionMatrix[0][1];
  const denom = tn + fp;
  return denom > 0 ? tn / denom : null;
}

export default function MetricsRadarChart({ softVoting, stacking }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const primaryColor = isDark ? '#F5F5F5' : '#171717';
  const secondaryColor = isDark ? '#3B82F6' : '#2563EB';
  const gridColor = isDark ? '#262626' : '#E5E5E5';
  const tickColor = isDark ? '#A3A3A3' : '#737373';

  const data = [
    {
      dimension: 'Accuracy',
      softVoting: softVoting?.accuracy ?? null,
      stacking: stacking?.accuracy ?? null,
    },
    {
      dimension: 'Precision',
      softVoting: softVoting?.precision ?? null,
      stacking: stacking?.precision ?? null,
    },
    {
      dimension: 'Recall',
      softVoting: softVoting?.recall ?? null,
      stacking: stacking?.recall ?? null,
    },
    {
      dimension: 'F1 Score',
      softVoting: softVoting?.f1_score ?? null,
      stacking: stacking?.f1_score ?? null,
    },
    {
      dimension: 'Specificity',
      softVoting: computeSpecificity(softVoting?.confusion_matrix),
      stacking: computeSpecificity(stacking?.confusion_matrix),
    },
  ].filter((item) => item.softVoting !== null && item.stacking !== null);

  if (data.length < 3) {
    return null;
  }

  return (
    <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#141414]">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F5]">
          Classification Balance Profile
        </h3>
        <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
          Multi-metric profile including specificity derived from confusion matrices
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
            <PolarGrid stroke={gridColor} />
            <PolarAngleAxis dataKey="dimension" tick={{ fill: tickColor, fontSize: 11 }} />
            <PolarRadiusAxis domain={[0, 1]} tick={false} axisLine={false} />
            <Tooltip content={<RadarTooltip />} />
            <Legend wrapperStyle={{ fontSize: '12px' }} iconType="circle" />
            <Radar
              name="Soft Voting"
              dataKey="softVoting"
              stroke={primaryColor}
              fill={primaryColor}
              fillOpacity={0.1}
              strokeWidth={2}
            />
            <Radar
              name="Stacking"
              dataKey="stacking"
              stroke={secondaryColor}
              fill={secondaryColor}
              fillOpacity={0.14}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
