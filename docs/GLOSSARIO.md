# Glossário — termos técnicos (frontend)

> 📘 **Para que serve:** termos que aparecem na documentação do frontend, explicados em português simples. Termos de API/JWT/token estão no glossário do backend (`../../backend/docs/GLOSSARIO.md`); aqui focamos no que é específico do front.

## React / Next.js

**Componente**
Um pedaço reutilizável da interface (um botão, um card, um formulário). Você monta a tela combinando componentes, como peças de Lego.

**Props**
Os "parâmetros" que você passa para um componente, parecido com argumentos de uma função. Ex.: `<Badge variant="outline">`. Aqui `variant` é uma prop.

**Estado (state)**
A "memória" de um componente — dados que mudam com o tempo e, quando mudam, fazem a tela se redesenhar. Ex.: a lista de times carregada, se um diálogo está aberto.

**Hook**
Função especial do React (nome começa com `use`) que dá "superpoderes" a um componente: guardar estado (`useState`), rodar efeito ao carregar (`useEffect`), etc. Também criamos hooks próprios (ex.: `usePagination`).

**Store (Zustand)**
Um lugar **global** para guardar estado que várias telas precisam (aqui: o usuário logado e o token). **Zustand** é a biblioteca que usamos para isso. Pense numa "mochila" que qualquer tela pode abrir.

**App Router**
A forma do Next.js de definir páginas por **pastas e arquivos** dentro de `src/app/`. Cada `page.js` vira uma rota (uma URL). Ex.: `app/login/page.js` → `/login`.

## Como os dados chegam na tela

**Renderização: servidor (SSR), navegador (CSR) e ISR**
- **CSR** (no navegador): a página carrega e o JavaScript busca os dados depois. É o caso das telas do `/admin`.
- **SSR** (no servidor): o servidor já monta o HTML com os dados antes de enviar. Bom para conteúdo público.
- **ISR**: como o SSR, mas a página fica "guardada" (cache) e é atualizada de tempos em tempos. Ex.: a home revalida a cada 60s.

**axios**
Biblioteca para fazer requisições HTTP (chamar a API) a partir do navegador. Aqui temos uma instância pronta em `lib/api.js`.

**Interceptor**
Um "pedágio" que o axios passa em toda requisição/resposta. Usamos para (1) anexar o token automaticamente e (2) quando o token expira, renovar e repetir o pedido sozinho — o usuário nem percebe. Pense num **porteiro que renova seu crachá** sem você pedir.

**Token em memória**
Guardamos o access token só na memória do app (na store), não no `localStorage`. É mais seguro contra ataques, mas some ao recarregar a página — por isso, ao abrir o app, tentamos renovar a sessão automaticamente.

**publicFetch**
Nosso atalho para buscar dados **públicos** (sem login), usado nas páginas públicas. É um `fetch` simples, sem token.

## UI e formulários

**react-hook-form**
Biblioteca que cuida de formulários (valores dos campos, validação, envio) de forma simples. Todos os formulários do projeto usam ela.

**Toast**
Aquela notificaçãozinha que aparece e some no canto da tela (ex.: "Time criado!"). Usamos a biblioteca `sonner`.

**Paginação client-side**
Quando a lista inteira já está carregada e nós só mostramos um pedaço por vez (página 1, 2, 3...). Feito pelo hook `usePagination`. "Client-side" = acontece no navegador, sem novo pedido à API.

**Tema / tokens OKLCH**
O sistema tem vários temas de cores. As cores ficam guardadas em "tokens" (variáveis de cor) no `globals.css`, no formato **OKLCH** (uma forma moderna de descrever cor). Trocar o tema troca o conjunto de tokens.

---
> 💡 Termos de back (API, endpoint, JWT, token, status HTTP) estão no [glossário do backend](../../backend/docs/GLOSSARIO.md).
