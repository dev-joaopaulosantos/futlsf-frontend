/*
 * loading.js — tela de carregamento automática do Next.js.
 *
 * Convenção do App Router: se uma pasta tem um `loading.js`, o Next o exibe
 * AUTOMATICAMENTE enquanto a `page.js` daquela rota ainda está carregando (ele
 * envolve a página num <Suspense> por baixo dos panos). Aqui retornamos `null`
 * (nada visível) de propósito; outras rotas têm um loading com esqueleto/spinner.
 */
export default function Loading() {
  return null;
}
