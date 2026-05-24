import { Save, X } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { useIsAdmin } from "../../../lib/useIsAdmin";
import { getSellerLevelByPoints } from "../sellerUtils";
import type { Seller, SellerFormValues } from "../types";

type SellerFormProps = {
  values: SellerFormValues;
  sellers: Seller[];
  editingSellerId: string | null;
  onChange: (values: SellerFormValues) => void;
  onSubmit: (opts?: { applyToSales?: boolean }) => void;
  onCancelEdit: () => void;
};

export function SellerForm({
  values,
  sellers,
  editingSellerId,
  onChange,
  onSubmit,
  onCancelEdit,
}: SellerFormProps) {
  const { isAdmin } = useIsAdmin();
  const [applyToSales, setApplyToSales] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ applyToSales });
    setApplyToSales(false);
  }

  const indicatorOptions = sellers.filter(
    (seller) => seller.id !== editingSellerId && seller.status === "active",
  );
  const calculatedLevel = getSellerLevelByPoints(values.pontosAcumulados);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-1 border-b border-slate-200 pb-4">
        <h2 className="text-base font-semibold text-slate-950">
          {editingSellerId ? "Editar vendedor" : "Cadastrar vendedor"}
        </h2>
        <p className="text-sm text-slate-500">
          Registre os dados comerciais, indicador e progresso do vendedor.
        </p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Nome</span>
          <input
            required
            value={values.nome}
            onChange={(event) =>
              onChange({ ...values, nome: event.target.value })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="Nome completo"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">WhatsApp</span>
          <input
            required
            value={values.whatsapp}
            onChange={(event) =>
              onChange({ ...values, whatsapp: event.target.value })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="11999999999"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Cidade</span>
          <input
            required
            value={values.cidade}
            onChange={(event) =>
              onChange({ ...values, cidade: event.target.value })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="Cidade de atuacao"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Status</span>
          <select
            value={values.status}
            onChange={(event) =>
              onChange({
                ...values,
                status: event.target.value === "active" ? "active" : "inactive",
              })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          >
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Tipo de vendedor
          </span>
          <select
            value={values.tipo}
            onChange={(event) =>
              onChange({
                ...values,
                tipo: event.target.value === "owner" ? "owner" : "seller",
              })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          >
            <option value="seller">Vendedor comum</option>
            <option value="owner">Dono / Zadoni</option>
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Vendedor indicador
          </span>
          <select
            value={values.vendedorIndicadorId ?? ""}
            onChange={(event) =>
              onChange({
                ...values,
                vendedorIndicadorId: event.target.value || null,
              })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          >
            <option value="">Sem indicador</option>
            {indicatorOptions.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Pontos acumulados
          </span>
          <input
            required
            min="0"
            step="1"
            type="number"
            value={values.pontosAcumulados}
            onChange={(event) =>
              onChange({
                ...values,
                pontosAcumulados: Number(event.target.value),
              })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5">
          <span className="text-sm font-medium text-slate-700">Nivel atual</span>
          <strong className="mt-2 block text-base text-slate-950">
            {calculatedLevel}
          </strong>
          <p className="mt-1 text-xs text-slate-500">
            Calculado automaticamente pelos pontos acumulados.
          </p>
        </div>

        <label className="flex items-center gap-3 rounded-md border border-slate-200 px-3 py-2.5">
          <input
            type="checkbox"
            checked={values.kitInicialComprado}
            onChange={(event) =>
              onChange({
                ...values,
                kitInicialComprado: event.target.checked,
              })
            }
            className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
          />
          <span className="text-sm font-medium text-slate-700">
            Kit inicial comprado
          </span>
        </label>

        {editingSellerId && isAdmin ? (
          <label className="flex items-center gap-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 lg:col-span-2">
            <input
              type="checkbox"
              checked={applyToSales}
              onChange={(event) => setApplyToSales(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
            />
            <span className="text-sm font-medium text-amber-900">
              Aplicar tipo, nome e regras deste vendedor em vendas existentes
            </span>
          </label>
        ) : null}
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
        {editingSellerId ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancelar
          </button>
        ) : null}
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {editingSellerId ? "Salvar alteracoes" : "Cadastrar"}
        </button>
      </div>
    </form>
  );
}
