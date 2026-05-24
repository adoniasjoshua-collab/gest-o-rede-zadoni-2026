import { formatCurrency } from "../../dashboard/dashboardUtils";
import type { SaleSummary } from "../types";

type SaleSummaryCardProps = {
  summary: SaleSummary;
};

export function SaleSummaryCard({ summary }: SaleSummaryCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-base font-semibold text-slate-950">
          Resumo da venda
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Confira os valores antes de registrar.
        </p>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md bg-slate-50 p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Valor vendido
          </dt>
          <dd className="mt-2 text-lg font-semibold text-slate-950">
            {formatCurrency(summary.valorVendido)}
          </dd>
        </div>
        <div className="rounded-md bg-slate-50 p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Preco sugerido
          </dt>
          <dd className="mt-2 text-lg font-semibold text-slate-950">
            {formatCurrency(summary.precoSugeridoTotal)}
          </dd>
        </div>
        <div className="rounded-md bg-slate-50 p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Repasse Zadoni
          </dt>
          <dd className="mt-2 text-lg font-semibold text-slate-950">
            {formatCurrency(summary.repasseTotalZadoni)}
          </dd>
        </div>
        <div className="rounded-md bg-emerald-50 p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Saldo vendedor
          </dt>
          <dd className="mt-2 text-lg font-semibold text-emerald-800">
            {formatCurrency(summary.saldoVendedor)}
          </dd>
        </div>
        <div className="rounded-md bg-slate-50 p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Lucro Zadoni
          </dt>
          <dd className="mt-2 text-lg font-semibold text-slate-950">
            {formatCurrency(summary.lucroZadoni)}
          </dd>
        </div>
        <div className="rounded-md bg-slate-50 p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Diferenca do sugerido
          </dt>
          <dd className="mt-2 text-lg font-semibold text-slate-950">
            {formatCurrency(summary.diferencaPrecoSugerido)}
          </dd>
        </div>
        <div className="rounded-md bg-slate-50 p-3 sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Pontos gerados
          </dt>
          <dd className="mt-2 text-lg font-semibold text-slate-950">
            {summary.pontosGerados} pontos
          </dd>
        </div>
      </dl>
    </div>
  );
}
