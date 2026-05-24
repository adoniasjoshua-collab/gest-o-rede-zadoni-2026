alter table produtos
  add column if not exists sku text unique;

alter table produtos
  add column if not exists imagem_url text;
