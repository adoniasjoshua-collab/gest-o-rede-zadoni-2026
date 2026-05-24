import { CircleDollarSign } from "lucide-react";
import { formatCurrency } from "../../dashboard/dashboardUtils";
import type { Referral } from "../types";
import { ReferralStatusBadge } from "./ReferralStatusBadge";

type ReferralTableProps = {
  referrals: Referral[];
  onMarkPaid: (referralId: string) => void;
};

export function ReferralTable({ referrals, onMarkPaid }: ReferralTableProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-950">
          Indicacoes registradas
        </h2>
        <p className="text-sm text-slate-500">
          Acompanhe comissoes, pontos extras e status de pagamento.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[64rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Data</th>
              <th className="px-5 py-3 font-semibold">Indicador</th>
              <th className="px-5 py-3 font-semibold">Indicado</th>
              <th className="px-5 py-3 font-semibold">Compra inicial</th>
              <th className="px-5 py-3 font-semibold">Percentual</th>
              <th className="px-5 py-3 font-semibold">Comissao</th>
              <th className="px-5 py-3 font-semibold">Pontos</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Acoes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {referrals.map((referral) => (
              <tr key={referral.id}>
                <td className="px-5 py-4 text-slate-700">
                  {new Date(`${referral.dataIndicacao}T00:00:00`).toLocaleDateString(
                    "pt-BR",
                  )}
                </td>
                <td className="px-5 py-4 font-medium text-slate-950">
                  {referral.vendedorIndicadorNome}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {referral.vendedorIndicadoNome}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {formatCurrency(referral.valorCompraInicial)}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {referral.percentualComissao}%
                </td>
                <td className="px-5 py-4 font-medium text-emerald-700">
                  {formatCurrency(referral.valorComissao)}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {referral.pontosGerados}
                </td>
                <td className="px-5 py-4">
                  <ReferralStatusBadge status={referral.status} />
                </td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    disabled={referral.status === "pago"}
                    onClick={() => onMarkPaid(referral.id)}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CircleDollarSign className="h-4 w-4" aria-hidden="true" />
                    Marcar pago
                  </button>
                </td>
              </tr>
            ))}
            {referrals.length === 0 ? (
              <tr>
                <td className="px-5 py-8 text-center text-slate-500" colSpan={9}>
                  Nenhuma indicacao registrada ainda.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
