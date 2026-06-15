import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Cabeçalho de página consistente: botão voltar opcional + título +
 * subtítulo + slot de ações à direita.
 */
export default function PageHeader({ title, subtitle, backHref, actions, className }) {
  return (
    <div className={cn('flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3', className)}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {backHref && (
          <Link
            href={backHref}
            aria-label="Voltar"
            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight md:text-2xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:self-start">
          {actions}
        </div>
      )}
    </div>
  );
}
