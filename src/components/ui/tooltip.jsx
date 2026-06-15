'use client';

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { cn } from '@/lib/utils';

/*
 * Tooltip — dica flutuante que aparece ao passar o mouse ou focar um elemento.
 * Substitui o atributo nativo `title=` com visual consistente ao design system.
 *
 * Baseado nos primitivos da base-ui (mesmo padrão de tabs.jsx / dialog.jsx).
 * Exporta três peças:
 *
 *   <Tooltip>
 *     <TooltipTrigger render={<Button aria-label="..." />}>
 *       <Icon />
 *     </TooltipTrigger>
 *     <TooltipContent>Texto da dica</TooltipContent>
 *   </Tooltip>
 *
 * O `delay` fica em TooltipTrigger (padrão 300ms). Tooltip.Root não aceita
 * delay — base-ui ignora essa prop lá. Para sobrescrever por instância:
 * <TooltipTrigger delay={600} render={...}>.
 */

function Tooltip(props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({ delay = 400, className, ...props }) {
  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      delay={delay}
      className={cn(className)}
      {...props}
    />
  );
}

function TooltipContent({ className, side = 'top', sideOffset = 6, ...props }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner side={side} sideOffset={sideOffset}>
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            'z-50 rounded-md bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/5',
            'data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0',
            className,
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent };
