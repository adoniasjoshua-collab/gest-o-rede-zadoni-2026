import { BadgeDollarSign, Network, WalletCards } from "lucide-react";
import { useMemo, useState } from "react";
import { DataSyncNotice } from "../components/DataSyncNotice";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { formatCurrency } from "../features/dashboard/dashboardUtils";
import { ReferralForm } from "../features/referrals/components/ReferralForm";
import { ReferralTable } from "../features/referrals/components/ReferralTable";
import {
  calculateReferralSummary,
  canCreateReferral,
  createReferral,
  emptyReferralForm,
  markReferralAsPaid,
} from "../features/referrals/referralUtils";
import type { ReferralFormValues } from "../features/referrals/types";
import { useReferrals } from "../features/referrals/useReferrals";
import { applyReferralSellerEffects } from "../features/sellers/sellerUtils";
import { useSellers } from "../features/sellers/useSellers";

export function Indicacoes() {
  const { sellers, setSellers, syncError: sellersSyncError } = useSellers();
  const {
    referrals,
    setReferrals,
    isLoading,
    syncError: referralsSyncError,
  } = useReferrals();
  const [formValues, setFormValues] =
    useState<ReferralFormValues>(emptyReferralForm);

  const selectedIndicator = sellers.find(
    (seller) => seller.id === formValues.vendedorIndicadorId,
  );
  const selectedIndicated = sellers.find(
    (seller) => seller.id === formValues.vendedorIndicadoId,
  );
  const summary = useMemo(
    () => calculateReferralSummary(formValues),
    [formValues],
  );
  const canSave = canCreateReferral(
    formValues,
    selectedIndicator,
    selectedIndicated,
  );
  const totalPendingCommission = referrals
    .filter((referral) => referral.status === "pendente")
    .reduce((total, referral) => total + referral.valorComissao, 0);
  const totalPaidCommission = referrals
    .filter((referral) => referral.status === "pago")
    .reduce((total, referral) => total + referral.valorComissao, 0);
  const totalReferralPoints = referrals.reduce(
    (total, referral) => total + referral.pontosGerados,
    0,
  );
  const displayedReferrals = useMemo(
    () =>
      referrals.map((referral) => ({
        ...referral,
        vendedorIndicadorNome:
          sellers.find((seller) => seller.id === referral.vendedorIndicadorId)
            ?.nome ?? referral.vendedorIndicadorNome,
        vendedorIndicadoNome:
          sellers.find((seller) => seller.id === referral.vendedorIndicadoId)
            ?.nome ?? referral.vendedorIndicadoNome,
      })),
    [referrals, sellers],
  );

  function handleSubmitReferral() {
    if (!selectedIndicator || !selectedIndicated || !canSave) {
      return;
    }

    const referral = createReferral(
      formValues,
      selectedIndicator,
      selectedIndicated,
    );

    setReferrals((currentReferrals) => [referral, ...currentReferrals]);
    setSellers((currentSellers) =>
      applyReferralSellerEffects(
        currentSellers,
        selectedIndicator.id,
        selectedIndicated.id,
        referral.pontosGerados,
      ),
    );
    setFormValues({
      ...emptyReferralForm,
      dataIndicacao: new Date().toISOString().slice(0, 10),
    });
  }

  function handleMarkPaid(referralId: string) {
    setReferrals((currentReferrals) =>
      markReferralAsPaid(currentReferrals, referralId),
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Indicacoes"
        description="Registre indicacoes, calcule a comissao de 35% sobre a compra inicial e gere pontos extras para o indicador."
      />

      <DataSyncNotice
        isLoading={isLoading}
        error={referralsSyncError ?? sellersSyncError}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Indicacoes registradas"
          value={String(referrals.length)}
          helper="Historico local"
          icon={<Network className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Comissao pendente"
          value={formatCurrency(totalPendingCommission)}
          helper="Aguardando pagamento"
          icon={<WalletCards className="h-4 w-4" aria-hidden="true" />}
        />
        <MetricCard
          label="Comissao paga"
          value={formatCurrency(totalPaidCommission)}
          helper={`${totalReferralPoints} pontos extras gerados`}
          icon={<BadgeDollarSign className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <ReferralForm
        values={formValues}
        sellers={sellers}
        summary={summary}
        canSave={canSave}
        onChange={setFormValues}
        onSubmit={handleSubmitReferral}
      />

      <ReferralTable referrals={displayedReferrals} onMarkPaid={handleMarkPaid} />
    </section>
  );
}
