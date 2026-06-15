'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import api from '@/lib/api';
import useAuthStore from '@/store/authStore';

/*
 * useAuth.js — hooks de autenticação usados pelos componentes.
 *
 * Lembrete sobre HOOKS no React: são funções que começam com "use" e dão acesso
 * a recursos do React (estado, efeitos) ou a lógica reutilizável. Só podem ser
 * chamados dentro de componentes/outros hooks. Aqui, `useLogin`/`useLogout`
 * devolvem uma FUNÇÃO que o componente chama quando o usuário clica no botão.
 */

/**
 * useAuthInit — restaura a sessão quando o app carrega.
 *
 * É chamado uma única vez no boot (dentro do AuthProvider). Como o access token
 * vive só em memória e some ao recarregar a página, aqui tentamos renovar a
 * sessão usando o refresh token (que está no cookie httpOnly). Se der certo,
 * preenchemos o store; se falhar, marcamos como deslogado.
 *
 * `useEffect(() => {...}, [])`: o array vazio [] faz o efeito rodar só uma vez,
 * logo após a primeira renderização. Usamos `axios` direto (não `api`) para esta
 * chamada não disparar o interceptor de retry de 401.
 */
export function useAuthInit() {
  const { setAuth, clearAuth } = useAuthStore();

  useEffect(() => {
    // Usa axios direto para não passar pelo interceptor de retry
    axios
      .post(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, null, { withCredentials: true })
      .then(({ data }) => {
        setAuth(data.data.user, data.data.accessToken);
      })
      .catch(() => {
        clearAuth();
      });
//   eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * useLogin — devolve uma função `login(email, password)`.
 * Ela chama POST /auth/login, guarda usuário + access token no store e retorna o
 * usuário (útil para a tela redirecionar conforme o perfil). Erros (ex.: senha
 * errada) são lançados para o componente tratar com try/catch + notifyError.
 * @returns {(email: string, password: string) => Promise<object>}
 */
export function useLogin() {
  const { setAuth } = useAuthStore();

  return async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { user, accessToken } = data.data;
    setAuth(user, accessToken);
    return user;
  };
}

/**
 * useGoogleLogin — devolve uma função `googleLogin(accessToken)`.
 *
 * `accessToken` é o token do Google obtido pelo hook `useGoogleLogin` da lib
 * `@react-oauth/google` (disparado no popup de escolha de conta). A função o
 * envia para POST /auth/google; o backend valida chamando a API do Google,
 * encontra ou cria o usuário e devolve usuário + access token do sistema
 * (mesmo formato do login normal). Erros sobem para o componente tratar.
 * @returns {(accessToken: string) => Promise<object>}
 */
export function useGoogleLogin() {
  const { setAuth } = useAuthStore();

  return async (accessToken) => {
    const { data } = await api.post('/auth/google', { accessToken });
    const { user, accessToken: token } = data.data;
    setAuth(user, token);
    return user;
  };
}

/**
 * useLogout — devolve uma função para encerrar a sessão.
 * Avisa o backend (POST /auth/logout) para revogar o refresh token, limpa o
 * store e leva o usuário para a home. O `finally` garante a limpeza local mesmo
 * que a chamada ao servidor falhe (ex.: sem internet).
 * @returns {() => Promise<void>}
 */
export function useLogout() {
  const { clearAuth, accessToken } = useAuthStore();
  const router = useRouter();

  return async () => {
    try {
      if (accessToken) await api.post('/auth/logout');
    } catch {
      // ignora erros no logout
    } finally {
      clearAuth();
      router.push('/');
    }
  };
}
