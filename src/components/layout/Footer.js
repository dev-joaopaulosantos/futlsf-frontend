import { Trophy } from 'lucide-react';

/** Footer — rodapé fixo no fim das páginas públicas (só conteúdo estático). */
export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border/50 bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <Trophy className="h-4 w-4 text-primary" />
          <span>Fut Lagoense</span>
        </div>
        <span>Sistema de gerenciamento de campeonatos de futebol</span>
      </div>
    </footer>
  );
}
