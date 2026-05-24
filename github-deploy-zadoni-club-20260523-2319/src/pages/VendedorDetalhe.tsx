import { ArrowLeft, Award, MapPin, MessageCircle, PackageCheck } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { SellerStatusBadge } from "../features/sellers/components/SellerStatusBadge";
import { getSellerName } from "../features/sellers/sellerUtils";
import { useSellers } from "../features/sellers/useSellers";

export function VendedorDetalhe() {
  const { vendedorId } = useParams();
  const { sellers } = useSellers();
  const seller = sellers.find((currentSeller) => currentSeller.id === vendedorId);

  if (!seller) {
    return <Navigate to="/vendedores" replace />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title={seller.nome}
        description="Pagina individual do vendedor com dados cadastrais, progresso e relacionamento de indicacao."
        action={
          <Link
            to="/vendedores"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-5">
        <MetricCard
          label="Tipo"
          value={seller.tipo === "owner" ? "Dono / Zadoni" : "Vendedor"}
          helper="Regra de lucro"
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Nivel atual"
          value={seller.nivelAtual}
          helper="Classificacao comercial"
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Pontos acumulados"
          value={String(seller.pontosAcumulados)}
          helper="Pontuacao total"
          icon={<Award className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Kit inicial"
          value={seller.kitInicialComprado ? "Comprado" : "Pendente"}
          helper="Entrada na operacao"
          icon={<PackageCheck className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Cidade"
          value={seller.cidade}
          helper="Base de atuacao"
          icon={<MapPin className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-950">
            Dados do vendedor
          </h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Tipo</dt>
              <dd className="font-medium text-slate-950">
                {seller.tipo === "owner" ? "Dono / Zadoni" : "Vendedor"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Status</dt>
              <dd>
                <SellerStatusBadge status={seller.status} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">WhatsApp</dt>
              <dd className="inline-flex items-center gap-2 font-medium text-slate-950">
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                {seller.whatsapp}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Vendedor indicador</dt>
              <dd className="font-medium text-slate-950">
                {getSellerName(sellers, seller.vendedorIndicadorId)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-950">
            Proximas integracoes
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Esta pagina ja esta pronta para receber vendas, comissoes,
            indicacoes e historico real do Supabase quando a camada de dados for
            conectada.
          </p>
        </div>
      </div>
    </section>
  );
}
