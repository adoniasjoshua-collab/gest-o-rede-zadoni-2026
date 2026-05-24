import type { DashboardDateRange, DashboardPeriod } from "../types";

type DashboardFiltersProps = {
  period: DashboardPeriod;
  customRange: DashboardDateRange;
  onPeriodChange: (period: DashboardPeriod) => void;
  onCustomRangeChange: (range: DashboardDateRange) => void;
};

const periods: Array<{ value: DashboardPeriod; label: string }> = [
  { value: "today", label: "Hoje" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mes" },
  { value: "custom", label: "Periodo" },
];

export function DashboardFilters({
  period,
  customRange,
  onPeriodChange,
  onCustomRangeChange,
}: DashboardFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm xl:flex-row xl:items-center">
      <div className="grid grid-cols-2 gap-2 sm:flex">
        {periods.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onPeriodChange(item.value)}
            className={[
              "rounded-md px-3 py-2 text-sm font-medium transition",
              period === item.value
                ? "bg-emerald-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200",
            ].join(" ")}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2 xl:ml-auto xl:w-[22rem]">
        <label className="block">
          <span className="sr-only">Data inicial</span>
          <input
            type="date"
            value={customRange.start}
            disabled={period !== "custom"}
            onChange={(event) =>
              onCustomRangeChange({
                ...customRange,
                start: event.target.value,
              })
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 outline-none transition disabled:bg-slate-100 disabled:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>
        <label className="block">
          <span className="sr-only">Data final</span>
          <input
            type="date"
            value={customRange.end}
            disabled={period !== "custom"}
            onChange={(event) =>
              onCustomRangeChange({
                ...customRange,
                end: event.target.value,
              })
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 outline-none transition disabled:bg-slate-100 disabled:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>
      </div>
    </div>
  );
}
