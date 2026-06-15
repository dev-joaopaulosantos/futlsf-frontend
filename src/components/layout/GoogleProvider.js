'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';

/**
 * GoogleProvider — habilita o login com Google em toda a árvore de componentes.
 *
 * O `<GoogleOAuthProvider>` carrega o script do Google e disponibiliza o botão
 * `<GoogleLogin>` (usado nas telas de login/registro). Precisa do Client ID
 * público, lido de `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (variáveis `NEXT_PUBLIC_*`
 * ficam disponíveis no navegador).
 *
 * Se o Client ID não estiver configurado, devolvemos os `children` sem o
 * provider — assim o resto do app continua funcionando (só o botão do Google
 * não aparece), em vez de quebrar a aplicação inteira.
 *
 * @param {{ children: React.ReactNode }} props
 */
export default function GoogleProvider({ children }) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!clientId) return children;

  return <GoogleOAuthProvider clientId={clientId}>{children}</GoogleOAuthProvider>;
}
