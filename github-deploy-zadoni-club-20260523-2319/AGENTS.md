# Regras de Desenvolvimento do Zadoni Club

## Diretrizes gerais

- Sempre usar TypeScript em arquivos de aplicação.
- Priorizar um MVP funcional antes de melhorias visuais.
- Escrever código limpo, legível e comentado somente quando necessário.
- Não remover funcionalidades existentes sem autorização explícita.
- Antes de criar uma nova função, verificar se já existe algo parecido no projeto.

## Arquitetura

- Criar componentes pequenos, reutilizáveis e com responsabilidade clara.
- Separar regras de negócio em funções utilitárias fora dos componentes.
- Manter páginas focadas em composição de layout, dados e fluxos principais.
- Evitar abstrações prematuras; criar helpers somente quando reduzirem duplicação real.

## Supabase

- Preparar novas funcionalidades pensando na integração com Supabase.
- Centralizar configuração e acesso ao Supabase em `src/lib/supabase.ts`.
- Usar variáveis de ambiente para chaves e URLs do Supabase.
- Não versionar arquivos `.env` com dados reais.

## Boas práticas

- Preferir nomes claros para componentes, funções, tipos e arquivos.
- Manter alterações pequenas e coerentes com o objetivo da tarefa.
- Preservar a estrutura existente do projeto sempre que possível.
- Validar alterações com build ou checagem equivalente quando aplicável.
