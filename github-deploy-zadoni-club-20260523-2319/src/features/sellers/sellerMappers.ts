import type { Vendedor } from "../../lib/database.types";
import type { Seller, SellerLevel } from "./types";

export function mapSellerFromSupabase(row: Vendedor): Seller {
  return {
    id: row.id,
    nome: row.nome,
    whatsapp: row.whatsapp,
    cidade: row.cidade,
    tipo: row.tipo === "dono" ? "owner" : "seller",
    status: row.status === "ativo" ? "active" : "inactive",
    vendedorIndicadorId: row.vendedor_indicador_id,
    kitInicialComprado: row.kit_inicial_comprado,
    nivelAtual: row.nivel_atual as SellerLevel,
    pontosAcumulados: row.pontos_acumulados,
  };
}

export function mapSellerToSupabase(seller: Seller) {
  return {
    id: seller.id,
    nivel_id: null,
    vendedor_indicador_id: seller.vendedorIndicadorId,
    nome: seller.nome,
    email: null,
    telefone: seller.whatsapp,
    whatsapp: seller.whatsapp,
    cidade: seller.cidade,
    tipo: seller.tipo === "owner" ? ("dono" as const) : ("vendedor" as const),
    status: seller.status === "active" ? ("ativo" as const) : ("inativo" as const),
    kit_inicial_comprado: seller.kitInicialComprado,
    nivel_atual: seller.nivelAtual,
    pontos_acumulados: seller.pontosAcumulados,
    ativo: seller.status === "active",
  };
}
