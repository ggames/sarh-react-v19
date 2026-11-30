interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  title: string;
  unitLabel: string;
}

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const DonutChart = ({ segments, title, unitLabel }: DonutChartProps) => {
  const total = segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0);
  const ariaLabel = `${title}: ${segments
    .map((segment) => `${segment.label} ${segment.value}`)
    .join(', ')}`;

  let offset = 0;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 140 140" className="h-40 w-40" role="img" aria-label={ariaLabel}>
        <circle cx="70" cy="70" r={RADIUS} fill="none" stroke="#e5e7eb" strokeWidth="18" />
        {total > 0 && segments.map((segment) => {
          const value = Math.max(0, segment.value);
          const length = (value / total) * CIRCUMFERENCE;
          const dash = `${length} ${CIRCUMFERENCE - length}`;
          const dashOffset = -offset;
          offset += length;
          return (
            <circle
              key={segment.label}
              cx="70"
              cy="70"
              r={RADIUS}
              fill="none"
              stroke={segment.color}
              strokeWidth="18"
              strokeDasharray={dash}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 70 70)"
            />
          );
        })}
        <text x="70" y="67" textAnchor="middle" className="fill-gray-900 text-xl font-semibold">
          {total}
        </text>
        <text x="70" y="85" textAnchor="middle" className="fill-gray-500 text-xs">
          {unitLabel}
        </text>
      </svg>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-gray-600">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: segment.color }} />
            {segment.label}: {segment.value}
          </li>
        ))}
      </ul>
    </div>
  );
};
