import type { Produto } from "../../lib/database.types";
import type { Product } from "./types";

export function mapProductFromSupabase(row: Produto): Product {
  return {
    id: row.id,
    nome: row.nome,
    codigo: row.sku ?? "",
    categoria: row.categoria,
    descricao: row.descricao ?? "",
    observacaoInterna: row.observacao_interna ?? "",
    imagemUrl: row.imagem_url ?? "",
    custoInternoAdmin: Number(row.custo_interno_admin ?? row.preco_custo),
    valorRepasseZadoni: Number(row.valor_repasse_zadoni ?? row.preco_sugerido),
    precoSugeridoVenda: Number(row.preco_sugerido_venda ?? row.preco_sugerido),
    pontosPorVenda: row.pontos_por_venda ?? 0,
    estoqueAtual: row.estoque_atual,
    status: row.ativo ? "active" : "inactive",
  };
}

export function mapProductToSupabase(product: Product) {
  return {
    id: product.id,
    nome: product.nome,
    categoria: product.categoria,
    descricao: product.descricao || null,
    observacao_interna: product.observacaoInterna || null,
    sku: product.codigo || null,
    imagem_url: product.imagemUrl || null,
    preco_custo: product.custoInternoAdmin,
    preco_sugerido: product.precoSugeridoVenda,
    custo_interno_admin: product.custoInternoAdmin,
    valor_repasse_zadoni: product.valorRepasseZadoni,
    preco_sugerido_venda: product.precoSugeridoVenda,
    pontos_por_venda: product.pontosPorVenda,
    estoque_atual: product.estoqueAtual,
    ativo: product.status === "active",
  };
}
