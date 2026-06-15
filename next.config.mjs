/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    viewTransition: true,
    // Desliga o cache persistente em disco do Turbopack no `next dev`.
    // A partir do Next 16.1 ele vem ligado por padrão e pode servir CSS/JS
    // "stale" (desatualizado) entre sessões — sobretudo ao alternar entre
    // `next build` e `next dev` na mesma pasta `.next`. Desligar garante
    // recompilação limpa a cada sessão (custo desprezível neste projeto;
    // o HMR durante a sessão não é afetado).
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
