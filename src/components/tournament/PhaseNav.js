'use client';

import { cn } from '@/lib/utils';
import { phaseTypeLabel } from '@/lib/utils';

/**
 * PhaseNav — botões para alternar entre as fases de um campeonato.
 *
 * É um componente "controlado": ele NÃO guarda qual fase está ativa; recebe a
 * fase ativa (`activeId`) e avisa o pai quando outra é clicada (`onSelect`). O
 * pai decide o que carregar. Se não há fases, não renderiza nada.
 *
 * @param {object} props
 * @param {Array} props.phases - lista de fases a exibir como botões.
 * @param {number} props.activeId - id da fase atualmente selecionada.
 * @param {(id: number) => void} props.onSelect - chamado ao clicar numa fase.
 */
export default function PhaseNav({ phases, activeId, onSelect }) {
  if (!phases || phases.length === 0) return null;

  return (
    <div className="flex gap-2 flex-wrap">
      {phases.map((phase) => (
        <button
          key={phase.id}
          onClick={() => onSelect(phase.id)}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
            activeId === phase.id
              ? 'bg-primary text-primary-foreground'
              : 'bg-card border border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/40',
          )}
        >
          {phase.name}
          <span className="ml-2 text-xs opacity-60">{phaseTypeLabel(phase.type)}</span>
        </button>
      ))}
    </div>
  );
}
