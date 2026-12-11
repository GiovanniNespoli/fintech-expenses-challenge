# AGENTS.md

## Desafio técnico: práticas obrigatórias deste projeto

Este frontend é a interface de um desafio técnico (MVP de controle de movimentações financeiras por categoria, NestJS + React, prazo de 3 dias). A API fica em `../fintech-expenses-backend` (veja o `AGENTS.md` de lá). As regras abaixo vêm do enunciado e valem para todo código novo. Onde estiver marcado **(decisão)**, o enunciado não define a regra: siga o que está aqui e registre a escolha no README.

### Stack (versões conferidas em 2026-12-11)
- **Vite 8 + React 19 + TypeScript 6** em modo `strict` (o enunciado pede React 18+; TS na mesma versão do backend). Não use `any`; se for inevitável, comente o motivo.
- **Somente function components e hooks.** Nada de class components.
- **React Compiler** ativado no Vite (decisão): não escreva `useMemo`/`useCallback`/`memo` por padrão. Use só como válvula de escape (por exemplo, referência estável em dependência de `useEffect`). Siga as regras do React (não mutar props/estado no render), senão o compiler ignora o componente.
- **React Router 8 em modo Data** (`createBrowserRouter` + `RouterProvider`) (decisão). Sem framework mode, sem SSR e **sem `loader`/`action`**: os dados vêm do TanStack Query. Use rotas de layout para proteger as páginas (`ProtectedRoute`, `PublicRoute`) e `errorElement` nas rotas. `RouterProvider` vem de `react-router/dom`.
- **TanStack Query v5** para todo estado de servidor (cache, loading/erro, paginação, invalidação após mutations). **`AuthContext`** só para a sessão (token e usuário). Sem Zustand, Redux ou outro store (decisão; a justificativa vai no README, como o enunciado pede).
- **Axios** com uma instância única, `axios` de `@/lib/api/axios` (`baseURL` de `import.meta.env.VITE_API_URL`), e interceptors: anexa `Authorization: Bearer`, e em 401 limpa a sessão e manda para o login. O 401 só encerra a sessão se a requisição **tinha token**: senha errada no login volta com o mesmo `code` (`UNAUTHORIZED`). O oxlint proíbe importar `axios` da biblioteca fora de `src/lib/`.
- **React Hook Form + Zod 4** nos formulários; tipos do formulário derivados do schema (`z.infer`).
- **Tailwind CSS 4** (configuração no CSS com `@theme`, sem `tailwind.config.js`) + **shadcn/ui** com base Radix (só os componentes usados, via `pnpm dlx shadcn@latest add`). Toasts com o componente `sonner` do shadcn: `<Toaster />` de `@/components/ui/sonner` e `toast` de `sonner`. Sem modo escuro e sem `next-themes`.
- **Motion** (`motion/react`) apenas na tela de início (o botão que vira card, com `layoutId`). Ali, use `m.*` de `motion/react-m` (o `LazyMotion strict` recusa `motion.*`) e os tempos de `lib/motion.ts`. Não ponha escala de hover em elemento com `layout`: ela quebra a animação, então a escala fica num filho. Cards, frases laterais e bolinhas orbitam em CSS (`Orbiter` + utilitários `orbit-x`/`orbit-y`): o raio muda por variável, nunca por `layout`. As demais animações são em CSS, com os utilitários de `src/index.css`.
- **pnpm**, ESM, **oxlint** e Prettier (`singleQuote`, `trailingComma: "all"`), iguais ao backend.

### Contrato com a API
- Sucesso vem em envelope: `{ data }` e, nas listagens paginadas, `{ data, meta: { page, limit, total, totalPages } }`. Desembrulhe no hook; os componentes recebem o dado já tipado.
- Erro vem em `{ statusCode, error, code, message, details, path, timestamp }`. **O front mapeia `code` → mensagem em pt-BR** e usa `message` só como fallback. Em `VALIDATION_ERROR`, `details` é uma lista de textos em inglês que começam com o nome do campo (`"amount must be a positive number"`): use o nome do campo para marcar o input certo com `setError` do RHF.
- Endpoints: `POST /auth/register`, `POST /auth/login` (retornam `{ accessToken, user }`), `GET|PATCH|DELETE /users/me`, CRUD `/categories` (paginado, com `search`; o select usa `?limit=100`), CRUD `/transactions` (paginado, com `search`, `type`, `categoryIds`, `startDate` e `endDate`), `GET /dashboard`, `GET /dashboard/monthly?months=6` e `GET /dashboard/expenses-by-category`. `categoryIds` é um parâmetro repetido (`?categoryIds=a&categoryIds=b`): no Axios, use `paramsSerializer: { indexes: null }`. A transação traz `category: { id, name }` na resposta e recebe `categoryId` no envio. Swagger em `/docs` e OpenAPI em `/docs-json`.
- **Tipos da API escritos à mão em `src/interfaces/`** (decisão), espelhando os DTOs de resposta do backend. Não gere tipos a partir do OpenAPI.
- **Valor monetário** chega como texto com 2 casas (`"150.00"`) e vai como `number` positivo com até 2 casas. O sinal vem do `type` (`INCOME`/`EXPENSE`). Exiba com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- **Datas** são só `YYYY-MM-DD`, nos dois sentidos. Não use `new Date('YYYY-MM-DD')` para exibir (vira meia-noite UTC e mostra o dia anterior no Brasil): formate a partir da string ou com `timeZone: 'UTC'`.
- **Filtros:** omita parâmetros vazios (`?type=` dá 400) e envie só os que a API conhece (qualquer outro também dá 400). `limit` máximo 100. No dashboard, mande `startDate` e `endDate` juntos ou nenhum (sem período, a API usa o mês corrente).
- Recurso de outro usuário volta 404, e excluir categoria com transações volta 409: trate os dois com mensagem clara.
- **O frontend não calcula indicadores.** Saldo, totais, quantidade de transações, top 3 e a porcentagem de cada categoria vêm prontos do `GET /dashboard` (`incomeCount`, `expenseCount`, `topExpenseShare` e `share`). Cada categoria traz `transactionCount`, de todo o histórico.

### Telas
São duas telas principais (decisão), que cobrem tudo o que o enunciado exige:

- **Login** (`/`, `/login` e `/cadastro`): sem scroll, com um botão central para entrar e cards orbitando em volta (saldo, entradas, saídas, top categorias) com dados de exemplo e frases curtas. O botão se transforma, com animação, no card de login à esquerda, que alterna entre entrar (e-mail e senha) e criar conta (nome, e-mail e senha). No celular, o card abre de baixo para cima. As três URLs usam a mesma página `Login`, que continua montada na troca.
- **Dashboard** (`/dashboard`, a única tela depois do login):
  - Cabeçalho fixo com o filtro de período, o nome e o avatar, que abre um menu com Configurações e Sair.
  - Cards de resumo: saldo atual com o botão "Nova transação", total de entradas e total de saídas do período.
  - Top 3 categorias por saídas.
  - Tabela com as abas Transações e Categorias, cada uma com botão de criar, filtros (tipo e categoria, nas transações), busca e paginação. Nas duas abas, quem busca e pagina é a API.
- **Formulários** (transação, categoria e perfil: nome e e-mail) abrem num painel que desliza pela direita, sem rota própria. Clicar no item da tabela abre o painel preenchido, com a opção de excluir.
- **Período, filtros, aba e página ficam na URL** (`useSearchParams`) (decisão).
- Feedback visual de erro e de sucesso em toda ação (toast + estados de loading/vazio/erro).

**Segunda etapa** (já integrada): gráfico de entradas x saídas por mês (`GET /dashboard/monthly`), gastos por todas as categorias (`GET /dashboard/expenses-by-category`) e busca nas transações (`search`). Não calcule isso no front.

### Organização e qualidade de código
- Estrutura:
  ```
  src/
    pages/              # só renderizam: sem hook, estado ou regra
      public/           # Login
      private/          # Dashboard
      NotFound.tsx
    components/
      ui/               # shadcn
      shared/           # composições nossas, usadas em mais de um lugar
        form/           # campos e painel de formulário
        records/        # listagens: tabela, lista, paginação, vazio
        feedback/       # diálogos, erros e telas de status
      pages/            # responsabilidades e integrações de cada parte da tela
        public/login/   # landing/ (textos), orbit/ (o que gira), access/ (painel e formulários)
        private/        # dashboard/, transaction/, category/, profile/
    contexts/           # AuthContext (contexto e useAuthContext) e AuthProvider
    hooks/
      data/             # um arquivo por recurso: useAuth, useCategories, useTransactions, useDashboard e useSubmit
      ui/               # comportamento de tela: usePanel, useMediaQuery, usePageClamp...
    interfaces/         # contrato da API e domínio
    schemas/            # schemas Zod dos formulários
    routes/             # definição de rotas, ProtectedRoute e PublicRoute
    lib/                # format, motion e utils
      api/              # conexão com o backend: axios, session, queryClient e queryKeys
      errors/           # erro da API para a tela: errorMessages e formErrors
  ```
- Importe com o alias `@/` (`src/`). Sem `index.ts` só para reexportar. Componentes em `PascalCase`, o resto em `camelCase`; os arquivos de `ui/` mantêm o nome do shadcn.
- **`ui/` ou `shared/` (decisão):** `ui/` tem a peça única do shadcn, **editada direto** com o estilo do Figma. `shared/` tem o que junta peças ou acrescenta comportamento. Não crie wrapper só para trocar estilo.
  - `ui/`: `Button`, `Badge`, `Tabs`, `Table`, `DropdownMenu`, `Avatar`, `Skeleton`, `Toaster`.
  - `shared/`, em três pastas: `form/` (`Input`, `Select` e `DatePicker` com rótulo e erro, `SegmentedControl`, `FormPanel`...), `records/` (`RecordsView`, `DataTable`, `DataList`, `Pagination`...) e `feedback/` (`ConfirmDialog`, `QueryError`, `StatusPage`...). Peças sem grupo ficam na raiz (`Stat`, `CreateButton`, `TeckWordmark`). As telas usam estes, não a base de `ui/` (o oxlint barra `input`, `select` e `toggle-group`).
  - **Listagens (decisão):** toda aba usa `RecordsView`, que escolhe entre `DataTable` (a partir de 640px) e `DataList` e cuida de estado vazio, paginação e confirmação de exclusão. A aba só informa colunas, textos, filtros e o painel.
  - Botão em envio usa `isPending` do `Button` (loader e bloqueio); não monte o loader à mão.
  - Depois de um `shadcn add`, ajuste o componente ao tema e apague as classes `dark:`. Não rode com `--overwrite`: apagaria o nosso estilo.
- Componente com **mais de ~150 linhas deve ser dividido** (critério citado no enunciado).
- **Um arquivo de hooks por recurso (decisão)**, com Axios, React Query, invalidação e toast no mesmo arquivo. Como a lista só lê e o painel só grava, o arquivo tem mais de um hook (`useTransactions` e `useTransactionActions`, `useCategories`, `useCategoryOptions` e `useCategoryActions`, `useDashboard`, `useMonthly` e `useExpensesByCategory`), para ninguém buscar dado à toa. Não há camada com funções por endpoint (`lib/api/` é só a conexão), e componente não chama Axios direto. O hook devolve dados e funções prontas:
  ```ts
  const { createCategory, isCreating } = useCategoryActions();
  createCategory(body);
  createCategory(body, { onSuccess: closePanel }); // quando a tela precisa reagir
  ```
  - **Gravações usam `useSubmit`** (`hooks/data/useSubmit.ts`): ignora o envio se já houver um em andamento e mostra toast em rede e 5xx. Passando `clientErrors`, o 4xx também vira toast (é o caso do excluir, que não tem formulário).
  - **Depois de gravar**, a transação atualiza transações, dashboard e categorias (a contagem muda); criar categoria atualiza só as categorias; editar ou excluir categoria atualiza as três. Um 404 também atualiza as listas.
  - **Listas e dashboard** usam `keepPreviousData`: ao trocar período, filtro ou página, os dados antigos ficam esmaecidos até os novos chegarem. Use `getQueryState` (`lib/api/queryState.ts`) para devolver `isLoading`, `isError`, `isUpdating` e `retry`.
- **Filtros na URL:** `useDashboardFilters` (em `hooks/data/useDashboard.ts`) guarda período, aba, tipo, categorias, busca e página, e sempre devolve as duas datas do mês. Sem datas, `/dashboard` usa o mês corrente, mas `/transactions` traz tudo, e os números não bateriam. Valores que a API recusaria (id que não é UUID, página inválida, busca vazia ou acima de 100 caracteres) são descartados. A busca espera 300 ms sem digitação, e uma página além da última volta para a última (`usePageClamp`).
- **Formulários dos painéis (decisão):** React Hook Form + Zod, como no login. Cada painel é remontado a cada abertura (`<Painel key={panel.key} />`, com `key` do `usePanel`), então nunca traz restos da edição anterior. O `FormPanel` trava os campos e não fecha durante o envio, e mostra o erro geral acima dos botões. Máscara de campo é a prop `mask` do `Input` de `shared/form/`, uma função de texto para texto. O valor usa `maskAmount`, que preenche a partir dos centavos, e vai como número (`parseAmount`). **React Compiler:** o objeto do `useForm` não muda de referência, então um filho que lê `formState.errors` não atualiza; passe as mensagens como texto.
- **Perfil:** só nome e e-mail. A API não tem troca de senha.
- **Autenticação (decisão):** a lógica fica em `hooks/data/useAuth.ts`, chamado **só** pelo `AuthProvider` (`contexts/AuthProvider.tsx`). As telas usam `useAuthContext()` (`contexts/AuthContext.ts`). O token fica no `localStorage` (risco de XSS registrado no README) e só `lib/api/session.ts` mexe nele: toda troca de token limpa o cache do React Query e avisa o React, inclusive entre abas. O redirecionamento é da `ProtectedRoute` e da `PublicRoute`, nunca do interceptor.
- **Erros de formulário (decisão):** erro 4xx aparece no formulário, com `showFormErrors` de `lib/errors/formErrors.ts` (no campo citado em `details` ou num alerta acima do botão). Rede e 5xx viram toast, no hook. Desabilitar o botão não basta contra envio duplo, porque a validação é assíncrona: o hook ignora o envio se já houver um em andamento (`isMutating`).
- **Cada componente controla o painel que ele mesmo abre.** Criar e editar usam o mesmo componente (`<TransactionPanel transaction={...} />`).
- Use `interface`/`type` para modelar o domínio, não só para calar o compilador. Generics, `as const` e utility types (`Pick`, `Omit`, `Partial`) quando fizerem sentido. Prefira objeto `as const` a `enum` (mesmo padrão do backend).
- Query keys centralizadas em `lib/api/queryKeys.ts`; invalide as queries afetadas após cada mutation (por exemplo, criar transação invalida transações e dashboard).

### Design
- Design no Figma ("editorial Swiss"): https://www.figma.com/design/j49AmSZ6eKK9n4ySWy64Ru. Tokens com nomes do shadcn (`--primary`, `--secondary`, `--income`, `--expense`/`--destructive`...) estão em `src/index.css`. Use sempre os tokens (`text-income`, `border-border-strong`), nunca a cor direta.
- Raio de 2px em controles e 4px no que flutua; cards e tabelas sem raio. Sombra (`shadow-popover`, `shadow-modal`) só no que flutua. Utilitários próprios: `focus-ring` e `eyebrow` (já inclui a cor).
- **Animação suave em todo componente (decisão).** Hover de botão: leve aumento de escala, já no `Button`. Todo modal entra e sai com wipe: classe `wipe` (painel lateral e diálogo) ou `wipe wipe-fast` (menu, select e calendário). Curvas: `ease-smooth` no hover e `ease-wipe` no wipe. Com `prefers-reduced-motion`, o wipe vira fade e a escala some.
- Campo de data é o `DatePicker` de `shared/form/` (`Calendar` + `Popover` do shadcn), nunca `<input type="date">` (decisão). Recebe e devolve `YYYY-MM-DD` e mostra `dd/mm/aaaa`.
- Fontes: **Instrument Serif** (Google Fonts) nos títulos e **Satoshi** (CSS do Fontshare) no texto. Carregue por CSS; não commite arquivos de fonte.
- Logo e loader em SVG + CSS da marca Teck (componentes `TeckWordmark`/`TeckLoader`).
- **Loading do dashboard (decisão):** no lugar de skeletons, `LoadingScreen` cobre a tela com o `TeckLoader` (logo, bolinha orbitando e "teck SOLUÇÕES") e uma frase por volta da bolinha. O `ProtectedRoute` a mantém enquanto `useDashboardReady().isReady` for falso e só então monta o `Outlet`: o dashboard entra (`rise`, `grow-y`, `draw`) enquanto a tela some com fade. `isReady` exige o usuário carregado e uma volta inteira (`TECK_LAP_SECONDS`), para a entrada das letras não ser cortada. Ao ligar as queries reais do dashboard, some-as em `useDashboardReady` com `isPending` (só a primeira carga; refetch não reabre a tela) e conte o erro como pronto, para o dashboard mostrar o próprio estado de erro. `SessionStatus` ficou só com o erro da sessão.
  - `teckLogo.ts` foi gerado por script a partir do PNG oficial (coordenadas 521×168): não edite os paths à mão. A lua é uma elipse menos ela mesma deslocada, e a órbita passa atrás do planeta (`PLANET_PATH` recorta a bolinha na metade de trás).
  - A bolinha gira num círculo unitário (`.tk-spin`) dentro de um grupo achatado por `scale(rx, ry)`, que vira a elipse da logo; `.tk-unspin` e a escala inversa mantêm a bolinha redonda, e `.tk-depth` a aumenta na frente e diminui atrás. Há duas cópias: a de trás é recortada pelo planeta (`.tk-recede`) e a da frente (`.tk-front`) só aparece na metade da frente. Marcos de uma volta: 0% posição da logo, 17,7% ponta direita, 42,7% atrás do planeta, 67,7% ponta esquerda, 92,7% frente.
  - O ritmo de tudo vem de `TECK_LAP_SECONDS` (variável `--tk-duration`). Com `withWordmark`, "teck" sobe letra a letra, "SOLUÇÕES" se abre do centro e o selo aparece por último, uma vez; a partir da 2ª volta, "teck" ondula e "SOLUÇÕES" acende em laranja quando a bolinha sai pela ponta direita. Com `prefers-reduced-motion`, a bolinha fica parada pulsando e as frases só fazem fade. Abaixo de 48 px a órbita não aparece direito: em botões, use o loader do `Button`.
- Nada de design system elaborado nem gráficos complexos (o enunciado diz que não é necessário).

### Testes
- O enunciado não exige testes no frontend. **Não crie testes no front por enquanto** (decisão).

### Evitar over-engineering
- Sem Redux, Zustand, TanStack Router, Next.js, Storybook, i18n ou camadas genéricas "para o futuro". Hooks bem escritos e componentes pequenos são o que o enunciado espera.

### Fluxo de trabalho (o mesmo do backend)
- **Uma feature por branch** (`feat/...`, `chore/...`, `fix/...`), com PR para a `main` no GitHub e merge depois de revisado.
- **Conventional Commits**, descritivos e em progressão lógica (`feat: ...`, `fix: ...`, `chore: ...`, `docs: ...`).
- Cada escolha técnica relevante vira uma entrada numerada em `doc-decisoes.md` (documento pessoal, fora do git), no formato **Contexto / Decisão / Por quê / Alternativas descartadas**. As decisões que o avaliador precisa ver vão também para o README.
- Antes de abrir PR: `pnpm lint`, `pnpm build` (que roda o `tsc`) sem erros.

### Entrega
- Deploy na **Vercel**, com rewrite de todas as rotas para `index.html` (SPA) e `VITE_API_URL` apontando para a API pública. Toda variável nova entra no `.env.example`.
- O backend precisa liberar CORS para a origem do front (local e Vercel).
- README do repositório: decisões do front (estado com TanStack Query + Context e o porquê), como rodar o front, variáveis de ambiente e link do deploy.

## React, Vite e bibliotecas

As versões deste projeto podem ser mais novas do que o que você conhece. Antes de usar uma API de que não tem certeza, confira a documentação atual: React (https://react.dev), React Router v8 (https://reactrouter.com), TanStack Query v5 (https://tanstack.com/query/latest), Tailwind v4 (https://tailwindcss.com/docs), shadcn/ui (https://ui.shadcn.com), Zod 4 (https://zod.dev), Motion (https://motion.dev).
