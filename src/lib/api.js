import axios from 'axios';

/*
 * ============================================================================
 * api.js — cliente HTTP autenticado (axios) para falar com o backend.
 *
 * Use esta instância (`import api from '@/lib/api'`) em TODA chamada que precisa
 * de login. Para dados públicos em Server Components, use `publicFetch` em vez
 * desta. A "mágica" aqui são os INTERCEPTORS: funções que o axios roda
 * automaticamente antes de cada requisição e depois de cada resposta.
 * ============================================================================
 */
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // prefixo comum de todas as URLs
  withCredentials: true, // envia/recebe cookies httpOnly (o refresh token) automaticamente
});

/*
 * INTERCEPTOR DE REQUISIÇÃO: roda ANTES de cada chamada sair. Aqui pegamos o
 * access token do store e o colocamos no cabeçalho Authorization. Assim você não
 * precisa lembrar de anexar o token manualmente em cada `api.get/post`.
 */
api.interceptors.request.use((config) => {
  // `typeof window !== 'undefined'` = "estamos no navegador?". No Next, parte do
  // código roda no servidor (SSR), onde não há store/token; este guard evita erro.
  if (typeof window !== 'undefined') {
    // require dinâmico (em vez de import no topo) para não carregar o store no servidor.
    const { getState } = require('@/store/authStore').default;
    const token = getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config; // sempre devolver a config (alterada ou não) para a chamada seguir
});

/*
 * INTERCEPTOR DE RESPOSTA: roda DEPOIS de cada resposta.
 * - 1º argumento: caminho de sucesso (2xx) — só repassa a resposta.
 * - 2º argumento: caminho de erro. Aqui está o "refresh silencioso": quando o
 *   access token expira, o backend responde 401; nós tentamos renovar o token
 *   e REFAZEMOS a requisição original, tudo sem o usuário perceber.
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config; // a requisição que falhou (para refazê-la depois)

    // Se o próprio /auth/refresh deu 401, não adianta tentar renovar de novo
    // (evita loop infinito).
    const isRefreshEndpoint = original.url?.includes('/auth/refresh');

    // `original._retry` é uma marca nossa: garante que cada requisição só tenta
    // o refresh UMA vez. Sem ela, um refresh que ainda resultasse em 401 ficaria
    // tentando para sempre.
    if (error.response?.status === 401 && !original._retry && !isRefreshEndpoint) {
      original._retry = true;
      try {
        // Pede um novo access token. Usamos `axios` puro (não `api`) para esta
        // chamada NÃO passar por estes interceptors. O cookie httpOnly com o
        // refresh token vai junto graças a withCredentials.
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          null,
          { withCredentials: true },
        );

        // Guarda o novo token no store e refaz a requisição original com ele.
        const { getState } = require('@/store/authStore').default;
        const { user, setAuth } = getState();
        setAuth(user, data.data.accessToken);

        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original); // <- aqui a requisição que falhou é tentada de novo
      } catch {
        // Refresh falhou (sessão realmente expirou/revogada): limpa o estado e
        // manda o usuário para a tela de login.
        const { getState } = require('@/store/authStore').default;
        getState().clearAuth();
        window.location.href = '/login';
      }
    }

    // Para qualquer outro erro, repassa para quem chamou tratar (ex.: notifyError).
    return Promise.reject(error);
  },
);

export default api;
