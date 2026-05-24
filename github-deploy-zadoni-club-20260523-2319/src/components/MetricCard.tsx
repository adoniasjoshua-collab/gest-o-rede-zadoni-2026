import type { ReactNode } from "react";

type MetricCardProps = {
  label: string;
  value: string;
  helper: string;
  icon?: ReactNode;
};

export function MetricCard({ label, value, helper, icon }: MetricCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {icon ? (
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-emerald-50 text-emerald-700">
            {icon}
          </div>
        ) : null}
      </div>
      <strong className="mt-3 block text-2xl font-semibold text-slate-950">
        {value}
      </strong>
      <span className="mt-2 block text-sm text-slate-500">{helper}</span>
    </div>
  );
}
