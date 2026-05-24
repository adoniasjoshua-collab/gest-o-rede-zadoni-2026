create extension if not exists "pgcrypto";

create table if not exists niveis (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  descricao text,
  ordem integer not null unique,
  created_at timestamptz not null default now()
);

create table if not exists vendedores (
  id uuid primary key default gen_random_uuid(),
  nivel_id uuid references niveis(id) on delete set null,
  vendedor_indicador_id uuid references vendedores(id) on delete set null,
  nome text not null,
  email text unique,
  telefone text,
  whatsapp text not null unique,
  cidade text not null,
  tipo text not null default 'vendedor',
  status text not null default 'ativo',
  kit_inicial_comprado boolean not null default false,
  nivel_atual text not null default 'Bronze',
  pontos_acumulados integer not null default 0 check (pontos_acumulados >= 0),
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  constraint vendedores_status_check check (status in ('ativo', 'inativo')),
  constraint vendedores_tipo_check check (tipo in ('vendedor', 'dono')),
  constraint vendedores_nivel_atual_check check (
    nivel_atual in ('Bronze', 'Prata', 'Esmeralda', 'Diamante')
  )
);

create table if not exists produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text not null,
  descricao text,
  observacao_interna text,
  sku text unique,
  imagem_url text,
  preco_custo numeric(12, 2) not null check (preco_custo >= 0),
  preco_sugerido numeric(12, 2) not null check (preco_sugerido >= 0),
  custo_interno_admin numeric(12, 2) default 0 check (custo_interno_admin >= 0),
  valor_repasse_zadoni numeric(12, 2) default 0 check (valor_repasse_zadoni >= 0),
  preco_sugerido_venda numeric(12, 2) default 0 check (preco_sugerido_venda >= 0),
  pontos_por_venda integer default 0 check (pontos_por_venda >= 0),
  estoque_atual integer not null default 0 check (estoque_atual >= 0),
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists vendas (
  id uuid primary key default gen_random_uuid(),
  vendedor_id uuid not null references vendedores(id) on delete restrict,
  produto_id uuid not null references produtos(id) on delete restrict,
  tipo_vendedor text not null default 'vendedor',
  quantidade integer not null default 1 check (quantidade > 0),
  preco_venda numeric(12, 2) not null check (preco_venda >= 0),
  custo_unitario numeric(12, 2) not null check (custo_unitario >= 0),
  valor_total numeric(12, 2) generated always as (preco_venda * quantidade) stored,
  lucro numeric(12, 2) generated always as ((preco_venda - custo_unitario) * quantidade) stored,
  pontos_gerados integer not null default 0 check (pontos_gerados >= 0),
  valor_real_vendido numeric(12, 2) check (valor_real_vendido >= 0),
  custo_interno_admin numeric(12, 2) check (custo_interno_admin >= 0),
  valor_repasse_zadoni numeric(12, 2) check (valor_repasse_zadoni >= 0),
  preco_sugerido_venda numeric(12, 2) check (preco_sugerido_venda >= 0),
  comprovante_pix_url text,
  saldo_vendedor numeric(12, 2),
  lucro_zadoni numeric(12, 2),
  diferenca_preco_sugerido numeric(12, 2),
  status text not null default 'pendente',
  created_at timestamptz not null default now(),
  constraint vendas_tipo_vendedor_check check (tipo_vendedor in ('vendedor', 'dono')),
  constraint vendas_status_check check (
    status in ('pendente', 'paga', 'cancelada', 'estornada')
  )
);

create table if not exists indicacoes (
  id uuid primary key default gen_random_uuid(),
  vendedor_indicador_id uuid not null references vendedores(id) on delete restrict,
  vendedor_indicado_id uuid not null references vendedores(id) on delete restrict,
  compra_inicial_valor numeric(12, 2) not null default 0 check (compra_inicial_valor >= 0),
  percentual_comissao numeric(5, 2) not null default 35.00,
  valor_comissao numeric(12, 2) generated always as (
    compra_inicial_valor * percentual_comissao / 100
  ) stored,
  pontos_gerados integer not null default 0 check (pontos_gerados >= 0),
  status text not null default 'pendente',
  data_indicacao date not null default current_date,
  created_at timestamptz not null default now(),
  constraint indicacoes_vendedores_diferentes_check check (
    vendedor_indicador_id <> vendedor_indicado_id
  ),
  constraint indicacoes_percentual_comissao_check check (percentual_comissao = 35.00),
  constraint indicacoes_status_check check (
    status in ('pendente', 'pago')
  )
);

create table if not exists comissoes (
  id uuid primary key default gen_random_uuid(),
  vendedor_id uuid not null references vendedores(id) on delete restrict,
  venda_id uuid references vendas(id) on delete set null,
  indicacao_id uuid references indicacoes(id) on delete set null,
  tipo text not null,
  valor_base numeric(12, 2) not null check (valor_base >= 0),
  percentual numeric(5, 2) not null check (percentual >= 0),
  valor_comissao numeric(12, 2) generated always as (
    valor_base * percentual / 100
  ) stored,
  status text not null default 'pendente',
  created_at timestamptz not null default now(),
  constraint comissoes_tipo_check check (
    tipo in ('venda', 'indicacao')
  ),
  constraint comissoes_origem_check check (
    venda_id is not null or indicacao_id is not null
  ),
  constraint comissoes_status_check check (
    status in ('pendente', 'aprovada', 'paga', 'cancelada')
  )
);

create table if not exists estoque_movimentacoes (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references produtos(id) on delete restrict,
  venda_id uuid references vendas(id) on delete set null,
  tipo text not null,
  quantidade integer not null check (quantidade > 0),
  observacao text,
  created_at timestamptz not null default now(),
  constraint estoque_movimentacoes_tipo_check check (
    tipo in ('entrada', 'saida', 'ajuste')
  )
);

create table if not exists health_check (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'ok',
  checked_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

insert into niveis (nome, descricao, ordem)
values
  ('Bronze', 'Nivel inicial para vendedores do Zadoni Club.', 1),
  ('Prata', 'Nivel intermediario para vendedores em evolucao.', 2),
  ('Esmeralda', 'Nivel avancado para vendedores com alta performance.', 3),
  ('Diamante', 'Nivel maximo para vendedores de destaque.', 4)
on conflict (nome) do update set
  descricao = excluded.descricao,
  ordem = excluded.ordem;
