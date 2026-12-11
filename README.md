# Fintech Expenses

Plataforma interna para colaboradores registrarem e acompanharem movimentações financeiras por categoria. É um MVP com API em **NestJS** e interface em **React**, ambos em TypeScript, num monorepo.

| | Link |
|---|---|
| Aplicação (frontend) | https://teck-financas.up.railway.app |
| API | https://teck-financas-api.up.railway.app |
| Documentação da API (Swagger) | https://teck-financas-api.up.railway.app/docs |
| Repositório | https://github.com/GiovanniNespoli/fintech-expenses-challenge |
| Design (Figma) | https://www.figma.com/design/j49AmSZ6eKK9n4ySWy64Ru |

### Acesso rápido (usuário seed)

| E-mail | Senha |
|---|---|
| `johndoe@teck.com` | `johndoe123` |

O usuário já vem com 6 categorias e 21 transações no mês corrente e no anterior, para o dashboard abrir com dados.

---

## Sumário

- [Stack](#stack)
- [Funcionalidades](#funcionalidades)
- [Como rodar localmente](#como-rodar-localmente)
- [Decisões técnicas](#decisões-técnicas)
- [Endpoints](#endpoints)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Deploy](#deploy)

---

## Stack

| Camada | Tecnologias |
|---|---|
| Backend | NestJS 12, TypeScript 6 (`strict`), Prisma 7, PostgreSQL 18, `@nestjs/jwt`, class-validator / class-transformer, bcrypt, Swagger |
| Frontend | React 19, Vite 8, TypeScript 6, React Router 8, TanStack Query 5, Axios, React Hook Form + Zod 4, Tailwind 4 + shadcn/ui |
| Testes | Vitest |
| Qualidade | oxlint, Prettier |
| Infra | Docker Compose (Postgres + API), pnpm |

## Funcionalidades

**Pedidas no desafio**
- Registro e login com JWT; todas as rotas protegidas, exceto as de autenticação.
- Cada usuário vê e altera apenas os próprios dados.
- CRUD de categorias, com listagem paginada.
- CRUD de transações, com listagem paginada e filtros por tipo, categoria e período.
- Dashboard calculado na API: saldo atual, total de entradas e de saídas no período e as 3 categorias com maior volume de saídas.
- Feedback visual de erro e sucesso no frontend.

**Extras**
- Busca por texto nas listagens de transações e categorias, e filtro por várias categorias ao mesmo tempo.
- Série mensal de entradas x saídas (últimos N meses) e gastos de todas as categorias no período, para os gráficos do dashboard.
- Edição e exclusão do próprio perfil (`/users/me`).
- Swagger completo em `/docs`.
- Docker Compose com banco, API e testes.

---

## Como rodar localmente

### Pré-requisitos

- **Node.js 22.22 ou superior** (exigência do React Router 8)
- **pnpm 11**
- **Docker** com Docker Compose, para o banco. Sem Docker, um **PostgreSQL** local também funciona.

### 1. Clonar o repositório

```bash
git clone https://github.com/GiovanniNespoli/fintech-expenses-challenge.git
cd fintech-expenses-challenge
```

### 2. Opção A: API e banco com Docker

Sobe o Postgres e a API. Na subida, a API aplica as migrations e cria o usuário seed.

```bash
docker compose up -d
```

A API fica em http://localhost:3000 e o Swagger em http://localhost:3000/docs. Depois, rode o frontend como no passo 5.

As portas podem ser trocadas com `POSTGRES_PORT` (padrão `5433`) e `API_PORT` (padrão `3000`).

### 2. Opção B: só o banco no Docker, API com pnpm

```bash
docker compose up -d postgres
```

### 3. Backend

```bash
cd fintech-expenses-backend
cp .env.example .env
pnpm install          # também gera o client do Prisma
pnpm exec prisma migrate deploy
pnpm db:seed
pnpm start:dev
```

### 4. Variáveis de ambiente

**Backend** (`fintech-expenses-backend/.env`). A API valida tudo ao subir e não inicia com valores inválidos.

| Variável | Obrigatória | Exemplo | Descrição |
|---|---|---|---|
| `DATABASE_URL` | Sim | `postgresql://fintech:fintech@localhost:5433/fintech_expenses?schema=public` | Conexão com o Postgres. O valor do exemplo aponta para o banco do Docker Compose. |
| `JWT_SECRET` | Sim | gere com `openssl rand -base64 32` | Mínimo de 32 caracteres. |
| `JWT_EXPIRES_IN` | Sim | `1d` | Validade do token. Precisa de unidade (`1d`, `12h`). |
| `PORT` | Não | `3000` | Porta HTTP da API. |
| `CORS_ORIGINS` | Não | `http://localhost:5173` | Origens do frontend, separadas por vírgula e sem barra no final. `*` não é aceito. |

**Frontend** (`fintech-expenses-frontend/.env`)

| Variável | Exemplo | Descrição |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | URL base da API. |

### 5. Frontend

Em outro terminal (o `pnpm start:dev` fica rodando), a partir da raiz do repositório:

```bash
cd fintech-expenses-frontend
cp .env.example .env
pnpm install
pnpm dev
```

O app abre em http://localhost:5173.

### Migrations e seed

| Ação | Comando (em `fintech-expenses-backend/`) |
|---|---|
| Aplicar migrations | `pnpm exec prisma migrate deploy` |
| Criar uma migration nova (desenvolvimento) | `pnpm exec prisma migrate dev --name <nome>` |
| Popular o usuário seed | `pnpm db:seed` |

O seed só cria o usuário se ele ainda não existe, então pode rodar quantas vezes for preciso sem apagar dados.

### Testes

A partir da raiz do repositório:

```bash
cd fintech-expenses-backend
pnpm test          # testes unitários
pnpm test:cov      # com cobertura
```

Ou, pelo Docker: `docker compose run --rm tests`.

---

## Decisões técnicas

### Geral

- **Monorepo** com `fintech-expenses-backend/` e `fintech-expenses-frontend/`: o desafio é um produto só, e um repositório facilita revisar e entregar.
- **Docker Compose** com Postgres, API e um serviço de testes. A API aplica migrations e seed ao subir.

### Backend

#### Arquitetura

- **Módulos de negócio em `src/modules/`** (`auth`, `users`, `categories`, `transactions`, `dashboard`) e infraestrutura na raiz da `src/` (`common`, `config`, `prisma`). Assim fica visível o que é regra de negócio e o que é transversal.
- **Sem camada de repository.** Os services usam o `PrismaService` direto. Testei o padrão com repository num primeiro módulo e ele só repetia a API do Prisma; sem ele, o service fica curto, o filtro por `userId` aparece em cada query e o mock nos testes continua simples.
- **Dashboard como módulo próprio** (`GET /dashboard`): é uma leitura agregada, com responsabilidade separada das transações, e não disputa o prefixo `/transactions/:id`.

#### Design da API

- **Respostas padronizadas.** Todo sucesso sai como `{ data }`, e listagens como `{ data, meta: { page, limit, total, totalPages } }`, por meio de um interceptor global.
- **Erros num formato único**, montados por um exception filter global:
  ```json
  {
    "statusCode": 404,
    "error": "Not Found",
    "code": "NOT_FOUND",
    "message": "Category not found",
    "details": null,
    "path": "/categories/…",
    "timestamp": "2026-12-11T12:00:00.000Z"
  }
  ```
  O `code` é estável e serve de contrato com o frontend, que decide o texto exibido ao usuário. O `details` traz os campos inválidos em erros de validação. Erros inesperados viram `500` sem vazar stack ou SQL.
- **Status HTTP**
  - `400` para DTO, query ou `:id` inválidos (UUID).
  - `401` sem token ou com credenciais inválidas.
  - `404` para recurso inexistente **e para recurso de outro usuário**, para não revelar que o id existe.
  - `409` para e-mail já cadastrado, nome de categoria repetido e exclusão de categoria que tem transações.
  - `201` na criação e `204` sem corpo na exclusão.
- **Validação** com `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`).

#### Autenticação

- **JWT stateless** com `@nestjs/jwt` e payload só com o id do usuário.
- **Guard global**: toda rota é protegida por padrão, e `@Public()` libera registro e login. Um decorator `@CurrentUser()` entrega o usuário ao controller sem passar o `request` adiante.
- **O guard recarrega o usuário a cada requisição**, então uma conta excluída perde o acesso na hora.
- **Login com `401` genérico** para e-mail inexistente e senha errada, com tempo de resposta equivalente nos dois casos, para não revelar quais e-mails têm conta.
- **Senha com bcrypt** (10 rounds).
- **Rotas de usuário em `/users/me`**, sem `:id`, para não existir rota que receba o id de outra pessoa.

#### Banco e performance

- **Prisma** pelo schema declarativo, migrations versionadas e tipos gerados.
- **Agregações no banco** (`groupBy` com `SUM` e `generate_series` na série mensal), nunca somando em memória.
- **Índices** em `(user_id, date)` e `(user_id, category_id)` para os filtros e o dashboard.
- **Paginação estável**, ordenada por data, criação e id, para não repetir nem pular itens do mesmo dia.

#### Documentação da API

- **Swagger em `/docs`**, sempre ligado, inclusive no deploy, com o envelope de resposta e os erros de cada rota documentados.

### Frontend

#### Gerenciamento de estado: TanStack Query + Context API

- Quase todo o estado do app vem da API: transações, categorias e indicadores. O **TanStack Query** cuida de cache, loading e erro, paginação e da invalidação depois de criar, editar ou excluir, sem estado global escrito à mão.
- O único estado realmente do cliente é a sessão (token e usuário), pequeno e lido em poucos lugares. Um **`AuthContext`** resolve isso.

#### Demais decisões

- **Filtros e página na URL** (`useSearchParams`): sobrevivem ao refresh e podem ser compartilhados.
- **React Router em modo Data** com rota protegida que redireciona para o login.
- **Axios com uma instância única**: interceptor anexa o token e, em `401`, encerra a sessão.
- **Formulários com React Hook Form + Zod**, com os tipos derivados dos schemas.
- **Um hook por recurso** (`useTransactions`, `useCategories`, `useDashboard`) concentra chamada, cache, invalidação e toast. As páginas só compõem componentes.
- **Tipos do contrato da API escritos à mão** em `interfaces/`, espelhando os DTOs do backend.
- **React Compiler** ativado: memoização automática, sem `useMemo`/`useCallback` espalhados.
- **shadcn/ui** com o estilo aplicado direto nos componentes de `ui/`, e composições (campo com rótulo e erro, painel de formulário, paginação) em `shared/`.

---

## Endpoints

Todas as rotas, exceto `/auth/*`, exigem `Authorization: Bearer <token>`. Os detalhes de cada uma estão no Swagger.

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/register` | Cria a conta e devolve `{ accessToken, user }` |
| `POST` | `/auth/login` | Autentica e devolve `{ accessToken, user }` |
| `GET` `PATCH` `DELETE` | `/users/me` | Perfil do usuário autenticado |
| `GET` | `/categories?page=&limit=&search=` | Lista paginada de categorias |
| `POST` | `/categories` | Cria categoria |
| `GET` `PATCH` `DELETE` | `/categories/:id` | Lê, edita ou exclui categoria |
| `GET` | `/transactions?page=&limit=&search=&type=&categoryIds=&startDate=&endDate=` | Lista paginada com filtros |
| `POST` | `/transactions` | Cria transação |
| `GET` `PATCH` `DELETE` | `/transactions/:id` | Lê, edita ou exclui transação |
| `GET` | `/dashboard?startDate=&endDate=` | Saldo, entradas e saídas do período e top 3 categorias de saída |
| `GET` | `/dashboard/expenses-by-category?startDate=&endDate=` | Saídas de todas as categorias no período |
| `GET` | `/dashboard/monthly?months=6` | Entradas e saídas dos últimos N meses |

---

## Estrutura de pastas

```
fintech-expenses-challenge/
├── docker-compose.yml
├── fintech-expenses-backend/     # API NestJS
│   ├── prisma/                   # schema, migrations e seed
│   └── src/
│       ├── common/               # filtro de exceções, interceptor, paginação
│       ├── config/               # validação do .env
│       ├── prisma/               # PrismaService
│       └── modules/              # auth, users, categories, transactions, dashboard
└── fintech-expenses-frontend/    # SPA React
    └── src/
        ├── pages/                # telas (só composição)
        ├── components/           # blocos das telas, shared e ui (shadcn/ui)
        ├── hooks/                # um hook por recurso da API
        ├── contexts/             # AuthContext
        ├── interfaces/           # contrato da API
        ├── schemas/              # validação dos formulários (Zod)
        ├── routes/               # rotas públicas e protegidas
        └── lib/                  # Axios e utilitários
```

---

## Deploy

- **API: Railway**, com Postgres gerenciado do próprio Railway. A imagem é construída pelo `Dockerfile` de `fintech-expenses-backend/`. Cada push na `main` que altera algo dentro de `fintech-expenses-backend/` gera um deploy automático; mudanças só no frontend não redeployam a API. Antes de a nova versão entrar no ar, o pre-deploy roda `prisma migrate deploy` e o seed. As migrations já aplicadas são ignoradas, e o seed não faz nada se o usuário de demonstração já existe, então os dois podem rodar a cada deploy sem duplicar dados.
- **Frontend: Railway**, como o serviço `web` no mesmo projeto. Cada push na `main` que altera algo em `fintech-expenses-frontend/` gera um deploy automático. O Railway detecta o Vite e serve o build estático com fallback de todas as rotas para `index.html`, para o refresh em rotas internas não dar 404. O `VITE_API_URL` referencia a URL pública da API e entra no build.
- Em produção, `JWT_SECRET` é um segredo próprio e `CORS_ORIGINS` libera a URL do frontend publicado (e `http://localhost:5173`, para desenvolvimento).
