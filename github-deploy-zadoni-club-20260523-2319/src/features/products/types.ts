export type ProductStatus = "active" | "inactive";

export type Product = {
  id: string;
  nome: string;
  codigo: string;
  categoria: string;
  descricao: string;
  observacaoInterna: string;
  imagemUrl: string;
  custoInternoAdmin: number;
  valorRepasseZadoni: number;
  precoSugeridoVenda: number;
  pontosPorVenda: number;
  estoqueAtual: number;
  status: ProductStatus;
};

export type ProductFormValues = Omit<Product, "id">;
