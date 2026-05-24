import type { Product } from "../products/types";
import { createId } from "../../lib/id";
import type { Seller } from "../sellers/types";
import type { Sale, SaleFormValues, SaleStatus, SaleSummary } from "./types";

export const emptySaleForm: SaleFormValues = {
  vendedorId: "",
  produtoId: "",
  quantidade: 1,
  valorVendido: 0,
};

export function calculateSaleSummary(
  product: Product | undefined,
  values: SaleFormValues,
  seller?: Seller,
): SaleSummary {
  if (!product) {
    return {
      valorVendido: Number(values.valorVendido),
      custoInternoAdmin: 0,
      custoInternoTotal: 0,
      valorRepasseZadoni: 0,
      repasseTotalZadoni: 0,
      precoSugeridoVenda: 0,
      precoSugeridoTotal: 0,
      saldoVendedor: 0,
      lucroZadoni: 0,
      diferencaPrecoSugerido: 0,
      pontosGerados: 0,
    };
  }

  const quantidade = Number(values.quantidade);
  const valorVendido = Number(values.valorVendido);
  const custoInternoTotal = product.custoInternoAdmin * quantidade;
  const isOwnerSale = seller?.tipo === "owner";
  const repasseTotalZadoni = isOwnerSale
    ? valorVendido
    : product.valorRepasseZadoni * quantidade;
  const precoSugeridoTotal = product.precoSugeridoVenda * quantidade;
  const saldoVendedor = isOwnerSale ? 0 : valorVendido - repasseTotalZadoni;
  const lucroZadoni = isOwnerSale
    ? valorVendido - custoInternoTotal
    : repasseTotalZadoni - custoInternoTotal;
  const diferencaPrecoSugerido = valorVendido - precoSugeridoTotal;

  return {
    valorVendido,
    custoInternoAdmin: product.custoInternoAdmin,
    custoInternoTotal,
    valorRepasseZadoni: isOwnerSale
      ? valorVendido / quantidade
      : product.valorRepasseZadoni,
    repasseTotalZadoni,
    precoSugeridoVenda: product.precoSugeridoVenda,
    precoSugeridoTotal,
    saldoVendedor,
    lucroZadoni,
    diferencaPrecoSugerido,
    pontosGerados: isOwnerSale ? 0 : product.pontosPorVenda * quantidade,
  };
}

export function createSale(
  values: SaleFormValues,
  seller: Seller,
  product: Product,
  options?: {
    status?: SaleStatus;
    comprovantePixUrl?: string;
  },
): Sale {
  const normalizedValues = normalizeSaleFormValues(values);
  const summary = calculateSaleSummary(product, normalizedValues, seller);

  return {
    ...normalizedValues,
    ...summary,
    id: createId(),
    vendedorNome: seller.nome,
    tipoVendedor: seller.tipo,
    produtoNome: product.nome,
    status: options?.status ?? "paga",
    comprovantePixUrl: options?.comprovantePixUrl ?? "",
    lucro: summary.saldoVendedor,
    createdAt: new Date().toISOString(),
  };
}

export function recalculateSaleWithProduct(
  sale: Sale,
  product: Product | undefined,
  seller?: Seller,
): Sale {
  if (!product) {
    return sale;
  }

  const summary = calculateSaleSummary(
    product,
    {
      vendedorId: sale.vendedorId,
      produtoId: sale.produtoId,
      quantidade: sale.quantidade,
      valorVendido: sale.valorVendido,
    },
    seller ?? ({ tipo: sale.tipoVendedor } as Seller),
  );

  return {
    ...sale,
    ...summary,
    tipoVendedor: sale.tipoVendedor ?? seller?.tipo ?? "seller",
    produtoNome: product.nome,
    status: sale.status ?? "paga",
    comprovantePixUrl: sale.comprovantePixUrl ?? "",
    lucro: summary.saldoVendedor,
  };
}

export function recalculateSale(
  sale: Sale,
  values: SaleFormValues,
  product: Product,
  seller: Seller,
  options?: {
    status?: SaleStatus;
    comprovantePixUrl?: string;
  },
): Sale {
  const normalizedValues = normalizeSaleFormValues(values);
  const summary = calculateSaleSummary(product, normalizedValues, seller);

  return {
    ...sale,
    ...normalizedValues,
    ...summary,
    vendedorNome: seller.nome,
    tipoVendedor: seller.tipo,
    produtoNome: product.nome,
    status: options?.status ?? sale.status,
    comprovantePixUrl: options?.comprovantePixUrl ?? sale.comprovantePixUrl,
    lucro: summary.saldoVendedor,
  };
}

export function isApprovedSale(sale: Pick<Sale, "status">) {
  return sale.status === "paga";
}

export function updateSaleStatus(
  sales: Sale[],
  saleId: string,
  status: SaleStatus,
): Sale[] {
  return sales.map((sale) =>
    sale.id === saleId
      ? {
          ...sale,
          status,
        }
      : sale,
  );
}

export function decreaseProductStock(
  products: Product[],
  productId: string,
  quantity: number,
): Product[] {
  return products.map((product) =>
    product.id === productId
      ? {
          ...product,
          estoqueAtual: Math.max(0, product.estoqueAtual - quantity),
        }
      : product,
  );
}

export function canRegisterSale(
  values: SaleFormValues,
  product: Product | undefined,
  seller: Seller | undefined,
) {
  if (!seller || !product) {
    return false;
  }

  if (product.status !== "active" || seller.status !== "active") {
    return false;
  }

  return (
    values.quantidade > 0 &&
    values.valorVendido > 0 &&
    product.estoqueAtual >= values.quantidade
  );
}

function normalizeSaleFormValues(values: SaleFormValues): SaleFormValues {
  return {
    vendedorId: values.vendedorId,
    produtoId: values.produtoId,
    quantidade: Number(values.quantidade),
    valorVendido: Number(values.valorVendido),
  };
}
