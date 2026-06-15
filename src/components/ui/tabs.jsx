'use client';

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { cn } from '@/lib/utils';

/*
 * Tabs — abas para alternar conteúdo na mesma tela (ex.: "Classificação" e
 * "Partidas" na página de um grupo). Exporta Tabs, TabsList, TabsTrigger
 * (os botões) e TabsContent (o conteúdo de cada aba). Baseado na base-ui.
 */
function Tabs({ className, ...props }) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn('space-y-4', className)}
      {...props}
    />
  );
}

function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        'flex gap-1 rounded-lg border border-border/60 bg-muted/40 p-1',
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        'flex-1 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors',
        'hover:text-foreground',
        'aria-selected:bg-background aria-selected:text-primary aria-selected:font-semibold aria-selected:shadow-sm',
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn('outline-none', className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
