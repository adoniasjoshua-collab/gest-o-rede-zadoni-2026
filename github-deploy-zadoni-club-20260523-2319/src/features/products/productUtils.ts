import type { Product, ProductFormValues } from "./types";
import { createId } from "../../lib/id";

export const LOW_STOCK_LIMIT = 5;

export const emptyProductForm: ProductFormValues = {
  nome: "",
  codigo: "",
  categoria: "",
  descricao: "",
  observacaoInterna: "",
  imagemUrl: "",
  custoInternoAdmin: 0,
  valorRepasseZadoni: 0,
  precoSugeridoVenda: 0,
  pontosPorVenda: 0,
  estoqueAtual: 0,
  status: "active",
};

export function createProduct(values: ProductFormValues): Product {
  return {
    ...normalizeProductFormValues(values),
    id: createId(),
  };
}

export function duplicateProduct(product: Product): Product {
  return {
    ...product,
    id: createId(),
    nome: `${product.nome} - copia`,
    codigo: "",
    estoqueAtual: 0,
  };
}

export function updateProduct(
  products: Product[],
  productId: string,
  values: ProductFormValues,
): Product[] {
  return products.map((product) =>
    product.id === productId
      ? { ...product, ...normalizeProductFormValues(values) }
      : product,
  );
}

export function toggleProductStatus(
  products: Product[],
  productId: string,
): Product[] {
  return products.map((product) =>
    product.id === productId
      ? {
          ...product,
          status: product.status === "active" ? "inactive" : "active",
        }
      : product,
  );
}

export function deleteProduct(products: Product[], productId: string): Product[] {
  return products.filter((product) => product.id !== productId);
}

export function isLowStock(product: Product) {
  return product.estoqueAtual <= LOW_STOCK_LIMIT;
}

export function getProductMargin(product: Product) {
  return product.valorRepasseZadoni - product.custoInternoAdmin;
}

export function getProductSellerProfit(product: Product) {
  return product.precoSugeridoVenda - product.valorRepasseZadoni;
}

function normalizeProductFormValues(values: ProductFormValues): ProductFormValues {
  return {
    nome: values.nome.trim(),
    codigo: values.codigo.trim(),
    categoria: values.categoria.trim(),
    descricao: values.descricao.trim(),
    observacaoInterna: values.observacaoInterna.trim(),
    imagemUrl: values.imagemUrl,
    custoInternoAdmin: Number(values.custoInternoAdmin),
    valorRepasseZadoni: Number(values.valorRepasseZadoni),
    precoSugeridoVenda: Number(values.precoSugeridoVenda),
    pontosPorVenda: Number(values.pontosPorVenda),
    estoqueAtual: Number(values.estoqueAtual),
    status: values.status,
  };
}
