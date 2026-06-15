<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Guia para agentes — Frontend

Next.js (App Router) + React 19 + Tailwind v4. Antes de mexer, leia [`docs/ARQUITETURA.md`](./docs/ARQUITETURA.md).

## Convenções
- **Fetch autenticado:** use a instância `@/lib/api` (axios com interceptors de token/refresh). **Fetch público/SSR:** use `@/lib/publicFetch`.
- **Erros de API:** use `notifyError(err, 'mensagem')` de `@/lib/handleApi` (não repita `toast.error(err.response?.data?.error ?? ...)`).
- **Listas:** pagine com `usePagination` + `Pagination`/`PageSizeSelector`.
- **Permissões no client:** `@/lib/permissions` (espelha o backend; manter em sincronia).
- **Enums/labels:** em `@/lib/utils` (`MATCH_LEG_OPTIONS`, `phaseTypeLabel`, etc.).
- Caminhos de API no padrão **REST** (`/tournaments`, `/tournaments/:id`...).

## Manutenção de documentação (IMPORTANTE)
Toda alteração deve manter a documentação em dia. Ao alterar:
- **Arquitetura, libs, padrões, fluxo de auth/tema** → atualizar `docs/ARQUITETURA.md`.
- **Telas, formulários ou fluxos de uso** → atualizar `docs/GUIA-DE-USO.md`.
- **Setup / scripts / variáveis** → atualizar `README.md`.
- Se mudar caminhos de chamadas à API, lembre de alinhar com a doc do backend (`backend/docs/API.md` + `openapi.yaml`).
