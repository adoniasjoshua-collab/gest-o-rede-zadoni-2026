export type ReferralStatus = "pendente" | "pago";

export type ReferralFormValues = {
  vendedorIndicadorId: string;
  vendedorIndicadoId: string;
  valorCompraInicial: number;
  dataIndicacao: string;
};

export type ReferralSummary = {
  percentualComissao: number;
  valorComissao: number;
  pontosGerados: number;
};

export type Referral = ReferralFormValues &
  ReferralSummary & {
    id: string;
    vendedorIndicadorNome: string;
    vendedorIndicadoNome: string;
    status: ReferralStatus;
    createdAt: string;
  };
