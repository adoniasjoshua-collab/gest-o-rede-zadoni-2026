alter table vendedores
  add column if not exists tipo text not null default 'vendedor';

alter table vendas
  add column if not exists tipo_vendedor text not null default 'vendedor';

do $$
begin
  alter table vendedores
    add constraint vendedores_tipo_check check (tipo in ('vendedor', 'dono'));
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter table vendas
    add constraint vendas_tipo_vendedor_check check (tipo_vendedor in ('vendedor', 'dono'));
exception
  when duplicate_object then null;
end $$;
