export type SellerStatus = "active" | "inactive";

export type SellerType = "seller" | "owner";

export type SellerLevel = "Bronze" | "Prata" | "Esmeralda" | "Diamante";

export type Seller = {
  id: string;
  nome: string;
  whatsapp: string;
  cidade: string;
  tipo: SellerType;
  status: SellerStatus;
  vendedorIndicadorId: string | null;
  kitInicialComprado: boolean;
  nivelAtual: SellerLevel;
  pontosAcumulados: number;
};

export type SellerFormValues = Omit<Seller, "id">;
