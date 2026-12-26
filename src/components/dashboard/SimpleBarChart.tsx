interface BarChartItem {
  label: string;
  value: number;
  formattedValue?: string;
}

interface SimpleBarChartProps {
  items: BarChartItem[];
  emptyMessage?: string;
}

export function SimpleBarChart({
  items,
  emptyMessage = "No activity in this period yet.",
}: SimpleBarChartProps) {
  const maxValue = Math.max(...items.map((item) => item.value), 0);

  if (items.length === 0 || maxValue === 0) {
    return (
      <div className="h-44 rounded-input border border-fog bg-chalk/40 flex items-center justify-center px-4 text-center text-xs text-slate">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="h-52 pt-4 flex items-end justify-between gap-2.5 sm:gap-3 min-w-[340px] sm:min-w-0">
        {items.map((item) => {
          const heightPct = Math.max(Math.round((item.value / maxValue) * 100), 6);
          const isPeak = item.value === maxValue && item.value > 0;

          return (
            <div
              key={item.label}
              className="flex-1 h-full flex flex-col items-center justify-end gap-2 min-w-[48px] sm:min-w-0"
            >
              <span className="text-[10px] sm:text-[11px] font-semibold text-midnight tabular-nums whitespace-nowrap">
                {item.formattedValue ?? item.value}
              </span>

              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full max-w-[44px] rounded-t-input transition-all duration-300 ${
                    isPeak ? "bg-volt border border-midnight/20" : "bg-midnight"
                  }`}
                />
              </div>

              <span className="text-[11px] text-slate tabular-nums truncate max-w-full">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}