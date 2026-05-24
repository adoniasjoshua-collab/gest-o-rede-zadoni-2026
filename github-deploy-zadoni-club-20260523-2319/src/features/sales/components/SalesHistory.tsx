import { Check, Edit3, Save, Trash2, X } from "lucide-react";
import { useState } from "react";
import { formatCurrency } from "../../dashboard/dashboardUtils";
import type { Product } from "../../products/types";
import type { Seller } from "../../sellers/types";
import type { Sale, SaleFormValues, SaleStatus } from "../types";

export type SaleEditValues = SaleFormValues & {
  status: SaleStatus;
  comprovantePixUrl: string;
};

type SalesHistoryProps = {
  sales: Sale[];
  sellers?: Seller[];
  products?: Product[];
  onApprove?: (saleId: string) => void;
  onUpdate?: (saleId: string, values: SaleEditValues) => boolean | void;
  onDelete?: (saleId: string) => void;
};

const statusLabels: Record<SaleStatus, string> = {
  pendente: "Pendente",
  paga: "Aprovada",
  cancelada: "Cancelada",
  estornada: "Estornada",
};

export function SalesHistory({
  sales,
  sellers = [],
  products = [],
  onApprove,
  onUpdate,
  onDelete,
}: SalesHistoryProps) {
  const [editingSaleId, setEditingSaleId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<SaleEditValues | null>(null);
  const canEditSales = Boolean(onUpdate);

  function startEditing(sale: Sale) {
    setEditingSaleId(sale.id);
    setEditValues({
      vendedorId: sale.vendedorId,
      produtoId: sale.produtoId,
      quantidade: sale.quantidade,
      valorVendido: sale.valorVendido,
      status: sale.status,
      comprovantePixUrl: sale.comprovantePixUrl,
    });
  }

  function cancelEditing() {
    setEditingSaleId(null);
    setEditValues(null);
  }

  function updateEditValues(values: Partial<SaleEditValues>) {
    setEditValues((currentValues) => {
      if (!currentValues) {
        return currentValues;
      }

      const nextValues = {
        ...currentValues,
        ...values,
      };

      if (values.produtoId) {
        const product = products.find((item) => item.id === values.produtoId);
        nextValues.valorVendido =
          (product?.precoSugeridoVenda ?? 0) * nextValues.quantidade;
      }

      return nextValues;
    });
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-950">
          Vendas registradas
        </h2>
        <p className="text-sm text-slate-500">
          Historico sincronizado com Supabase, com edicao completa para admin.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[86rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Data</th>
              <th className="px-5 py-3 font-semibold">Vendedor</th>
              <th className="px-5 py-3 font-semibold">Produto</th>
              <th className="px-5 py-3 font-semibold">Qtd.</th>
              <th className="px-5 py-3 font-semibold">Valor</th>
              <th className="px-5 py-3 font-semibold">Repasse</th>
              <th className="px-5 py-3 font-semibold">Saldo vendedor</th>
              <th className="px-5 py-3 font-semibold">Lucro Zadoni</th>
              <th className="px-5 py-3 font-semibold">Dif. sugerido</th>
              <th className="px-5 py-3 font-semibold">Pontos</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Pix</th>
              {onApprove || canEditSales || onDelete ? (
                <th className="px-5 py-3 font-semibold">Acoes</th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((sale) => {
              const isEditing = editingSaleId === sale.id && editValues;

              return (
                <tr key={sale.id}>
                  <td className="px-5 py-4 text-slate-700">
                    {new Date(sale.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-5 py-4 font-medium text-slate-950">
                    {isEditing ? (
                      <select
                        required
                        value={editValues.vendedorId}
                        onChange={(event) =>
                          updateEditValues({ vendedorId: event.target.value })
                        }
                        className="w-48 rounded-md border border-slate-300 px-2 py-1 text-sm"
                      >
                        {sellers.map((seller) => (
                          <option key={seller.id} value={seller.id}>
                            {seller.nome}
                          </option>
                        ))}
                      </select>
                    ) : (
                      sale.vendedorNome
                    )}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {isEditing ? (
                      <select
                        required
                        value={editValues.produtoId}
                        onChange={(event) =>
                          updateEditValues({ produtoId: event.target.value })
                        }
                        className="w-56 rounded-md border border-slate-300 px-2 py-1 text-sm"
                      >
                        {products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.nome}
                          </option>
                        ))}
                      </select>
                    ) : (
                      sale.produtoNome
                    )}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {isEditing ? (
                      <input
                        required
                        min="1"
                        step="1"
                        type="number"
                        value={editValues.quantidade}
                        onChange={(event) =>
                          updateEditValues({
                            quantidade: Number(event.target.value),
                          })
                        }
                        className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm"
                      />
                    ) : (
                      sale.quantidade
                    )}
                  </td>
                  <td className="px-5 py-4 font-medium text-slate-950">
                    {isEditing ? (
                      <input
                        required
                        min="0"
                        step="0.01"
                        type="number"
                        value={editValues.valorVendido}
                        onChange={(event) =>
                          updateEditValues({
                            valorVendido: Number(event.target.value),
                          })
                        }
                        className="w-32 rounded-md border border-slate-300 px-2 py-1 text-sm"
                      />
                    ) : (
                      formatCurrency(sale.valorVendido)
                    )}
                  </td>
                  <td className="px-5 py-4 text-emerald-700">
                    {formatCurrency(sale.repasseTotalZadoni)}
                  </td>
                  <td className="px-5 py-4 text-emerald-700">
                    {formatCurrency(sale.saldoVendedor)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(sale.lucroZadoni)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(sale.diferencaPrecoSugerido)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {sale.pontosGerados}
                  </td>
                  <td className="px-5 py-4">
                    {isEditing ? (
                      <select
                        value={editValues.status}
                        onChange={(event) =>
                          updateEditValues({
                            status: event.target.value as SaleStatus,
                          })
                        }
                        className="w-36 rounded-md border border-slate-300 px-2 py-1 text-sm"
                      >
                        <option value="pendente">Pendente</option>
                        <option value="paga">Aprovada</option>
                        <option value="cancelada">Cancelada</option>
                        <option value="estornada">Estornada</option>
                      </select>
                    ) : (
                      <span className={getStatusClassName(sale.status)}>
                        {statusLabels[sale.status]}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {isEditing ? (
                      <input
                        value={editValues.comprovantePixUrl}
                        onChange={(event) =>
                          updateEditValues({
                            comprovantePixUrl: event.target.value,
                          })
                        }
                        className="w-52 rounded-md border border-slate-300 px-2 py-1 text-sm"
                        placeholder="URL ou base64 do print"
                      />
                    ) : sale.comprovantePixUrl ? (
                      <a
                        href={sale.comprovantePixUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-emerald-700 hover:text-emerald-900"
                      >
                        Ver print
                      </a>
                    ) : (
                      "Sem print"
                    )}
                  </td>
                  {onApprove || canEditSales || onDelete ? (
                    <td className="px-5 py-4">
                      {isEditing ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const wasUpdated = onUpdate?.(sale.id, editValues);

                              if (wasUpdated !== false) {
                                cancelEditing();
                              }
                            }}
                            className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                          >
                            <Save className="h-4 w-4" aria-hidden="true" />
                            Salvar
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {sale.status === "pendente" && onApprove ? (
                            <button
                              type="button"
                              onClick={() => onApprove(sale.id)}
                              className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                            >
                              <Check className="h-4 w-4" aria-hidden="true" />
                              Aprovar
                            </button>
                          ) : null}
                          {canEditSales ? (
                            <button
                              type="button"
                              onClick={() => startEditing(sale)}
                              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                              Editar
                            </button>
                          ) : null}
                          {onDelete ? (
                            <button
                              type="button"
                              onClick={() => onDelete(sale.id)}
                              className="inline-flex items-center justify-center gap-2 rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              Excluir
                            </button>
                          ) : null}
                        </div>
                      )}
                    </td>
                  ) : null}
                </tr>
              );
            })}
            {sales.length === 0 ? (
              <tr>
                <td
                  className="px-5 py-8 text-center text-slate-500"
                  colSpan={onApprove || canEditSales || onDelete ? 13 : 12}
                >
                  Nenhuma venda registrada ainda.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getStatusClassName(status: SaleStatus) {
  const baseClassName = "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold";

  if (status === "paga") {
    return `${baseClassName} bg-emerald-100 text-emerald-800`;
  }

  if (status === "cancelada" || status === "estornada") {
    return `${baseClassName} bg-red-100 text-red-800`;
  }

  return `${baseClassName} bg-amber-100 text-amber-800`;
}
