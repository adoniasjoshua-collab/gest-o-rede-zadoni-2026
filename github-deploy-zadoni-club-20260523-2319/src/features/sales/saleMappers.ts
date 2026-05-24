import type { Venda } from "../../lib/database.types";
import type { Sale } from "./types";

export function mapSaleFromSupabase(row: Venda): Sale {
  return {
    id: row.id,
    vendedorId: row.vendedor_id,
    produtoId: row.produto_id,
    vendedorNome: "Vendedor sincronizado",
    tipoVendedor: row.tipo_vendedor === "dono" ? "owner" : "seller",
    produtoNome: "Produto sincronizado",
    status: row.status,
    comprovantePixUrl: row.comprovante_pix_url ?? "",
    quantidade: row.quantidade,
    valorVendido: Number(row.valor_real_vendido ?? row.valor_total),
    custoInternoAdmin: Number(row.custo_interno_admin ?? row.custo_unitario),
    custoInternoTotal:
      Number(row.custo_interno_admin ?? row.custo_unitario) * row.quantidade,
    valorRepasseZadoni: Number(row.valor_repasse_zadoni ?? row.preco_venda),
    repasseTotalZadoni:
      Number(row.valor_repasse_zadoni ?? row.preco_venda) * row.quantidade,
    precoSugeridoVenda: Number(row.preco_sugerido_venda ?? row.preco_venda),
    precoSugeridoTotal:
      Number(row.preco_sugerido_venda ?? row.preco_venda) * row.quantidade,
    saldoVendedor: Number(row.saldo_vendedor ?? row.lucro),
    lucroZadoni: Number(row.lucro_zadoni ?? row.lucro),
    diferencaPrecoSugerido: Number(row.diferenca_preco_sugerido ?? 0),
    lucro: Number(row.saldo_vendedor ?? row.lucro),
    pontosGerados: row.pontos_gerados,
    createdAt: row.created_at,
  };
}

export function mapSaleToSupabase(sale: Sale) {
  return {
    id: sale.id,
    vendedor_id: sale.vendedorId,
    produto_id: sale.produtoId,
    tipo_vendedor:
      sale.tipoVendedor === "owner" ? ("dono" as const) : ("vendedor" as const),
    quantidade: sale.quantidade,
    preco_venda: sale.valorVendido / sale.quantidade,
    custo_unitario: sale.custoInternoAdmin,
    valor_real_vendido: sale.valorVendido,
    custo_interno_admin: sale.custoInternoAdmin,
    valor_repasse_zadoni: sale.valorRepasseZadoni,
    preco_sugerido_venda: sale.precoSugeridoVenda,
    comprovante_pix_url: sale.comprovantePixUrl || null,
    saldo_vendedor: sale.saldoVendedor,
    lucro_zadoni: sale.lucroZadoni,
    diferenca_preco_sugerido: sale.diferencaPrecoSugerido,
    pontos_gerados: sale.pontosGerados,
    status: sale.status,
    created_at: sale.createdAt,
  };
}
