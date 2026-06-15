'use client';

import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { cn } from '@/lib/utils';

/*
 * Collapsible — área que pode ser recolhida/expandida por um gatilho (ex.: o
 * card de "Resultados & Premiação", que ocupa muita tela no mobile). Exporta
 * Collapsible (raiz), CollapsibleTrigger (o cabeçalho clicável) e
 * CollapsiblePanel (o conteúdo que recolhe). Baseado no primitivo da base-ui.
 *
 * O Panel anima a altura via a CSS var `--collapsible-panel-height` que a
 * base-ui calcula (altura do conteúdo quando aberto, 0 quando fechado). O
 * Trigger recebe `data-panel-open` quando aberto — útil para girar um chevron:
 *   <ChevronDown className="... data-[panel-open]:rotate-180" />
 */
function Collapsible({ ...props }) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger({ className, ...props }) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn('cursor-pointer', className)}
      {...props}
    />
  );
}

function CollapsiblePanel({ className, ...props }) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-panel"
      className={cn(
        'h-[var(--collapsible-panel-height)] overflow-hidden transition-[height] duration-200 ease-out',
        className,
      )}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsiblePanel };
