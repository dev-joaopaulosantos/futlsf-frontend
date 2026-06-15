import { toast } from 'sonner';

/**
 * Extrai a mensagem de erro vinda da API (`response.data.error`) ou usa um
 * fallback, e dispara um toast de erro. Centraliza o padrão repetido nas
 * páginas: `toast.error(err.response?.data?.error ?? '...')`.
 *
 * @param {unknown} err - erro capturado (geralmente do axios).
 * @param {string} [fallback] - mensagem usada quando a API não envia `error`.
 */
export function notifyError(err, fallback = 'Ocorreu um erro. Tente novamente.') {
  toast.error(err?.response?.data?.error ?? fallback);
}
