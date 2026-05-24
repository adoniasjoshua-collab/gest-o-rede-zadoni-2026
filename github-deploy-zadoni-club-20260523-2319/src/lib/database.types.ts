export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Nivel = {
  id: string;
  nome: string;
  descricao: string | null;
  ordem: number;
  created_at: string;
};

export type Vendedor = {
  id: string;
  nivel_id: string | null;
  vendedor_indicador_id: string | null;
  nome: string;
  email: string | null;
  telefone: string | null;
  whatsapp: string;
  cidade: string;
  tipo: "vendedor" | "dono";
  status: "ativo" | "inativo";
  kit_inicial_comprado: boolean;
  nivel_atual: "Bronze" | "Prata" | "Esmeralda" | "Diamante";
  pontos_acumulados: number;
  ativo: boolean;
  created_at: string;
};

export type Produto = {
  id: string;
  nome: string;
  categoria: string;
  descricao: string | null;
  observacao_interna: string | null;
  sku: string | null;
  imagem_url: string | null;
  preco_custo: number;
  preco_sugerido: number;
  custo_interno_admin: number | null;
  valor_repasse_zadoni: number | null;
  preco_sugerido_venda: number | null;
  pontos_por_venda: number | null;
  estoque_atual: number;
  ativo: boolean;
  created_at: string;
};

export type Venda = {
  id: string;
  vendedor_id: string;
  produto_id: string;
  tipo_vendedor: "vendedor" | "dono";
  quantidade: number;
  preco_venda: number;
  custo_unitario: number;
  valor_total: number;
  lucro: number;
  pontos_gerados: number;
  valor_real_vendido: number | null;
  custo_interno_admin: number | null;
  valor_repasse_zadoni: number | null;
  preco_sugerido_venda: number | null;
  comprovante_pix_url: string | null;
  saldo_vendedor: number | null;
  lucro_zadoni: number | null;
  diferenca_preco_sugerido: number | null;
  status: "pendente" | "paga" | "cancelada" | "estornada";
  created_at: string;
};

export type Indicacao = {
  id: string;
  vendedor_indicador_id: string;
  vendedor_indicado_id: string;
  compra_inicial_valor: number;
  percentual_comissao: number;
  valor_comissao: number;
  pontos_gerados: number;
  status: "pendente" | "pago";
  data_indicacao: string;
  created_at: string;
};

export type Comissao = {
  id: string;
  vendedor_id: string;
  venda_id: string | null;
  indicacao_id: string | null;
  tipo: "venda" | "indicacao";
  valor_base: number;
  percentual: number;
  valor_comissao: number;
  status: "pendente" | "aprovada" | "paga" | "cancelada";
  created_at: string;
};

export type EstoqueMovimentacao = {
  id: string;
  produto_id: string;
  venda_id: string | null;
  tipo: "entrada" | "saida" | "ajuste";
  quantidade: number;
  observacao: string | null;
  created_at: string;
};

export type HealthCheck = {
  id: string;
  status: string;
  checked_at: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      niveis: {
        Row: Nivel;
        Insert: Omit<Nivel, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<Nivel, "id" | "created_at">>;
        Relationships: [];
      };
      vendedores: {
        Row: Vendedor;
        Insert: Omit<Vendedor, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<Vendedor, "id" | "created_at">>;
        Relationships: [];
      };
      produtos: {
        Row: Produto;
        Insert: Omit<Produto, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<Produto, "id" | "created_at">>;
        Relationships: [];
      };
      vendas: {
        Row: Venda;
        Insert: Omit<Venda, "id" | "valor_total" | "lucro" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<Venda, "id" | "valor_total" | "lucro" | "created_at">>;
        Relationships: [];
      };
      indicacoes: {
        Row: Indicacao;
        Insert: Omit<Indicacao, "id" | "valor_comissao" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<Indicacao, "id" | "valor_comissao" | "created_at">>;
        Relationships: [];
      };
      comissoes: {
        Row: Comissao;
        Insert: Omit<Comissao, "id" | "valor_comissao" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<Comissao, "id" | "valor_comissao" | "created_at">>;
        Relationships: [];
      };
      estoque_movimentacoes: {
        Row: EstoqueMovimentacao;
        Insert: Omit<EstoqueMovimentacao, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<EstoqueMovimentacao, "id" | "created_at">>;
        Relationships: [];
      };
      health_check: {
        Row: HealthCheck;
        Insert: {
          id?: string;
          status?: string;
          checked_at?: string;
          created_at?: string;
        };
        Update: Partial<Omit<HealthCheck, "id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
