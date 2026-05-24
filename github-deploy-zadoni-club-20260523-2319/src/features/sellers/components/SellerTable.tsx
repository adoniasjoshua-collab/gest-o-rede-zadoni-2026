import { Edit3, ExternalLink, Eye, LayoutDashboard, Power, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { getSellerName } from "../sellerUtils";
import type { Seller } from "../types";
import { SellerStatusBadge } from "./SellerStatusBadge";

type SellerTableProps = {
  sellers: Seller[];
  onEdit: (seller: Seller) => void;
  onToggleStatus: (sellerId: string) => void;
  onDelete: (sellerId: string) => void;
};

export function SellerTable({
  sellers,
  onEdit,
  onToggleStatus,
  onDelete,
}: SellerTableProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-950">
          Vendedores cadastrados
        </h2>
        <p className="text-sm text-slate-500">
          Controle status, indicador, nivel e pontos acumulados.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[80rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Vendedor</th>
              <th className="px-5 py-3 font-semibold">WhatsApp</th>
              <th className="px-5 py-3 font-semibold">Cidade</th>
              <th className="px-5 py-3 font-semibold">Tipo</th>
              <th className="px-5 py-3 font-semibold">Indicador</th>
              <th className="px-5 py-3 font-semibold">Kit</th>
              <th className="px-5 py-3 font-semibold">Nivel</th>
              <th className="px-5 py-3 font-semibold">Pontos</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Acoes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sellers.map((seller) => (
              <tr key={seller.id}>
                <td className="px-5 py-4 font-medium text-slate-950">
                  {seller.nome}
                </td>
                <td className="px-5 py-4 text-slate-700">{seller.whatsapp}</td>
                <td className="px-5 py-4 text-slate-700">{seller.cidade}</td>
                <td className="px-5 py-4 text-slate-700">
                  {seller.tipo === "owner" ? "Dono / Zadoni" : "Vendedor"}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {getSellerName(sellers, seller.vendedorIndicadorId)}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {seller.kitInicialComprado ? "Comprado" : "Pendente"}
                </td>
                <td className="px-5 py-4 font-medium text-slate-950">
                  {seller.nivelAtual}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {seller.pontosAcumulados}
                </td>
                <td className="px-5 py-4">
                  <SellerStatusBadge status={seller.status} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/vendedores/${seller.id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      Ver
                    </Link>
                    <Link
                      to={`/painel-vendedor?vendedorId=${seller.id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      Painel
                    </Link>
                    <Link
                      to={`/vendedor/${seller.id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-emerald-200 px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      Link publico
                    </Link>
                    <button
                      type="button"
                      onClick={() => onEdit(seller)}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(seller.id)}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      <Power className="h-4 w-4" aria-hidden="true" />
                      {seller.status === "active" ? "Inativar" : "Ativar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(seller.id)}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {sellers.length === 0 ? (
              <tr>
                <td className="px-5 py-8 text-center text-slate-500" colSpan={10}>
                  Nenhum vendedor cadastrado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
