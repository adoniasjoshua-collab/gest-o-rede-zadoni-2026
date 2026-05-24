delete from comissoes;
delete from indicacoes;
delete from vendas;
delete from vendedores;

insert into vendedores (
  id,
  nome,
  email,
  telefone,
  whatsapp,
  cidade,
  status,
  kit_inicial_comprado,
  nivel_atual,
  pontos_acumulados,
  ativo
)
values (
  '7e7b08ce-9f46-4a18-b4c7-2e8e9e6e7b71',
  'Renato',
  null,
  '00000000000',
  '00000000000',
  'Nao informado',
  'ativo',
  false,
  'Bronze',
  0,
  true
);
