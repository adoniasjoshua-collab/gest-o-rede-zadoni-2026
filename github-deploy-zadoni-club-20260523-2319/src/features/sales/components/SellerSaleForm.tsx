import { ImagePlus, Send, Trash2 } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useMemo, useState } from "react";
import { formatCurrency } from "../../dashboard/dashboardUtils";
import type { Product } from "../../products/types";
import type { Seller } from "../../sellers/types";
import { readFileAsDataUrl, resizeImageFile } from "../../../lib/image";
import {
  calculateSaleSummary,
  canRegisterSale,
  createSale,
  emptySaleForm,
} from "../salesUtils";
import type { Sale, SaleFormValues } from "../types";

type SellerSaleFormProps = {
  seller: Seller;
  products: Product[];
  onSubmit: (sale: Sale) => void;
};

export function SellerSaleForm({
  seller,
  products,
  onSubmit,
}: SellerSaleFormProps) {
  const [values, setValues] = useState<SaleFormValues>({
    ...emptySaleForm,
    vendedorId: seller.id,
  });
  const [comprovantePixUrl, setComprovantePixUrl] = useState("");
  const availableProducts = products.filter(
    (product) => product.status === "active" && product.estoqueAtual > 0,
  );
  const selectedProduct = products.find(
    (product) => product.id === values.produtoId,
  );
  const summary = useMemo(
    () => calculateSaleSummary(selectedProduct, values, seller),
    [selectedProduct, seller, values],
  );
  const canSave = canRegisterSale(values, selectedProduct, seller);

  function handleFieldChange(nextValues: Partial<SaleFormValues>) {
    const nextFormValues = {
      ...values,
      ...nextValues,
      vendedorId: seller.id,
    };

    if (nextValues.produtoId) {
      const product = products.find((item) => item.id === nextValues.produtoId);
      nextFormValues.valorVendido = product?.precoSugeridoVenda ?? 0;
    }

    setValues(nextFormValues);
  }

  async function handleProofChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      setComprovantePixUrl(await resizeImageFile(file, 1100, 0.82));
    } catch {
      setComprovantePixUrl(await readFileAsDataUrl(file));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedProduct || !canSave) {
      return;
    }

    onSubmit(
      createSale(values, seller, selectedProduct, {
        status: "pendente",
        comprovantePixUrl,
      }),
    );
    setValues({
      ...emptySaleForm,
      vendedorId: seller.id,
    });
    setComprovantePixUrl("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-base font-semibold text-slate-950">
          Lancar venda para aprovacao
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          A venda fica pendente ate o admin conferir e aprovar.
        </p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Produto</span>
          <select
            required
            value={values.produtoId}
            onChange={(event) =>
              handleFieldChange({ produtoId: event.target.value })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          >
            <option value="">Selecione um produto</option>
            {availableProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.nome} - {product.estoqueAtual} un.
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Quantidade</span>
          <input
            required
            min="1"
            max={selectedProduct?.estoqueAtual ?? undefined}
            step="1"
            type="number"
            value={values.quantidade}
            onChange={(event) =>
              handleFieldChange({ quantidade: Number(event.target.value) })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Valor vendido
          </span>
          <input
            required
            min="0"
            step="0.01"
            type="number"
            value={values.valorVendido}
            onChange={(event) =>
              handleFieldChange({ valorVendido: Number(event.target.value) })
            }
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <div className="rounded-md bg-slate-50 p-3 text-sm">
          <p className="font-semibold text-slate-950">
            Saldo estimado {formatCurrency(summary.saldoVendedor)}
          </p>
          <p className="mt-1 text-slate-500">
            Repasse {formatCurrency(summary.repasseTotalZadoni)} - pontos{" "}
            {summary.pontosGerados}
          </p>
        </div>

        <div className="lg:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Print do pagamento Pix
          </span>
          <div className="mt-2 grid gap-3 rounded-lg border border-dashed border-slate-300 p-4 sm:grid-cols-[8rem_1fr] sm:items-center">
            <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-md bg-slate-100">
              {comprovantePixUrl ? (
                <img
                  src={comprovantePixUrl}
                  alt="Comprovante Pix"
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
                onChange={handleProofChange}
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-700 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-emerald-800"
              />
              {comprovantePixUrl ? (
                <button
                  type="button"
                  onClick={() => setComprovantePixUrl("")}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remover print
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {selectedProduct && values.quantidade > selectedProduct.estoqueAtual ? (
        <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
          Quantidade maior que o estoque disponivel.
        </p>
      ) : null}

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={!canSave}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Enviar para aprovacao
        </button>
      </div>
    </form>
  );
}
