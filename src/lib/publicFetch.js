// Base da API e helper de fetch para páginas públicas/SSR que não passam pelo
// axios autenticado (`api.js`). Evita repetir `process.env.NEXT_PUBLIC_API_URL`
// em cada arquivo e dá um tratamento de erro mínimo (lança em status != 2xx).
export const API_BASE = process.env.NEXT_PUBLIC_API_URL;

/**
 * Faz um fetch público e devolve o JSON já parseado.
 * @param {string} path - caminho começando com "/" (ex.: "/tournaments").
 * @param {RequestInit & { next?: object }} [opts] - opções do fetch (inclui `next` do Next).
 * @returns {Promise<any>} corpo da resposta em JSON.
 * @throws {Error} quando a resposta não é 2xx.
 */
export async function publicFetch(path, opts) {
  const res = await fetch(`${API_BASE}${path}`, opts);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}
