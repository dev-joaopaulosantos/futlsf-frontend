'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

/**
 * ThemeProvider — habilita a troca de tema (claro/escuro e temas extras).
 *
 * Envolve o app com o provider da biblioteca `next-themes`. `attribute="class"`
 * faz o tema ser aplicado adicionando uma classe no <html> (o Tailwind usa essa
 * classe para mudar as cores). O tema padrão é 'dark'.
 * @param {{ children: React.ReactNode }} props
 */
export default function ThemeProvider({ children }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      themes={['light', 'dark', 'theme-fogo', 'theme-nacional', 'theme-estadio']}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
