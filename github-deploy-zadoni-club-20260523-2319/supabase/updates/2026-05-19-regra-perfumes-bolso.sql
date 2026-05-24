alter table produtos
  add column if not exists custo_interno_admin numeric(12, 2) default 0 check (custo_interno_admin >= 0),
  add column if not exists valor_repasse_zadoni numeric(12, 2) default 0 check (valor_repasse_zadoni >= 0),
  add column if not exists preco_sugerido_venda numeric(12, 2) default 0 check (preco_sugerido_venda >= 0),
  add column if not exists pontos_por_venda integer default 0 check (pontos_por_venda >= 0);

alter table vendas
  add column if not exists valor_real_vendido numeric(12, 2) check (valor_real_vendido >= 0),
  add column if not exists custo_interno_admin numeric(12, 2) check (custo_interno_admin >= 0),
  add column if not exists valor_repasse_zadoni numeric(12, 2) check (valor_repasse_zadoni >= 0),
  add column if not exists preco_sugerido_venda numeric(12, 2) check (preco_sugerido_venda >= 0),
  add column if not exists saldo_vendedor numeric(12, 2),
  add column if not exists lucro_zadoni numeric(12, 2),
  add column if not exists diferenca_preco_sugerido numeric(12, 2);

update produtos
set
  custo_interno_admin = 10,
  valor_repasse_zadoni = 20,
  preco_sugerido_venda = 37,
  pontos_por_venda = greatest(pontos_por_venda, 5)
where lower(categoria) like '%perfume%'
  and lower(nome) like '%bolso%';
