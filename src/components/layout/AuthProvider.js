'use client';

import { useAuthInit } from '@/hooks/useAuth';

/**
 * AuthProvider — dispara a restauração da sessão quando o app carrega.
 *
 * É um componente "invisível": não desenha nada próprio, só chama `useAuthInit`
 * (que tenta renovar a sessão pelo refresh token) e devolve os `children` como
 * estão. Fica no layout raiz para rodar uma única vez, ao redor de todo o app.
 * @param {{ children: React.ReactNode }} props
 */
export default function AuthProvider({ children }) {
  useAuthInit();
  return children;
}
