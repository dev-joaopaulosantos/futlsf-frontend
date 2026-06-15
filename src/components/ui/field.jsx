import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/**
 * Campo de formulário padronizado: label + texto de ajuda (dica) + erro.
 * Mantém todos os formulários com o mesmo espaçamento e tratamento de erro.
 */
export default function Field({ id, label, required, hint, error, children, className }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <Label htmlFor={id}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
