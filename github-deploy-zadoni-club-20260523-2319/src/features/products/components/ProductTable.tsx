import { Copy, Edit3, Power, Trash2 } from "lucide-react";
import { formatCurrency } from "../../dashboard/dashboardUtils";
import {
  getProductMargin,
  getProductSellerProfit,
  isLowStock,
  LOW_STOCK_LIMIT,
} from "../productUtils";
import type { Product } from "../types";
import { ProductStatusBadge } from "./ProductStatusBadge";

type ProductTableProps = {
  products: Product[];
  onEdit: (product: Product) => void;
  onDuplicate: (product: Product) => void;
  onToggleStatus: (productId: string) => void;
  onDelete: (productId: string) => void;
};

export function ProductTable({
  products,
  onEdit,
  onDuplicate,
  onToggleStatus,
  onDelete,
}: ProductTableProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-950">
          Produtos cadastrados
        </h2>
        <p className="text-sm text-slate-500">
          Estoque baixo: {LOW_STOCK_LIMIT} unidades ou menos.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[66rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Produto</th>
              <th className="px-5 py-3 font-semibold">Categoria</th>
              <th className="px-5 py-3 font-semibold">Custo interno</th>
              <th className="px-5 py-3 font-semibold">Repasse</th>
              <th className="px-5 py-3 font-semibold">Sugerido</th>
              <th className="px-5 py-3 font-semibold">Lucro vendedor</th>
              <th className="px-5 py-3 font-semibold">Lucro Zadoni</th>
              <th className="px-5 py-3 font-semibold">Pontos</th>
              <th className="px-5 py-3 font-semibold">Estoque</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Acoes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((product) => {
              const lowStock = isLowStock(product);

              return (
                <tr
                  key={product.id}
                  className={lowStock ? "bg-amber-50/70" : undefined}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-md bg-slate-100 text-xs font-semibold text-slate-400">
                        {product.imagemUrl ? (
                          <img
                            src={product.imagemUrl}
                            alt={product.nome}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          "IMG"
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-slate-950">
                          {product.nome}
                        </div>
                        <div className="mt-1 max-w-72 truncate text-slate-500">
                          {product.codigo ? `Codigo: ${product.codigo}` : "Sem codigo"}
                        </div>
                        <div className="mt-1 max-w-72 truncate text-slate-500">
                          {product.descricao || "Sem descricao"}
                        </div>
                        {product.observacaoInterna ? (
                          <div className="mt-1 max-w-72 truncate text-amber-700">
                            Obs: {product.observacaoInterna}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {product.categoria}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(product.custoInternoAdmin)}
                  </td>
                  <td className="px-5 py-4 font-medium text-slate-950">
                    {formatCurrency(product.valorRepasseZadoni)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(product.precoSugeridoVenda)}
                  </td>
                  <td className="px-5 py-4 text-emerald-700">
                    {formatCurrency(getProductSellerProfit(product))}
                  </td>
                  <td className="px-5 py-4 text-emerald-700">
                    {formatCurrency(getProductMargin(product))}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {product.pontosPorVenda}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={[
                        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                        lowStock
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-700",
                      ].join(" ")}
                    >
                      {product.estoqueAtual} un.
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <ProductStatusBadge status={product.status} />
                  </td>
                  <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(product)}
                          className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicate(product)}
                          className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Duplicar
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleStatus(product.id)}
                          className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          <Power className="h-4 w-4" aria-hidden="true" />
                          {product.status === "active" ? "Inativar" : "Ativar"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(product.id)}
                          className="inline-flex items-center justify-center gap-2 rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          Excluir
                        </button>
                      </div>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 ? (
              <tr>
                <td className="px-5 py-8 text-center text-slate-500" colSpan={11}>
                  Nenhum produto cadastrado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
