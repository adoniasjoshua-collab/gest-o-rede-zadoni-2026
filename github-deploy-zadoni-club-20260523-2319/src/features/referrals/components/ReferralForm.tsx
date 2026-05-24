import { Save } from "lucide-react";
import type { FormEvent } from "react";
import { formatCurrency } from "../../dashboard/dashboardUtils";
import type { Seller } from "../../sellers/types";
import { REFERRAL_COMMISSION_PERCENTAGE } from "../referralUtils";
import type { ReferralFormValues, ReferralSummary } from "../types";

type ReferralFormProps = {
  values: ReferralFormValues;
  sellers: Seller[];
  summary: ReferralSummary;
  canSave: boolean;
  onChange: (values: ReferralFormValues) => void;
  onSubmit: () => void;
};

export function ReferralForm({
  values,
  sellers,
  summary,
  canSave,
  onChange,
  onSubmit,
}: ReferralFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  const activeSellers = sellers.filter((seller) => seller.status === "active");
  const indicatedOptions = activeSellers.filter(
    (seller) => seller.id !== values.vendedorIndicadorId,
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-base font-semibold text-slate-950">
          Registrar indicacao
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          A comissao e calculada automaticamente sobre a compra inicial do kit.
        </p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Vendedor indicador
          </span>
          <select
            required
            value={values.vendedorIndicadorId}
            onChange={(event) =>
              onChange({
                ...values,
                vendedorIndicadorId: event.target.value,
                vendedorIndicadoId:
                  event.target.value === values.vendedorIndicadoId
                    ? ""
                    : values.vendedorIndicadoId,
              })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          >
            <option value="">Selecione um indicador</option>
            {activeSellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Vendedor indicado
          </span>
          <select
            required
            value={values.vendedorIndicadoId}
            onChange={(event) =>
              onChange({ ...values, vendedorIndicadoId: event.target.value })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          >
            <option value="">Selecione um indicado</option>
            {indicatedOptions.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Valor da compra inicial
          </span>
          <input
            required
            min="0"
            step="0.01"
            type="number"
            value={values.valorCompraInicial}
            onChange={(event) =>
              onChange({
                ...values,
                valorCompraInicial: Number(event.target.value),
              })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Data da indicacao
          </span>
          <input
            required
            type="date"
            value={values.dataIndicacao}
            onChange={(event) =>
              onChange({ ...values, dataIndicacao: event.target.value })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>
      </div>

      <div className="mt-5 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Percentual
          </p>
          <strong className="mt-2 block text-lg text-slate-950">
            {REFERRAL_COMMISSION_PERCENTAGE}%
          </strong>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Comissao
          </p>
          <strong className="mt-2 block text-lg text-slate-950">
            {formatCurrency(summary.valorComissao)}
          </strong>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Pontos extras
          </p>
          <strong className="mt-2 block text-lg text-slate-950">
            {summary.pontosGerados}
          </strong>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={!canSave}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Registrar indicacao
        </button>
      </div>
    </form>
  );
}
