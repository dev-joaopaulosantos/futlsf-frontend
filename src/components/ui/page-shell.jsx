import { cn } from '@/lib/utils';

/**
 * Container padrão de página. Mantém largura, espaçamento e respiro
 * consistentes em todas as telas (admin e público).
 *
 * size: 'sm' (formulários) | 'md' (padrão) | 'lg' (listas largas)
 */
const widths = {
  sm: 'max-w-xl',
  md: 'max-w-4xl',
  lg: 'max-w-6xl',
};

export default function PageShell({ size = 'md', className, children }) {
  return (
    <div className={cn('mx-auto w-full px-4 py-8 md:py-10 space-y-6', widths[size], className)}>
      {children}
    </div>
  );
}
