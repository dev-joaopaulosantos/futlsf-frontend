'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

/** Seletor de quantos itens mostrar por página. Combina com o hook usePagination. */
export function PageSizeSelector({ pageSize, onPageSizeChange, className }) {
  return (
    <div className={cn('flex items-center gap-2 text-sm text-muted-foreground', className)}>
      <span>Exibir</span>
      <select
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        className="rounded-md border border-input bg-background px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
      >
        {PAGE_SIZE_OPTIONS.map((n) => (
          <option key={n} value={n}>{n} por página</option>
        ))}
      </select>
    </div>
  );
}

/**
 * Pagination — barra de navegação de páginas (‹ 1 … 4 5 6 … 20 ›).
 * Só aparece se houver mais de uma página. Mostra uma "janela" de até 5 números
 * em volta da página atual, com reticências para as pontas.
 * @param {object} props
 * @param {number} props.page - página atual.
 * @param {number} props.totalPages - total de páginas.
 * @param {(page: number) => void} props.onPageChange - chamado ao trocar de página.
 */
export default function Pagination({ page, totalPages, onPageChange, className }) {
  if (totalPages <= 1) return null;

  // Mostra uma "janela" de até 5 números de página ao redor da página atual
  const window = 2;
  const start = Math.max(1, page - window);
  const end = Math.min(totalPages, page + window);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <div className={cn('flex items-center justify-center gap-1 pt-2', className)}>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Página anterior"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {start > 1 && (
        <>
          <PageButton n={1} current={page} onClick={onPageChange} />
          {start > 2 && <span className="px-1 text-xs text-muted-foreground">…</span>}
        </>
      )}

      {pages.map((n) => (
        <PageButton key={n} n={n} current={page} onClick={onPageChange} />
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="px-1 text-xs text-muted-foreground">…</span>}
          <PageButton n={totalPages} current={page} onClick={onPageChange} />
        </>
      )}

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Próxima página"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      <span className="ml-2 text-xs text-muted-foreground">
        {page} / {totalPages}
      </span>
    </div>
  );
}

function PageButton({ n, current, onClick }) {
  return (
    <button
      onClick={() => onClick(n)}
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-md text-xs font-medium transition-colors',
        n === current
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
      aria-current={n === current ? 'page' : undefined}
    >
      {n}
    </button>
  );
}
