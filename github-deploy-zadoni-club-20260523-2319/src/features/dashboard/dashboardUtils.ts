import type {
  DashboardDateRange,
  DashboardMetrics,
  DashboardPeriod,
  TopVendor,
} from "./types";
import type { Referral } from "../referrals/types";
import type { Sale } from "../sales/types";
import type { Seller } from "../sellers/types";

export const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function getDashboardDateRange(
  period: DashboardPeriod,
  customRange: DashboardDateRange,
  now = new Date(),
): DashboardDateRange {
  if (period === "custom") {
    return customRange;
  }

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (period === "week") {
    const day = start.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + mondayOffset);
  }

  if (period === "month") {
    start.setDate(1);
  }

  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  return {
    start: toInputDate(start),
    end: toInputDate(end),
  };
}

export function calculateDashboardMetrics(params: {
  sales: Sale[];
  sellers: Seller[];
  referrals: Referral[];
  range: DashboardDateRange,
}): DashboardMetrics {
  const vendasFiltradas = params.sales.filter((sale) =>
    isDateWithinRange(sale.createdAt, params.range),
  );
  const indicacoesFiltradas = params.referrals.filter((referral) =>
    isDateWithinRange(referral.dataIndicacao, params.range),
  );

  const valorTotalVendido = vendasFiltradas.reduce(
    (total, sale) => total + sale.valorVendido,
    0,
  );
  const lucroTotalVendedores = vendasFiltradas.reduce(
    (total, sale) => total + sale.saldoVendedor,
    0,
  );

  return {
    valorTotalVendido,
    quantidadeTotalVendas: vendasFiltradas.length,
    lucroTotalVendedores,
    totalVendedoresAtivos: params.sellers.filter(
      (seller) => seller.status === "active" && seller.tipo !== "owner",
    ).length,
    produtoMaisVendido: getProdutoMaisVendido(vendasFiltradas),
    comissaoTotalPendente: sumReferralCommissions(
      indicacoesFiltradas,
      "pendente",
    ),
    comissaoTotalPaga: sumReferralCommissions(indicacoesFiltradas, "pago"),
    rankingTopVendedores: getRankingTopVendedores(
      vendasFiltradas.filter((sale) => sale.tipoVendedor !== "owner"),
    ),
  };
}

function isDateWithinRange(dateValue: string, range: DashboardDateRange) {
  const date = new Date(dateValue).getTime();
  const start = new Date(`${range.start}T00:00:00`).getTime();
  const end = new Date(`${range.end}T23:59:59.999`).getTime();

  return date >= start && date <= end;
}

function toInputDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getProdutoMaisVendido(vendas: Sale[]) {
  const produtos = vendas.reduce<Record<string, { nome: string; total: number }>>(
    (acc, venda) => {
      const current = acc[venda.produtoId] ?? {
        nome: venda.produtoNome,
        total: 0,
      };

      acc[venda.produtoId] = {
        ...current,
        total: current.total + venda.quantidade,
      };

      return acc;
    },
    {},
  );

  const [produto] = Object.values(produtos).sort((a, b) => b.total - a.total);

  return produto ? `${produto.nome} (${produto.total} un.)` : "Sem vendas";
}

function sumReferralCommissions(referrals: Referral[], status: Referral["status"]) {
  return referrals
    .filter((referral) => referral.status === status)
    .reduce((total, referral) => total + referral.valorComissao, 0);
}

function getRankingTopVendedores(vendas: Sale[]): TopVendor[] {
  const ranking = vendas.reduce<Record<string, TopVendor>>((acc, venda) => {
    const current = acc[venda.vendedorId] ?? {
      vendedorId: venda.vendedorId,
      nome: venda.vendedorNome,
      totalVendido: 0,
      quantidadeVendas: 0,
      saldoVendedor: 0,
    };

    acc[venda.vendedorId] = {
      ...current,
      totalVendido: current.totalVendido + venda.valorVendido,
      quantidadeVendas: current.quantidadeVendas + 1,
      saldoVendedor: current.saldoVendedor + venda.saldoVendedor,
    };

    return acc;
  }, {});

  return Object.values(ranking)
    .sort((a, b) => b.totalVendido - a.totalVendido)
    .slice(0, 5);
}
