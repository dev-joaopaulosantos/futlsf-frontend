/*
 * ============================================================================
 * layout.js (raiz) — o "molde" que envolve TODAS as páginas do app.
 *
 * NO NEXT.JS (App Router): cada pasta dentro de `app/` pode ter um `layout.js`
 * (estrutura ao redor das páginas) e `page.js` (o conteúdo da rota). Este é o
 * layout RAIZ: é o único que define as tags <html> e <body>, e tudo que ele
 * coloca em volta de `{children}` aparece em todas as telas.
 *
 * Este arquivo é um SERVER COMPONENT (não tem 'use client' no topo) — roda no
 * servidor. Os "providers" (contextos React) que precisam rodar no navegador
 * são componentes client separados, importados aqui.
 *
 * ORDEM DOS PROVIDERS (de fora para dentro): tema → progresso de navegação →
 * login com Google → autenticação → conteúdo. Provider mais externo "envolve"
 * os internos.
 * ============================================================================
 */
import { Manrope } from 'next/font/google';
import { ViewTransition } from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import AuthProvider from '@/components/layout/AuthProvider';
import GoogleProvider from '@/components/layout/GoogleProvider';
import ThemeProvider from '@/components/layout/ThemeProvider';
import NavProgress from '@/components/ui/nav-progress';

// Carrega a fonte Manrope do Google de forma otimizada pelo próprio Next.
const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

// `metadata`: o Next usa este objeto para preencher o <title> e a descrição da
// página (importante para abas do navegador e SEO).
export const metadata = {
  title: 'Fut Lagoense',
  description: 'Sistema de gerenciamento de campeonatos de futebol',
};

/**
 * RootLayout — recebe `children` (a página atual) e a envolve com a estrutura
 * comum (html/body + providers + Toaster de notificações).
 * @param {{ children: React.ReactNode }} props
 */
export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <NavProgress />
          <GoogleProvider>
            <AuthProvider>
              <ViewTransition>{children}</ViewTransition>
            </AuthProvider>
          </GoogleProvider>
          <Toaster richColors closeButton position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
