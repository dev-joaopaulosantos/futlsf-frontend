'use client';

import { motion } from 'motion/react';
import { Info, Lightbulb, ListChecks } from 'lucide-react';
import { cn } from '@/lib/utils';

const variants = {
  tip: {
    icon: Lightbulb,
    wrap: 'border-accent/30 bg-accent/10',
    icon_cls: 'text-accent',
  },
  info: {
    icon: Info,
    wrap: 'border-primary/30 bg-primary/10',
    icon_cls: 'text-primary',
  },
  steps: {
    icon: ListChecks,
    wrap: 'border-border/60 bg-muted/40',
    icon_cls: 'text-foreground',
  },
};

/**
 * Bloco de dica/explicação reutilizável usado para orientar o usuário
 * passo a passo (ex.: criação de campeonato).
 */
export default function InfoCallout({ variant = 'tip', title, children, className }) {
  const v = variants[variant] ?? variants.tip;
  const Icon = v.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={cn('flex gap-3 rounded-xl border p-4 text-sm', v.wrap, className)}
    >
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', v.icon_cls)} />
      <div className="space-y-1 leading-relaxed">
        {title && <p className="font-semibold text-foreground">{title}</p>}
        <div className="text-muted-foreground [&_strong]:text-foreground">{children}</div>
      </div>
    </motion.div>
  );
}
