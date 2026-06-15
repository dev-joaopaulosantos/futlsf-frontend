# Arquitetura — Frontend

> 📘 **Para quem é:** quem vai mexer no código do site/painel.
> **O que você vai entender:** como o projeto é organizado, como os dados chegam na tela, como funciona o login no navegador, os temas e como criar uma tela nova.
> **Pré-requisitos:** noções de JavaScript e um pouco de React ajudam. Termos estão no [GLOSSARIO.md](./GLOSSARIO.md) — consulte sem dó.

## A ideia em uma frase
Este é o **frontend**: a parte visual (site + painel administrativo) que o usuário vê no navegador. Ele conversa com o **backend** (a API) para buscar e salvar dados.

Ele tem **duas áreas**:
- **Pública** (`/`, `/torneios/...`, `/login`, `/registro`): qualquer um acessa, só leitura.
- **Painel/Admin** (`/admin/...`): precisa estar logado; é onde organizadores e admins gerenciam tudo.

## Conceitos-base (rápido)
Se você é novo em React/Next, guarde estas 4 ideias (detalhes no glossário):
- **Componente**: um pedaço reutilizável da tela (botão, card, formulário). Você monta telas combinando componentes, como Lego.
- **Estado (state)**: a "memória" da tela; quando muda, a tela se redesenha.
- **Hook**: função especial do React (começa com `use`) que dá poderes ao componente (guardar estado, rodar algo ao carregar...).
- **App Router**: no Next.js, **cada pasta com `page.js` dentro de `src/app/` vira uma URL**. Ex.: `app/login/page.js` → `/login`.

## Estrutura de pastas (`src/`)
| Pasta | O que tem |
|---|---|
| `app/` | As páginas (cada `page.js` é uma rota). `app/layout.js` é a "moldura" geral; `app/admin/layout.js` protege a área logada e mostra o menu lateral. |
| `components/ui/` | Peças visuais genéricas: botão, diálogo, select, abas, paginação, etc. |
| `components/forms/` | Os formulários (criar/editar time, partida, usuário...). |
| `components/layout/` | Cabeçalho, rodapé, menu lateral e os "provedores" de tema e de login. |
| `components/tournament/` | Peças do domínio: card de partida, card de campeonato, tabela de classificação e `TournamentBrowser` (lista pública com busca/filtro por status). |
| `lib/` | Funções utilitárias: `api.js` (chamadas com login), `publicFetch.js` (chamadas públicas), `permissions.js`, `utils.js`, etc. |
| `hooks/` | Hooks próprios: `useAuth` (login) e `usePagination` (paginação). |
| `store/` | `authStore.js`: a "mochila global" com o usuário logado e o token. |

## Como os dados chegam na tela
Existem **dois caminhos**, e a gente escolhe pelo tipo de página:

| | Com login | Público |
|---|---|---|
| Ferramenta | `@/lib/api` (axios) | `@/lib/publicFetch` |
| Envia token? | Sim, automático | Não |
| Usado em | telas do `/admin`, ações de salvar/editar | home e páginas `/torneios/*` |

**Analogia:** o `api` é como entrar num prédio com **crachá** — e ele tem um "porteiro esperto" (o **interceptor**) que, se o crachá vence no meio do caminho, **renova sozinho** e deixa você seguir. Já o `publicFetch` é a portaria de uma praça pública: entra qualquer um, sem crachá.

- **`api.js`**: antes de cada pedido, anexa o token. Se a API responder `401` (token vencido), ele chama `/auth/refresh`, pega um token novo e **refaz o pedido** sem o usuário perceber. Se a renovação falhar, faz logout e manda para `/login`.
- **`publicFetch(caminho, opts)`**: um `fetch` simples para dados públicos. Suporta cache do Next (a home recarrega os dados a cada 60s).

## Login no navegador (fluxo de autenticação)
Veja o diagrama e, abaixo, a explicação em palavras.

```mermaid
sequenceDiagram
    participant App
    participant Store as authStore (mochila)
    participant API as Backend
    App->>API: Ao abrir o app, tenta /auth/refresh (cookie)
    API-->>App: { accessToken, user } ou erro
    App->>Store: guarda usuário+token (ou limpa)
    Note over App,API: Durante o uso
    App->>API: pedido com o token
    API-->>App: 401 (token vencido)
    App->>API: /auth/refresh (renova)
    API-->>App: token novo
    App->>API: refaz o pedido original
```

**Em palavras:** o token de acesso vive **só na memória** do app (na "mochila" `authStore`), o que é mais seguro — mas isso significa que, ao **recarregar a página**, ele some. Por isso, quando o app abre, ele tenta renovar a sessão automaticamente (`useAuthInit` chamando `/auth/refresh`, que usa um cookie seguro). Durante o uso, se o token vence, o porteiro (interceptor) renova e continua. Se nada disso der certo, o usuário vai para a tela de login.

- **Mochila (`store/authStore.js`)**: guarda `user`, `accessToken` e `authLoading`; tem as ações `setAuth`, `setUser`, `clearAuth`.
- **Entrar/Sair**: `useLogin(email, senha)` e `useLogout()` em `hooks/useAuth.js`.
- **Entrar com Google**: `useGoogleLogin(credential)` em `hooks/useAuth.js` envia o ID token do Google para `/auth/google` e recebe a mesma sessão do login normal. O botão fica em `components/auth/GoogleAuthButton.js` (usado em `/login` e `/registro`), habilitado pelo `GoogleProvider` (`components/layout/GoogleProvider.js`) no layout raiz — que só envolve o app se `NEXT_PUBLIC_GOOGLE_CLIENT_ID` estiver definido.
- **Proteção do painel**: `app/admin/layout.js` espera o carregamento; se não há token, manda para `/login`.

## Permissões na tela
`lib/permissions.js` é uma **cópia espelhada** das permissões do backend (precisam ficar iguais). Serve para a tela **esconder** botões/menus que o usuário não pode usar.
- `hasPermission(user, permissão)` — o usuário tem aquela permissão?
- `canAccessUsers(user)` — pode ver a área de Usuários?

> ⚠️ Esconder na tela é só conforto visual — **a segurança de verdade está no backend**. Nunca confie só no frontend para proteger uma ação.

## Temas (cores)
O sistema tem **5 temas** (Gramado, Noite, Fogo, Nacional, Estádio). As cores ficam em "tokens" (variáveis de cor) no `app/globals.css`, e a troca é feita pela biblioteca `next-themes`. Para criar um tema novo: defina o conjunto de tokens no `globals.css` e registre o nome no `ThemeProvider` e nas opções do `theme-toggle.jsx`.

## Atalhos úteis (utilitários)
- **`usePagination(lista, 10)`** → controla paginação no navegador (mostra de 10 em 10). Devolve `page`, `paged` (o pedaço atual), `totalPages`, etc.
- **`notifyError(err, 'mensagem')`** → mostra um aviso (toast) de erro de forma padronizada. Use no `catch` das chamadas à API.
- **`PageShell` / `PageHeader`** → dão o layout padrão das páginas (margem, título, botões de ação).
- **`utils.js`** → `formatDate`, rótulos e listas de opções (status, tipos de fase, etc.).

## Upload de imagens (Supabase Storage)
O upload de escudo de times usa o **Supabase Storage** como serviço de armazenamento. O fluxo usa uma "URL assinada" para que o arquivo vá direto do navegador ao Supabase sem expor chaves secretas:

1. Usuário seleciona o arquivo no formulário (`TeamForm.js`).
2. Frontend valida tipo (JPG/PNG/WebP/SVG) e tamanho (máx 2 MB) — sem nem chamar a API.
3. Frontend chama `POST /teams/upload-url` (rota autenticada do nosso backend) → backend usa a chave secreta do Supabase para gerar uma URL assinada com prazo curto e devolve `{ signedUrl, publicUrl }`.
4. Frontend envia o arquivo **diretamente ao Supabase** via `PUT` na `signedUrl` — sem passar pelo nosso backend.
5. `publicUrl` é salva no campo `logoUrl` via `react-hook-form`.

Nenhuma chave do Supabase fica exposta no browser. Somente usuários autenticados no sistema conseguem gerar a URL assinada. Variáveis de ambiente no **backend**: `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` (ver `backend/.env.example`).

## Mapa de telas
**Público:** `/` (lista de campeonatos) · `/torneios/[id]` (detalhe) · `/torneios/[id]/grupos/[groupId]` (classificação) · `/login` · `/registro`.
**Painel:** `/admin` (início) · `/admin/campeonatos` (+ `novo`, `[id]`, `[id]/times`, `[id]/fases`, fases→grupos/partidas) · `/admin/times` · `/admin/usuarios` (+ `[id]/times`) · `/admin/perfil`.

## Passo a passo: criar uma tela CRUD (listar/criar/editar/excluir)
"CRUD" = Create, Read, Update, Delete (criar, ler, atualizar, apagar). Padrão usado nas telas do painel:
1. Crie `app/admin/.../page.js` começando com `'use client';` (indica que roda no navegador).
2. Crie os **estados**: a lista, um `loading`, e flags para abrir o diálogo de criar/editar.
3. Faça uma função `load()` que busca os dados com `api.get(...)` dentro de `useEffect` (roda ao abrir). Pagine com `usePagination`.
4. Monte o **formulário** (em `components/forms/`) dentro de um `Dialog`.
5. Ao salvar, chame `api.post/put/delete`; mostre `toast.success` no sucesso e `notifyError(err, ...)` no erro; depois chame `load()` de novo para atualizar a lista.
6. Para excluir, use o `ConfirmDialog` (pede confirmação).
7. Use `PageShell` + `PageHeader` para o layout e `EmptyState` quando a lista estiver vazia.

> 💡 Quer um exemplo real? Veja `app/admin/times/page.js` — é uma tela CRUD completa e enxuta.
