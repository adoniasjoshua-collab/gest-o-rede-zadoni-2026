import { Trophy } from "lucide-react";
import { formatCurrency } from "../dashboardUtils";
import type { TopVendor } from "../types";

type TopVendorsRankingProps = {
  vendors: TopVendor[];
};

export function TopVendorsRanking({ vendors }: TopVendorsRankingProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
        <div className="grid h-9 w-9 place-items-center rounded-md bg-emerald-50 text-emerald-700">
          <Trophy className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-950">
            Ranking top 5 vendedores
          </h2>
          <p className="text-sm text-slate-500">Ordenado por valor vendido.</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Posicao</th>
              <th className="px-5 py-3 font-semibold">Vendedor</th>
              <th className="px-5 py-3 font-semibold">Vendas</th>
              <th className="px-5 py-3 font-semibold">Total vendido</th>
              <th className="px-5 py-3 font-semibold">Saldo vendedor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vendors.map((vendor, index) => (
              <tr key={vendor.vendedorId}>
                <td className="px-5 py-4 font-semibold text-slate-950">
                  #{index + 1}
                </td>
                <td className="px-5 py-4 text-slate-700">{vendor.nome}</td>
                <td className="px-5 py-4 text-slate-700">
                  {vendor.quantidadeVendas}
                </td>
                <td className="px-5 py-4 font-medium text-slate-950">
                  {formatCurrency(vendor.totalVendido)}
                </td>
                <td className="px-5 py-4 text-emerald-700">
                  {formatCurrency(vendor.saldoVendedor)}
                </td>
              </tr>
            ))}
            {vendors.length === 0 ? (
              <tr>
                <td className="px-5 py-8 text-center text-slate-500" colSpan={5}>
                  Nenhuma venda encontrada para o periodo selecionado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
