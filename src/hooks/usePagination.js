'use client';

import { useState, useEffect } from 'react';

/**
 * Paginação client-side de uma lista já carregada em memória.
 *
 * @param {Array} items - lista completa a paginar.
 * @param {number} [defaultPageSize=10] - itens por página inicial.
 * @returns {{ page, setPage, totalPages, paged, pageSize, setPageSize }}
 *   `paged` é a fatia da página atual.
 */
export function usePagination(items, defaultPageSize = 10) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  // Mínimo de 1 para nunca exibir "página 1 de 0" quando a lista está vazia.
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const paged = items.slice((page - 1) * pageSize, page * pageSize);

  // Volta à primeira página quando a lista muda (ex.: filtro/recarga) ou quando
  // o tamanho da página muda — evita ficar numa página que não existe mais.
  useEffect(() => { setPage(1); }, [items]);
  useEffect(() => { setPage(1); }, [pageSize]);

  return { page, setPage, totalPages, paged, pageSize, setPageSize };
}
