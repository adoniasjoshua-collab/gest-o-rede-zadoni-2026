import { ImagePlus, Save, Trash2, X } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { readFileAsDataUrl, resizeImageFile } from "../../../lib/image";
import { formatCurrency } from "../../dashboard/dashboardUtils";
import type { ProductFormValues } from "../types";
import { useIsAdmin } from "../../../lib/useIsAdmin";
import { useState } from "react";

type ProductFormProps = {
  values: ProductFormValues;
  isEditing: boolean;
  onChange: (values: ProductFormValues) => void;
  onSubmit: (opts?: { applyToSales?: boolean }) => void;
  onCancelEdit: () => void;
};

export function ProductForm({
  values,
  isEditing,
  onChange,
  onSubmit,
  onCancelEdit,
}: ProductFormProps) {
  const { isAdmin } = useIsAdmin();
  const [applyToSales, setApplyToSales] = useState(false);
  const lucroVendedorSugerido =
    values.precoSugeridoVenda - values.valorRepasseZadoni;
  const lucroZadoniUnitario =
    values.valorRepasseZadoni - values.custoInternoAdmin;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ applyToSales });
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const imageUrl = await resizeImageFile(file);
      onChange({
        ...values,
        imagemUrl: imageUrl,
      });
    } catch {
      const imageUrl = await readFileAsDataUrl(file);
      onChange({
        ...values,
        imagemUrl: imageUrl,
      });
    }
  }

  function handleSellerProfitChange(nextProfit: number) {
    onChange({
      ...values,
      valorRepasseZadoni: Math.max(0, values.precoSugeridoVenda - nextProfit),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-1 border-b border-slate-200 pb-4">
        <h2 className="text-base font-semibold text-slate-950">
          {isEditing ? "Editar produto" : "Cadastrar produto"}
        </h2>
        <p className="text-sm text-slate-500">
          Preencha os dados comerciais e de estoque do produto.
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
            placeholder="Nome do produto"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Categoria</span>
          <input
            required
            value={values.categoria}
            onChange={(event) =>
              onChange({ ...values, categoria: event.target.value })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="Ex: Kits, Cabelos, Perfumaria"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Codigo do produto
          </span>
          <input
            value={values.codigo}
            onChange={(event) =>
              onChange({ ...values, codigo: event.target.value })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="Opcional"
          />
        </label>

        <label className="block lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">Descricao</span>
          <textarea
            value={values.descricao}
            onChange={(event) =>
              onChange({ ...values, descricao: event.target.value })
            }
            className="mt-2 min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="Resumo para uso interno"
          />
        </label>

        <label className="block lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Observacao interna
          </span>
          <textarea
            value={values.observacaoInterna}
            onChange={(event) =>
              onChange({ ...values, observacaoInterna: event.target.value })
            }
            className="mt-2 min-h-20 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="Ex: fornecedor, lote, condicao especial ou margem negociada"
          />
        </label>

        <div className="lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Imagem do produto
          </span>
          <div className="mt-2 grid gap-3 rounded-lg border border-dashed border-slate-300 p-4 sm:grid-cols-[8rem_1fr] sm:items-center">
            <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-md bg-slate-100">
              {values.imagemUrl ? (
                <img
                  src={values.imagemUrl}
                  alt={values.nome || "Imagem do produto"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlus className="h-6 w-6 text-slate-400" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-3">
              <input
                accept="image/*"
                type="file"
                onChange={handleImageChange}
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-700 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-emerald-800"
              />
              {values.imagemUrl ? (
                <button
                  type="button"
                  onClick={() => onChange({ ...values, imagemUrl: "" })}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remover imagem
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Custo interno admin
          </span>
          <input
            required
            min="0"
            step="0.01"
            type="number"
            value={values.custoInternoAdmin}
            onChange={(event) =>
              onChange({
                ...values,
                custoInternoAdmin: Number(event.target.value),
              })
            }
            disabled={!isAdmin}
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Repasse obrigatorio Zadoni
          </span>
          <input
            required
            min="0"
            step="0.01"
            type="number"
            value={values.valorRepasseZadoni}
            onChange={(event) =>
              onChange({
                ...values,
                valorRepasseZadoni: Number(event.target.value),
              })
            }
            disabled={!isAdmin}
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Preco sugerido de venda
          </span>
          <input
            required
            min="0"
            step="0.01"
            type="number"
            value={values.precoSugeridoVenda}
            onChange={(event) =>
              onChange({
                ...values,
                precoSugeridoVenda: Number(event.target.value),
              })
            }
            disabled={!isAdmin}
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Lucro vendedor sugerido
          </span>
          <input
            required
            min="0"
            step="0.01"
            type="number"
            value={lucroVendedorSugerido}
            onChange={(event) =>
              handleSellerProfitChange(Number(event.target.value))
            }
            disabled={!isAdmin}
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
          <p className="mt-1 text-xs text-slate-500">
            Ao alterar este campo, o repasse Zadoni e recalculado.
          </p>
        </label>

        {isEditing && isAdmin ? (
          <label className="block lg:col-span-2">
            <div className="mt-2 flex items-center gap-3">
              <input
                type="checkbox"
                checked={applyToSales}
                onChange={(e) => setApplyToSales(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className="text-sm text-slate-700">
                Aplicar estas alteracoes em vendas existentes
              </span>
            </div>
          </label>
        ) : null}

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Pontos por venda
          </span>
          <input
            required
            min="0"
            step="1"
            type="number"
            value={values.pontosPorVenda}
            onChange={(event) =>
              onChange({
                ...values,
                pontosPorVenda: Number(event.target.value),
              })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Estoque atual
          </span>
          <input
            required
            min="0"
            step="1"
            type="number"
            value={values.estoqueAtual}
            onChange={(event) =>
              onChange({ ...values, estoqueAtual: Number(event.target.value) })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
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

        <div className="grid gap-3 rounded-lg bg-slate-50 p-4 lg:col-span-2 sm:grid-cols-2 xl:grid-cols-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Custo
            </p>
            <strong className="mt-2 block text-sm text-slate-950">
              {formatCurrency(values.custoInternoAdmin)}
            </strong>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Repasse
            </p>
            <strong className="mt-2 block text-sm text-slate-950">
              {formatCurrency(values.valorRepasseZadoni)}
            </strong>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Sugerido
            </p>
            <strong className="mt-2 block text-sm text-slate-950">
              {formatCurrency(values.precoSugeridoVenda)}
            </strong>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Lucro vendedor
            </p>
            <strong className="mt-2 block text-sm text-emerald-800">
              {formatCurrency(lucroVendedorSugerido)}
            </strong>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Lucro Zadoni
            </p>
            <strong className="mt-2 block text-sm text-slate-950">
              {formatCurrency(lucroZadoniUnitario)}
            </strong>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
        {isEditing ? (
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
          {isEditing ? "Salvar alteracoes" : "Cadastrar"}
        </button>
      </div>
    </form>
  );
}
