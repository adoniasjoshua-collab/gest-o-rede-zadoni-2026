import type { Indicacao } from "../../lib/database.types";
import type { Referral } from "./types";

export function mapReferralFromSupabase(row: Indicacao): Referral {
  return {
    id: row.id,
    vendedorIndicadorId: row.vendedor_indicador_id,
    vendedorIndicadoId: row.vendedor_indicado_id,
    vendedorIndicadorNome: "Indicador sincronizado",
    vendedorIndicadoNome: "Indicado sincronizado",
    valorCompraInicial: Number(row.compra_inicial_valor),
    percentualComissao: Number(row.percentual_comissao),
    valorComissao: Number(row.valor_comissao),
    pontosGerados: row.pontos_gerados,
    status: row.status,
    dataIndicacao: row.data_indicacao,
    createdAt: row.created_at,
  };
}

export function mapReferralToSupabase(referral: Referral) {
  return {
    id: referral.id,
    vendedor_indicador_id: referral.vendedorIndicadorId,
    vendedor_indicado_id: referral.vendedorIndicadoId,
    compra_inicial_valor: referral.valorCompraInicial,
    percentual_comissao: referral.percentualComissao,
    pontos_gerados: referral.pontosGerados,
    status: referral.status,
    data_indicacao: referral.dataIndicacao,
    created_at: referral.createdAt,
  };
}
