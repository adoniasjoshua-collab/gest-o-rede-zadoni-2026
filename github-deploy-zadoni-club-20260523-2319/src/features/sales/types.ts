import type { SellerType } from "../sellers/types";

export type SaleStatus = "pendente" | "paga" | "cancelada" | "estornada";

export type SaleFormValues = {
  vendedorId: string;
  produtoId: string;
  quantidade: number;
  valorVendido: number;
};

export type SaleSummary = {
  valorVendido: number;
  custoInternoAdmin: number;
  custoInternoTotal: number;
  valorRepasseZadoni: number;
  repasseTotalZadoni: number;
  precoSugeridoVenda: number;
  precoSugeridoTotal: number;
  saldoVendedor: number;
  lucroZadoni: number;
  diferencaPrecoSugerido: number;
  pontosGerados: number;
};

export type Sale = SaleFormValues &
  SaleSummary & {
    id: string;
    vendedorNome: string;
    tipoVendedor: SellerType;
    produtoNome: string;
    status: SaleStatus;
    comprovantePixUrl: string;
    lucro: number;
    createdAt: string;
  };
