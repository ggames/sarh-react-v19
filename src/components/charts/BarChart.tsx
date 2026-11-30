export interface BarSeries {
  label: string;
  value: number;
  color: string;
}

export interface BarDatum {
  label: string;
  values: BarSeries[];
}

interface BarChartProps {
  data: BarDatum[];
  title: string;
}

const sumValues = (values: BarSeries[]): number =>
  values.reduce((sum, value) => sum + Math.max(0, value.value), 0);

export const BarChart = ({ data, title }: BarChartProps) => {
  const max = Math.max(1, ...data.map((datum) => sumValues(datum.values)));

  return (
    <div className="w-full">
      <p className="sr-only">{title}</p>
      <div className="space-y-3">
        {data.map((datum) => {
          const total = sumValues(datum.values);
          const ariaLabel = `${datum.label}: ${datum.values
            .map((value) => `${value.label} ${value.value}`)
            .join(', ')}`;

          return (
            <div key={datum.label}>
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span className="truncate">{datum.label}</span>
                <span className="ml-3 font-medium text-gray-900">{total}</span>
              </div>
              <div
                className="mt-1 flex h-3 w-full overflow-hidden rounded-full bg-gray-100"
                role="img"
                aria-label={ariaLabel}
              >
                {datum.values.map((value) => (
                  <div
                    key={value.label}
                    style={{
                      width: `${(Math.max(0, value.value) / max) * 100}%`,
                      backgroundColor: value.color,
                    }}
                    title={`${value.label}: ${value.value}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
        {(data[0]?.values ?? []).map((value) => (
          <li key={value.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: value.color }} />
            {value.label}
          </li>
        ))}
      </ul>
    </div>
  );
};
