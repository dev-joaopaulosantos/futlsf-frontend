# Fut Lagoense — Frontend

> 📘 **O que é isto?** É a parte visual do Fut Lagoense — o que abre no navegador. Tem duas partes: o **site público** (qualquer um vê campeonatos, classificação e resultados) e o **painel** (área com login, onde organizadores e admins gerenciam tudo). Ele busca os dados no backend (a API).
>
> Novo no projeto? Comece pelo [glossário](./docs/GLOSSARIO.md) e pela [arquitetura](./docs/ARQUITETURA.md).

## Stack
- **Next.js (App Router)** + **React 19**
- **Tailwind CSS v4** (tokens OKLCH) + **@base-ui** (componentes acessíveis)
- **next-themes** (5 temas) · **Zustand** (estado de auth) · **react-hook-form** (formulários)
- **axios** (API autenticada) · **sonner** (toasts)

## Pré-requisitos
- Node.js 18+ (testado em 22)
- Backend Fut Lagoense rodando (ver `../backend`)

## Setup
```bash
# 1. Instalar dependências
npm install

# 2. Configurar o endereço da API (onde o backend está rodando)
echo 'NEXT_PUBLIC_API_URL=http://localhost:3001' > .env.local

# 3. Rodar em desenvolvimento
npm run dev        # http://localhost:3000

# Build de produção
npm run build && npm start
```

> 💡 `NEXT_PUBLIC_API_URL` é o **endereço do backend**. Sem ela (ou apontando errado), o site não consegue buscar dados. É usada tanto nas chamadas com login (`src/lib/api.js`) quanto nas públicas (`publicFetch`).

> 💡 **Login com Google (opcional):** defina `NEXT_PUBLIC_GOOGLE_CLIENT_ID` no `.env.local` com o mesmo Client ID configurado no backend (`GOOGLE_CLIENT_ID`). Sem ela, o botão "Entrar com Google" simplesmente não aparece e o login por e-mail/senha segue normal. Passo a passo de como obter o Client ID: ver `backend/README.md`.

> 💡 O upload de escudos de times usa o **Supabase Storage**, mas as credenciais ficam **apenas no backend** (`SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`). O frontend não precisa de nenhuma variável do Supabase — ver `backend/.env.example`.

## Documentação
- 📖 **Glossário (comece por aqui se for iniciante):** [`docs/GLOSSARIO.md`](./docs/GLOSSARIO.md) — termos do frontend em português simples.
- 📐 **Arquitetura interna:** [`docs/ARQUITETURA.md`](./docs/ARQUITETURA.md) — estrutura, como os dados chegam na tela, login, temas, permissões, como adicionar telas.
- 📖 **Guia de uso:** [`docs/GUIA-DE-USO.md`](./docs/GUIA-DE-USO.md) — passo a passo para organizadores e admins.
- 🤖 **Para agentes:** [`AGENTS.md`](./AGENTS.md) (convenções + regra de manutenção de docs).

> **Manutenção:** ao alterar telas/fluxos/arquitetura, atualize a documentação correspondente.
