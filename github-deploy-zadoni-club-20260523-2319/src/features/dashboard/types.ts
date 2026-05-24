export type DashboardPeriod = "today" | "week" | "month" | "custom";

export type DashboardDateRange = {
  start: string;
  end: string;
};

export type TopVendor = {
  vendedorId: string;
  nome: string;
  totalVendido: number;
  quantidadeVendas: number;
  saldoVendedor: number;
};

export type DashboardMetrics = {
  valorTotalVendido: number;
  quantidadeTotalVendas: number;
  lucroTotalVendedores: number;
  totalVendedoresAtivos: number;
  produtoMaisVendido: string;
  comissaoTotalPendente: number;
  comissaoTotalPaga: number;
  rankingTopVendedores: TopVendor[];
};
