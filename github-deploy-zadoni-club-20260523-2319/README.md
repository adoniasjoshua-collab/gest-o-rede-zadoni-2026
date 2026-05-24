# Zadoni Club

Base inicial do SaaS Zadoni Club para vendas diretas.

## Stack

- React + Vite + TypeScript
- Tailwind CSS
- Supabase

## Scripts

```bash
npm run dev
npm run build
npm run preview
```

## Ambiente

Crie um arquivo `.env.local` a partir do `.env.example` quando for conectar o Supabase.

```bash
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key
```

Use apenas a anon key no frontend. Nunca coloque a service role key em arquivos Vite.

## Supabase

1. Execute o SQL de `supabase/schema.sql` no SQL Editor do Supabase.
   - Se as tabelas ja existirem, execute tambem os arquivos em `supabase/updates`.
2. Configure `.env.local` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Reinicie o servidor Vite com `npm.cmd run dev`.

Quando as variaveis estiverem configuradas, produtos, vendedores, vendas e indicacoes passam a ler e gravar no Supabase. Sem essas variaveis, o app continua usando `localStorage` para testes locais.

Para resetar a base de vendedores e deixar somente o Renato, execute:

```text
supabase/updates/2026-05-19-reset-vendedores-renato.sql
```
