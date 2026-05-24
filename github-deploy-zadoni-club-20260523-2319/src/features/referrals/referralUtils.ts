import type { Seller } from "../sellers/types";
import { createId } from "../../lib/id";
import type {
  Referral,
  ReferralFormValues,
  ReferralStatus,
  ReferralSummary,
} from "./types";

export const REFERRAL_COMMISSION_PERCENTAGE = 35;

export const emptyReferralForm: ReferralFormValues = {
  vendedorIndicadorId: "",
  vendedorIndicadoId: "",
  valorCompraInicial: 0,
  dataIndicacao: new Date().toISOString().slice(0, 10),
};

export function calculateReferralSummary(
  values: ReferralFormValues,
): ReferralSummary {
  const valorCompraInicial = Number(values.valorCompraInicial);

  return {
    percentualComissao: REFERRAL_COMMISSION_PERCENTAGE,
    valorComissao:
      (valorCompraInicial * REFERRAL_COMMISSION_PERCENTAGE) / 100,
    pontosGerados: calculateReferralPoints(valorCompraInicial),
  };
}

export function createReferral(
  values: ReferralFormValues,
  indicator: Seller,
  indicated: Seller,
): Referral {
  const normalizedValues = normalizeReferralFormValues(values);

  return {
    ...normalizedValues,
    ...calculateReferralSummary(normalizedValues),
    id: createId(),
    vendedorIndicadorNome: indicator.nome,
    vendedorIndicadoNome: indicated.nome,
    status: "pendente",
    createdAt: new Date().toISOString(),
  };
}

export function markReferralAsPaid(
  referrals: Referral[],
  referralId: string,
): Referral[] {
  return updateReferralStatus(referrals, referralId, "pago");
}

export function canCreateReferral(
  values: ReferralFormValues,
  indicator: Seller | undefined,
  indicated: Seller | undefined,
) {
  if (!indicator || !indicated) {
    return false;
  }

  return (
    indicator.id !== indicated.id &&
    indicator.status === "active" &&
    indicated.status === "active" &&
    values.valorCompraInicial > 0 &&
    Boolean(values.dataIndicacao)
  );
}

function updateReferralStatus(
  referrals: Referral[],
  referralId: string,
  status: ReferralStatus,
) {
  return referrals.map((referral) =>
    referral.id === referralId
      ? {
          ...referral,
          status,
        }
      : referral,
  );
}

function calculateReferralPoints(valorCompraInicial: number) {
  return Math.floor(valorCompraInicial / 10);
}

function normalizeReferralFormValues(
  values: ReferralFormValues,
): ReferralFormValues {
  return {
    vendedorIndicadorId: values.vendedorIndicadorId,
    vendedorIndicadoId: values.vendedorIndicadoId,
    valorCompraInicial: Number(values.valorCompraInicial),
    dataIndicacao: values.dataIndicacao,
  };
}
