import {
  Award,
  BadgeDollarSign,
  Boxes,
  Clock3,
  MessageCircle,
  PackageCheck,
  ReceiptText,
  TrendingUp,
} from "lucide-react";
import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { formatCurrency } from "../features/dashboard/dashboardUtils";
import { useProducts } from "../features/products/useProducts";
import { useReferrals } from "../features/referrals/useReferrals";
import {
  getHourlyProfitTimeline,
  getSalesFromDay,
} from "../features/sales/salesStats";
import { SellerSaleForm } from "../features/sales/components/SellerSaleForm";
import { recalculateSaleWithProduct } from "../features/sales/salesUtils";
import { useSales } from "../features/sales/useSales";
import { SellerStatusBadge } from "../features/sellers/components/SellerStatusBadge";
import { getSellerName } from "../features/sellers/sellerUtils";
import { useSellers } from "../features/sellers/useSellers";

type PainelVendedorProps = {
  publicMode?: boolean;
};

export function PainelVendedor({ publicMode = false }: PainelVendedorProps) {
  const { vendedorId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { sellers } = useSellers();
  const { products } = useProducts();
  const { sales, setSales } = useSales();
  const { referrals } = useReferrals();
  const activeSellers = sellers.filter((seller) => seller.status === "active");
  const selectedSellerId =
    (publicMode ? vendedorId : searchParams.get("vendedorId")) ??
    activeSellers[0]?.id ??
    sellers[0]?.id;
  const selectedSeller = sellers.find((seller) => seller.id === selectedSellerId);

  const sellerSales = useMemo(
    () =>
      sales
        .filter((sale) => sale.vendedorId === selectedSeller?.id)
        .map((sale) =>
          recalculateSaleWithProduct(
            sale,
            products.find((product) => product.id === sale.produtoId),
            selectedSeller,
          ),
        ),
    [products, sales, selectedSeller?.id],
  );
  const sellerReferrals = useMemo(
    () =>
      referrals.filter(
        (referral) => referral.vendedorIndicadorId === selectedSeller?.id,
      ),
    [referrals, selectedSeller?.id],
  );
  const approvedSellerSales = useMemo(
    () => sellerSales.filter((sale) => sale.status === "paga"),
    [sellerSales],
  );
  const pendingSellerSales = useMemo(
    () => sellerSales.filter((sale) => sale.status === "pendente"),
    [sellerSales],
  );
  const todaySales = useMemo(
    () => getSalesFromDay(approvedSellerSales),
    [approvedSellerSales],
  );
  const hourlyProfitTimeline = useMemo(
    () => getHourlyProfitTimeline(todaySales),
    [todaySales],
  );
  const totalSold = approvedSellerSales.reduce(
    (total, sale) => total + sale.valorVendido,
    0,
  );
  const totalProfit = approvedSellerSales.reduce(
    (total, sale) => total + sale.saldoVendedor,
    0,
  );
  const todaySold = todaySales.reduce(
    (total, sale) => total + sale.valorVendido,
    0,
  );
  const todayProfit = todaySales.reduce(
    (total, sale) => total + sale.saldoVendedor,
    0,
  );
  const maxHourlyProfit = Math.max(
    ...hourlyProfitTimeline.map((point) => point.profit),
    1,
  );
  const pendingReferralCommission = sellerReferrals
    .filter((referral) => referral.status === "pendente")
    .reduce((total, referral) => total + referral.valorComissao, 0);
  const availableProducts = products.filter(
    (product) => product.status === "active" && product.estoqueAtual > 0,
  );

  function handleSellerSaleSubmit(sale: ReturnType<typeof recalculateSaleWithProduct>) {
    setSales((currentSales) => [sale, ...currentSales]);
  }

  if (!selectedSeller) {
    const emptyState = (
      <section className="space-y-6">
        <PageHeader
          title="Painel do Vendedor"
          description={
            publicMode
              ? "Este link de vendedor nao foi encontrado ou ainda nao esta disponivel."
              : "Cadastre um vendedor ativo para liberar a experiencia individual."
          }
        />
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
          {publicMode
            ? "Confirme se o link compartilhado esta correto."
            : "Nenhum vendedor disponivel. Cadastre o primeiro vendedor na tela de vendedores."}
        </div>
      </section>
    );

    if (publicMode) {
      return (
        <main className="min-h-screen bg-slate-50 px-4 py-5 text-slate-950 sm:px-6 lg:px-8">
          {emptyState}
        </main>
      );
    }

    return emptyState;
  }

  const content = (
    <section className="space-y-6">
      <PageHeader
        title={publicMode ? `Painel de ${selectedSeller.nome}` : "Painel do Vendedor"}
        description="Area individual para acompanhar lucro diario, vendas, pontos, indicacoes e produtos disponiveis."
        action={
          publicMode ? undefined : (
            <select
              value={selectedSeller.id}
              onChange={(event) =>
                setSearchParams({ vendedorId: event.target.value })
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 sm:w-64"
            >
              {sellers.map((seller) => (
                <option key={seller.id} value={seller.id}>
                  {seller.nome}
                </option>
              ))}
            </select>
          )
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Lucro hoje"
          value={formatCurrency(todayProfit)}
          helper={`${todaySales.length} venda(s) hoje`}
          icon={<TrendingUp className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Valor vendido hoje"
          value={formatCurrency(todaySold)}
          helper="Somente vendas do dia"
          icon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Lucro total"
          value={formatCurrency(totalProfit)}
          helper={`${approvedSellerSales.length} venda(s) aprovada(s)`}
          icon={<BadgeDollarSign className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Comissao pendente"
          value={formatCurrency(pendingReferralCommission)}
          helper="Indicacoes ainda nao pagas"
          icon={<PackageCheck className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Pontos acumulados"
          value={String(selectedSeller.pontosAcumulados)}
          helper={`Nivel atual: ${selectedSeller.nivelAtual}`}
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Vendas totais"
          value={String(approvedSellerSales.length)}
          helper={`${formatCurrency(totalSold)} aprovado`}
          icon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Produtos disponiveis"
          value={String(availableProducts.length)}
          helper="Ativos com estoque"
          icon={<Boxes className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Status do kit"
          value={selectedSeller.kitInicialComprado ? "Comprado" : "Pendente"}
          helper="Entrada na operacao"
          icon={<PackageCheck className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <SellerSaleForm
          seller={selectedSeller}
          products={products}
          onSubmit={handleSellerSaleSubmit}
        />

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-950">
            Vendas aguardando aprovacao
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Entram no saldo depois da conferencia do admin.
          </p>
          <div className="mt-4 space-y-3">
            {pendingSellerSales.slice(0, 4).map((sale) => (
              <div
                key={sale.id}
                className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm"
              >
                <p className="font-medium text-slate-950">{sale.produtoNome}</p>
                <p className="mt-1 text-amber-800">
                  {formatCurrency(sale.valorVendido)} - aguardando admin
                </p>
              </div>
            ))}
            {pendingSellerSales.length === 0 ? (
              <p className="rounded-md border border-dashed border-slate-300 px-3 py-6 text-sm text-slate-500">
                Nenhuma venda pendente.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-950">
            Dados do vendedor
          </h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Status</dt>
              <dd>
                <SellerStatusBadge status={selectedSeller.status} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">WhatsApp</dt>
              <dd className="inline-flex items-center gap-2 font-medium text-slate-950">
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                {selectedSeller.whatsapp}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Cidade</dt>
              <dd className="font-medium text-slate-950">
                {selectedSeller.cidade}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Indicador</dt>
              <dd className="font-medium text-slate-950">
                {getSellerName(sellers, selectedSeller.vendedorIndicadorId)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Kit inicial</dt>
              <dd className="font-medium text-slate-950">
                {selectedSeller.kitInicialComprado ? "Comprado" : "Pendente"}
              </dd>
            </div>
          </dl>
          {publicMode ? null : (
            <Link
              to={`/vendedores/${selectedSeller.id}`}
              className="mt-5 inline-flex w-full items-center justify-center rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Ver cadastro completo
            </Link>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-emerald-50 text-emerald-700">
              <Boxes className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Produtos disponiveis
              </h2>
              <p className="text-sm text-slate-500">
                Produtos ativos com estoque para venda.
              </p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {availableProducts.slice(0, 6).map((product) => (
              <div
                key={product.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-slate-950">{product.nome}</p>
                  <p className="text-sm text-slate-500">{product.categoria}</p>
                </div>
                <div className="text-sm text-slate-700">
                  {formatCurrency(product.precoSugeridoVenda)} - {product.estoqueAtual} un.
                </div>
              </div>
            ))}
            {availableProducts.length === 0 ? (
              <div className="px-5 py-8 text-sm text-slate-500">
                Nenhum produto disponivel no momento.
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <div className="grid h-9 w-9 place-items-center rounded-md bg-emerald-50 text-emerald-700">
            <Clock3 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Lucro ao longo do dia
            </h2>
            <p className="text-sm text-slate-500">
              Evolucao por horario das vendas registradas hoje.
            </p>
          </div>
        </div>
        <div className="space-y-4 p-5">
          {hourlyProfitTimeline.map((point) => (
            <div
              key={point.hour}
              className="grid gap-2 md:grid-cols-[5rem_1fr_12rem] md:items-center"
            >
              <div className="text-sm font-semibold text-slate-950">
                {point.label}
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600"
                  style={{
                    width: `${Math.max((point.profit / maxHourlyProfit) * 100, 6)}%`,
                  }}
                />
              </div>
              <div className="text-sm text-slate-600 md:text-right">
                {formatCurrency(point.profit)} / acum.{" "}
                {formatCurrency(point.accumulatedProfit)}
              </div>
            </div>
          ))}
          {hourlyProfitTimeline.length === 0 ? (
            <div className="rounded-md border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500">
              Nenhuma venda registrada hoje para este vendedor.
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-950">
              Ultimas vendas
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {sellerSales.slice(0, 5).map((sale) => (
              <div
                key={sale.id}
                className="flex items-center justify-between gap-4 px-5 py-4 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-950">{sale.produtoNome}</p>
                  <p className="text-slate-500">{sale.quantidade} unidade(s)</p>
                  <p className="text-slate-500">
                    {sale.status === "paga" ? "Aprovada" : "Pendente"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-slate-950">
                    {formatCurrency(sale.valorVendido)}
                  </p>
                  <p className="text-emerald-700">
                    Saldo {formatCurrency(sale.saldoVendedor)}
                  </p>
                  <p className="text-slate-500">
                    Repasse {formatCurrency(sale.repasseTotalZadoni)}
                  </p>
                  <p className="text-slate-500">
                    Dif. sugerido {formatCurrency(sale.diferencaPrecoSugerido)}
                  </p>
                </div>
              </div>
            ))}
            {sellerSales.length === 0 ? (
              <div className="px-5 py-8 text-sm text-slate-500">
                Nenhuma venda registrada para este vendedor.
              </div>
            ) : null}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-950">
              Indicacoes feitas
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {sellerReferrals.slice(0, 5).map((referral) => (
              <div
                key={referral.id}
                className="flex items-center justify-between gap-4 px-5 py-4 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-950">
                    {referral.vendedorIndicadoNome}
                  </p>
                  <p className="text-slate-500">{referral.status}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-slate-950">
                    {formatCurrency(referral.valorComissao)}
                  </p>
                  <p className="text-emerald-700">
                    {referral.pontosGerados} pontos
                  </p>
                </div>
              </div>
            ))}
            {sellerReferrals.length === 0 ? (
              <div className="px-5 py-8 text-sm text-slate-500">
                Nenhuma indicacao registrada para este vendedor.
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );

  if (publicMode) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-5 text-slate-950 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 border-b border-slate-200 pb-4">
            <p className="text-sm font-semibold text-emerald-700">Zadoni Club</p>
            <p className="text-xs text-slate-500">
              Acesso individual do vendedor
            </p>
          </div>
          {content}
        </div>
      </main>
    );
  }

  return content;
}
