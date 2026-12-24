# AGENTS.md

Instruções e contexto do repositório para agentes de IA que trabalham neste projeto.

## Visão Geral

- **Projeto:** `clone-tabnews-ia` (`0.1.0`, privado)
- **Objetivo:** Projeto de estudo (em estágio inicial).
- **Idioma padrão da interface e documentação:** Português (`pt-BR`).

## Stack Atual

- **Framework:** Next.js `16.2.12` (App Router)
- **Biblioteca UI:** React `^19.0.0` e `react-dom` `^19.0.0`
- **Efeitos / UI adicional:** `react-confetti` `^6.4.0`
- **Linguagem:** JavaScript (arquivos `.js`, sem TypeScript configurado no momento)
- **Runtime:** Node.js `26.x` (fixado em `engines.node` no `package.json`, `.nvmrc` e usado pelo CI via `node-version-file`)
- **Banco de dados local:** PostgreSQL `19.0` via Docker (`compose.yaml`) com credenciais em `.env.development` e cliente `pg` (`infra/database.js`)
- **Estilização:** CSS global (`app/global.css`)
- **Gerenciador de pacotes:** `npm` (com `package-lock.json`)

## Estrutura do Projeto

```text
.
├── .github/
│   └── workflows/
│       ├── lint.yml  # Workflow do GitHub Actions (ESLint e Prettier em PRs)
│       └── test.yml  # Workflow do GitHub Actions (build e testes Vitest em PRs)
├── app/
│   ├── api/
│   │   └── v1/
│   │       └── status/
│   │           └── route.js  # Endpoint GET /api/v1/status (saúde e métricas do banco)
│   ├── confetti-effect.js    # Componente client-side para animação de confete
│   ├── global.css            # Estilos globais importados pelo layout raiz
│   ├── layout.js             # RootLayout (html lang="pt-BR", metadata)
│   └── page.js               # Página inicial (HomePage, dinâmica via API do TabNews)
├── infra/
│   └── database.js           # Pool de conexões e helper `query` para PostgreSQL (`pg`)
├── tests/
│   └── app.test.js   # Testes de integração com Vitest (sobe e desliga servidor Next.js)
├── .husky/
│   └── pre-commit    # Hook de pre-commit do Husky (executa npx lint-staged)
├── .nvmrc            # Versão do Node.js para o nvm (26)
├── .gitignore        # Ignora node_modules/ e .next/
├── .prettierignore   # Arquivos e diretórios ignorados pelo Prettier
├── .prettierrc       # Configuração do Prettier (aspas simples, ponto e vírgula, 2 espaços)
├── .env.development  # Variáveis de ambiente locais (credenciais do PostgreSQL)
├── compose.yaml      # Definição do serviço PostgreSQL 19.0 no Docker
├── eslint.config.mjs # Configuração do ESLint (@eslint/js recommended + core-web-vitals + vitest + bloqueio de mocks + prettier)
├── package.json      # Dependências e scripts npm
├── vitest.config.mjs # Configuração do Vitest (expect.requireAssertions ativado)
└── README.md         # Título do repositório
```

## Comandos Úteis

- `npm run dev` — Inicia o servidor de desenvolvimento (`next dev`).
- `npm run build` — Gera o build de produção (`next build`). Use para validar alterações antes de finalizar tarefas.
- `npm run start` — Inicia o servidor de produção (`next start`).
- `npm run services:up` — Sobe o PostgreSQL 19.0 local em background via Docker Compose.
- `npm run services:stop` — Para o container do PostgreSQL sem removê-lo.
- `npm run services:down` — Para e remove os containers definidos no `compose.yaml`.
- `npm run lint` — Executa o ESLint (`eslint .`) usando `@eslint/js` recommended, `eslint-config-next/core-web-vitals` e `vitest/no-restricted-vi-methods` (bloqueia `vi.mock`, `vi.fn`, `vi.spyOn` etc. nos testes).
- `npm run format` — Formata os arquivos do projeto com o Prettier (`prettier --write .`).
- `npm run format:check` — Verifica a formatação dos arquivos com o Prettier (`prettier --check .`).
- `npm test` — Executa o build de produção (`npm run build`) e roda os testes de integração com Vitest (`vitest run`).
- `npx lint-staged` — Executa ESLint e Prettier (`--check`) apenas nos arquivos staged (também acionado automaticamente no hook `pre-commit` via Husky).

## Convenções Observadas

- **Next.js App Router:** Rotas e layouts ficam em `app/`.
- **Código simples e direto:** Componentes funcionais em JavaScript com aspas simples (`'...'`), ponto e vírgula e indentação de 2 espaços.
- **Commits:** Histórico segue o padrão Conventional Commits em inglês (ex.: `feat: add minimal Next.js 16.2.12 app with centered name list`, `feat: add heading title to home page`).

## Diretrizes para Agentes

1. **Mantenha o escopo enxuto:** Como o projeto está no início, evite introduzir abstrações, bibliotecas ou configurações pesadas (como TypeScript, Tailwind, etc.) sem que seja explicitamente solicitado.
2. **Verifique o build:** Após editar código em `app/`, execute `npm run build` para garantir que não há erros de compilação ou roteamento.
3. **Testes E2E obrigatórios para rotas:** Toda rota (página ou endpoint de API) precisa de um teste E2E em `tests/` que acesse o servidor Next.js e o banco de dados reais (sem mocks).
4. **Atualize este arquivo:** Ao adicionar novas ferramentas, variáveis de ambiente, testes, rotas relevantes ou banco de dados, atualize o `AGENTS.md` para manter o contexto sincronizado.
5. **Siga o GitHub Flow:** Sempre parta da `main` atualizada (`git checkout main && git pull`) e crie uma branch nova para cada alteração. Abra um Pull Request para a `main` e faça o merge por ele. Após o merge, apague a branch local (`git branch -d <branch>`) e a remota (`git push origin --delete <branch>`), e volte para a `main` atualizada.
