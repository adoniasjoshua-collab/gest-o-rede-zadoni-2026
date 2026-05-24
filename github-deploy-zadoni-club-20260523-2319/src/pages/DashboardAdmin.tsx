import { useMemo, useState } from "react";
import {
  BadgeDollarSign,
  Banknote,
  ChartNoAxesColumnIncreasing,
  PackageCheck,
  ReceiptText,
  Users,
  WalletCards,
} from "lucide-react";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { DashboardFilters } from "../features/dashboard/components/DashboardFilters";
import { TopVendorsRanking } from "../features/dashboard/components/TopVendorsRanking";
import {
  calculateDashboardMetrics,
  formatCurrency,
  getDashboardDateRange,
} from "../features/dashboard/dashboardUtils";
import { useProducts } from "../features/products/useProducts";
import { useReferrals } from "../features/referrals/useReferrals";
import { recalculateSaleWithProduct } from "../features/sales/salesUtils";
import { useSales } from "../features/sales/useSales";
import { useSellers } from "../features/sellers/useSellers";
import type {
  DashboardDateRange,
  DashboardPeriod,
} from "../features/dashboard/types";

const initialCustomRange: DashboardDateRange = {
  start: "2026-05-01",
  end: "2026-05-19",
};

export function DashboardAdmin() {
  const { sales } = useSales();
  const { products } = useProducts();
  const { sellers } = useSellers();
  const { referrals } = useReferrals();
  const [period, setPeriod] = useState<DashboardPeriod>("month");
  const [customRange, setCustomRange] =
    useState<DashboardDateRange>(initialCustomRange);

  const activeRange = useMemo(
    () => getDashboardDateRange(period, customRange),
    [customRange, period],
  );

  const displayedSales = useMemo(
    () =>
      sales.map((sale) => ({
        ...sale,
        vendedorNome:
          sellers.find((seller) => seller.id === sale.vendedorId)?.nome ??
          sale.vendedorNome,
        produtoNome:
          products.find((product) => product.id === sale.produtoId)?.nome ??
          sale.produtoNome,
      }))
      .map((sale) =>
        recalculateSaleWithProduct(
          sale,
          products.find((product) => product.id === sale.produtoId),
          sellers.find((seller) => seller.id === sale.vendedorId),
        ),
      ),
    [products, sales, sellers],
  );
  const filteredDisplayedSales = useMemo(
    () =>
      displayedSales
        .filter((sale) => sale.status === "paga")
        .filter((sale) =>
          isDateWithinDashboardRange(sale.createdAt, activeRange),
        ),
    [activeRange, displayedSales],
  );
  const metrics = useMemo(
    () =>
      calculateDashboardMetrics({
        sales: displayedSales.filter((sale) => sale.status === "paga"),
        sellers,
        referrals,
        range: activeRange,
      }),
    [activeRange, displayedSales, referrals, sellers],
  );
  const adminFinancials = filteredDisplayedSales.reduce(
    (acc, sale) => ({
      custoInterno: acc.custoInterno + sale.custoInternoTotal,
      repasseEsperado: acc.repasseEsperado + sale.repasseTotalZadoni,
      lucroZadoni: acc.lucroZadoni + sale.lucroZadoni,
      saldoVendedor: acc.saldoVendedor + sale.saldoVendedor,
      variacaoSugerido: acc.variacaoSugerido + sale.diferencaPrecoSugerido,
    }),
    {
      custoInterno: 0,
      repasseEsperado: 0,
      lucroZadoni: 0,
      saldoVendedor: 0,
      variacaoSugerido: 0,
    },
  );

  return (
    <section className="space-y-6">
      <PageHeader
        title="Dashboard Admin"
        description="Acompanhe vendas, lucro, comissoes e desempenho dos vendedores em uma visao administrativa."
      />

      <DashboardFilters
        period={period}
        customRange={customRange}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Valor total vendido"
          value={formatCurrency(metrics.valorTotalVendido)}
          helper="Soma das vendas no periodo"
          icon={<Banknote className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Quantidade total de vendas"
          value={String(metrics.quantidadeTotalVendas)}
          helper="Pedidos registrados no periodo"
          icon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Saldo total dos vendedores"
          value={formatCurrency(metrics.lucroTotalVendedores)}
          helper="Valor vendido menos repasse"
          icon={
            <ChartNoAxesColumnIncreasing
              className="h-4 w-4"
              aria-hidden="true"
            />
          }
        />
        <MetricCard
          label="Total de vendedores ativos"
          value={String(metrics.totalVendedoresAtivos)}
          helper="Base ativa atual"
          icon={<Users className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Produto mais vendido"
          value={metrics.produtoMaisVendido}
          helper="Por quantidade vendida"
          icon={<PackageCheck className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Comissao total pendente"
          value={formatCurrency(metrics.comissaoTotalPendente)}
          helper="Valores ainda em aberto"
          icon={<WalletCards className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Comissao total paga"
          value={formatCurrency(metrics.comissaoTotalPaga)}
          helper="Comissoes ja quitadas"
          icon={<BadgeDollarSign className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Custo interno"
          value={formatCurrency(adminFinancials.custoInterno)}
          helper="Total das vendas reais"
        />
        <MetricCard
          label="Repasse esperado"
          value={formatCurrency(adminFinancials.repasseEsperado)}
          helper="Valor devido para Zadoni"
        />
        <MetricCard
          label="Lucro Zadoni"
          value={formatCurrency(adminFinancials.lucroZadoni)}
          helper="Repasse menos custo interno"
        />
        <MetricCard
          label="Saldo vendedores"
          value={formatCurrency(adminFinancials.saldoVendedor)}
          helper="Valor vendido menos repasse"
        />
        <MetricCard
          label="Variacao sugerido"
          value={formatCurrency(adminFinancials.variacaoSugerido)}
          helper="Vendido vs. sugerido"
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-950">
            Impacto financeiro por venda
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Visao administrativa com repasse, saldo do vendedor e variacao do
            preco sugerido.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[72rem] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Vendedor</th>
                <th className="px-5 py-3 font-semibold">Produto</th>
                <th className="px-5 py-3 font-semibold">Valor vendido</th>
                <th className="px-5 py-3 font-semibold">Custo interno</th>
                <th className="px-5 py-3 font-semibold">Repasse esperado</th>
                <th className="px-5 py-3 font-semibold">Lucro Zadoni</th>
                <th className="px-5 py-3 font-semibold">Saldo vendedor</th>
                <th className="px-5 py-3 font-semibold">Var. sugerido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDisplayedSales.slice(0, 10).map((sale) => (
                <tr key={sale.id}>
                  <td className="px-5 py-4 font-medium text-slate-950">
                    {sale.vendedorNome}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {sale.produtoNome}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(sale.valorVendido)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(sale.custoInternoTotal)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(sale.repasseTotalZadoni)}
                  </td>
                  <td className="px-5 py-4 text-emerald-700">
                    {formatCurrency(sale.lucroZadoni)}
                  </td>
                  <td className="px-5 py-4 text-slate-950">
                    {formatCurrency(sale.saldoVendedor)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(sale.diferencaPrecoSugerido)}
                  </td>
                </tr>
              ))}
              {filteredDisplayedSales.length === 0 ? (
                <tr>
                  <td className="px-5 py-8 text-center text-slate-500" colSpan={8}>
                    Nenhuma venda real registrada ainda.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <TopVendorsRanking vendors={metrics.rankingTopVendedores} />
    </section>
  );
}

function isDateWithinDashboardRange(dateValue: string, range: DashboardDateRange) {
  const date = new Date(dateValue).getTime();
  const start = new Date(`${range.start}T00:00:00`).getTime();
  const end = new Date(`${range.end}T23:59:59.999`).getTime();

  return date >= start && date <= end;
}
