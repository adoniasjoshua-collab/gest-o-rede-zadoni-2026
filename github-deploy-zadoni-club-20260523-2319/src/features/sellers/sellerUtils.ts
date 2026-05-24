import type { Seller, SellerFormValues } from "./types";
import { createId } from "../../lib/id";

export const sellerLevels = ["Bronze", "Prata", "Esmeralda", "Diamante"] as const;

export const sellerLevelRules: Array<{
  level: Seller["nivelAtual"];
  minimumPoints: number;
}> = [
  { level: "Bronze", minimumPoints: 0 },
  { level: "Prata", minimumPoints: 200 },
  { level: "Esmeralda", minimumPoints: 500 },
  { level: "Diamante", minimumPoints: 1000 },
];

export const emptySellerForm: SellerFormValues = {
  nome: "",
  whatsapp: "",
  cidade: "",
  tipo: "seller",
  status: "active",
  vendedorIndicadorId: null,
  kitInicialComprado: false,
  nivelAtual: "Bronze",
  pontosAcumulados: 0,
};

export function createSeller(values: SellerFormValues): Seller {
  const normalizedValues = normalizeSellerFormValues(values);

  return {
    ...normalizedValues,
    nivelAtual: getSellerLevelByPoints(normalizedValues.pontosAcumulados),
    id: createId(),
  };
}

export function updateSeller(
  sellers: Seller[],
  sellerId: string,
  values: SellerFormValues,
): Seller[] {
  return sellers.map((seller) =>
    seller.id === sellerId
      ? {
          ...seller,
          ...normalizeSellerFormValues(values),
          nivelAtual: getSellerLevelByPoints(Number(values.pontosAcumulados)),
        }
      : seller,
  );
}

export function toggleSellerStatus(sellers: Seller[], sellerId: string): Seller[] {
  return sellers.map((seller) =>
    seller.id === sellerId
      ? {
          ...seller,
          status: seller.status === "active" ? "inactive" : "active",
        }
      : seller,
  );
}

export function deleteSeller(sellers: Seller[], sellerId: string): Seller[] {
  return sellers
    .filter((seller) => seller.id !== sellerId)
    .map((seller) =>
      seller.vendedorIndicadorId === sellerId
        ? {
            ...seller,
            vendedorIndicadorId: null,
          }
        : seller,
    );
}

export function addSellerPoints(
  sellers: Seller[],
  sellerId: string,
  points: number,
): Seller[] {
  return adjustSellerPoints(sellers, sellerId, points);
}

export function adjustSellerPoints(
  sellers: Seller[],
  sellerId: string,
  pointsDelta: number,
): Seller[] {
  return sellers.map((seller) =>
    seller.id === sellerId ? addPointsToSeller(seller, pointsDelta) : seller,
  );
}

export function applyReferralSellerEffects(
  sellers: Seller[],
  indicatorId: string,
  indicatedId: string,
  points: number,
): Seller[] {
  return addSellerPoints(sellers, indicatorId, points).map((seller) =>
    seller.id === indicatedId
      ? {
          ...seller,
          kitInicialComprado: true,
        }
      : seller,
  );
}

export function getSellerName(sellers: Seller[], sellerId: string | null) {
  if (!sellerId) {
    return "Sem indicador";
  }

  return sellers.find((seller) => seller.id === sellerId)?.nome ?? "Nao encontrado";
}

export function getSellerLevelByPoints(points: number): Seller["nivelAtual"] {
  const normalizedPoints = Math.max(0, Number(points));
  const [levelRule] = [...sellerLevelRules]
    .sort((a, b) => b.minimumPoints - a.minimumPoints)
    .filter((rule) => normalizedPoints >= rule.minimumPoints);

  return levelRule.level;
}

function addPointsToSeller(seller: Seller, points: number): Seller {
  const pontosAcumulados = Math.max(0, seller.pontosAcumulados + points);

  return {
    ...seller,
    pontosAcumulados,
    nivelAtual: getSellerLevelByPoints(pontosAcumulados),
  };
}

function normalizeSellerFormValues(values: SellerFormValues): SellerFormValues {
  return {
    nome: values.nome.trim(),
    whatsapp: values.whatsapp.trim(),
    cidade: values.cidade.trim(),
    tipo: values.tipo,
    status: values.status,
    vendedorIndicadorId: values.vendedorIndicadorId || null,
    kitInicialComprado: values.kitInicialComprado,
    nivelAtual: getSellerLevelByPoints(Number(values.pontosAcumulados)),
    pontosAcumulados: Number(values.pontosAcumulados),
  };
}
