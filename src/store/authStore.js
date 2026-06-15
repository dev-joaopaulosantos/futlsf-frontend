'use client';

import { create } from 'zustand';

/*
 * authStore — estado GLOBAL de autenticação, com Zustand.
 *
 * O QUE É O ZUSTASND: uma biblioteca de estado global simples. `create` recebe
 * uma função que define o estado inicial e as ações que o alteram (via `set`).
 * Qualquer componente pode "assinar" esse estado com o hook `useAuthStore()` e
 * re-renderiza sozinho quando os valores mudam — sem precisar passar props por
 * vários níveis (evita o "prop drilling").
 *
 * POR QUE O TOKEN FICA SÓ EM MEMÓRIA (e não no localStorage): guardar o access
 * token só aqui (em memória) é mais seguro contra ataques XSS. Como ele some ao
 * recarregar a página, a sessão é restaurada no boot via refresh token no cookie
 * httpOnly (ver useAuthInit em hooks/useAuth.js).
 *
 * Estado:
 * - user: dados do usuário logado (ou null se deslogado).
 * - accessToken: token de acesso atual (enviado pelo api.js nas requisições).
 * - authLoading: true enquanto ainda estamos verificando o refresh no boot;
 *   evita "piscar" a tela de login antes de saber se já existe sessão.
 */
const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  authLoading: true, // aguarda verificação do refresh token

  // Define usuário + token após login/refresh bem-sucedido (e encerra o loading).
  setAuth: (user, accessToken) => set({ user, accessToken, authLoading: false }),

  // Atualiza apenas os dados do usuário (ex.: após editar o próprio perfil)
  setUser: (user) => set({ user }),

  // Limpa tudo no logout ou quando a sessão expira de vez.
  clearAuth: () => {
    set({ user: null, accessToken: null, authLoading: false });
  },
}));

export default useAuthStore;
