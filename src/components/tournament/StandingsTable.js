'use client';

import { cn } from '@/lib/utils';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

/**
 * StandingsTable — tabela de classificação de um grupo.
 *
 * Apenas EXIBE os dados; o cálculo (pontos, saldo etc.) é feito no backend
 * (GroupController.getStandings) e chega já ordenado, então o índice da linha é
 * a posição do time. As colunas usam siglas (P, J, V...) com o nome completo no
 * atributo `title` (aparece ao passar o mouse).
 *
 * @param {{ standings: Array }} props - linhas já ordenadas (cada uma com
 *   `team` e os números P/J/V/E/D/GP/GC/SG).
 */
export default function StandingsTable({ standings }) {
  if (!standings || standings.length === 0) {
    return <p className="text-sm text-muted-foreground py-4 text-center">Nenhum dado disponível.</p>;
  }

  const cols = [
    { key: 'P', label: 'P', title: 'Pontos' },
    { key: 'J', label: 'J', title: 'Jogos' },
    { key: 'V', label: 'V', title: 'Vitórias' },
    { key: 'E', label: 'E', title: 'Empates' },
    { key: 'D', label: 'D', title: 'Derrotas' },
    { key: 'GP', label: 'GP', title: 'Gols Pró' },
    { key: 'GC', label: 'GC', title: 'Gols Contra' },
    { key: 'SG', label: 'SG', title: 'Saldo de Gols' },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-border/50">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-card/80 border-b border-border/50">
            <th className="px-3 py-3 text-left text-xs font-medium text-muted-foreground w-8">#</th>
            <th className="px-3 py-3 text-left text-xs font-medium text-muted-foreground">Time</th>
            {cols.map((col) => (
              <Tooltip key={col.key}>
                <TooltipTrigger render={<th className="px-3 py-3 text-center text-xs font-medium text-muted-foreground" />}>
                  {col.label}
                </TooltipTrigger>
                <TooltipContent>{col.title}</TooltipContent>
              </Tooltip>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* standings já vem ordenado do backend; o índice (i) é a posição.
              Destaque visual: 1º colocado (accent), 2º (muted), demais neutros. */}
          {standings.map((row, i) => (
            <tr
              key={row.team.id}
              className={cn(
                'border-b border-border/30 transition-colors',
                i === 0 && 'bg-accent/5',
                i % 2 === 0 ? 'bg-card/20' : 'bg-card/10',
              )}
            >
              <td className="px-3 py-3 text-center">
                <span
                  className={cn(
                    'text-xs font-bold w-6 h-6 inline-flex items-center justify-center rounded-full',
                    i === 0 && 'bg-accent text-accent-foreground',
                    i === 1 && 'bg-muted text-foreground',
                    i > 1 && 'text-muted-foreground',
                  )}
                >
                  {i + 1}
                </span>
              </td>
              <td className="px-3 py-3">
                <div className="flex items-center gap-2">
                  {row.team.logoUrl ? (
                    <img src={row.team.logoUrl} alt={row.team.name} className="w-6 h-6 rounded-full object-cover" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                      {row.team.name.charAt(0)}
                    </div>
                  )}
                  <span className={cn('font-medium', i === 0 && 'text-accent')}>{row.team.name}</span>
                </div>
              </td>
              <td className="px-3 py-3 text-center font-bold scoreboard text-primary">{row.P}</td>
              <td className="px-3 py-3 text-center scoreboard text-muted-foreground">{row.J}</td>
              <td className="px-3 py-3 text-center scoreboard">{row.V}</td>
              <td className="px-3 py-3 text-center scoreboard">{row.E}</td>
              <td className="px-3 py-3 text-center scoreboard">{row.D}</td>
              <td className="px-3 py-3 text-center scoreboard">{row.GP}</td>
              <td className="px-3 py-3 text-center scoreboard">{row.GC}</td>
              {/* Saldo de gols: verde se positivo, vermelho se negativo, com sinal "+" explícito. */}
              <td className={cn('px-3 py-3 text-center scoreboard font-semibold', row.SG > 0 ? 'text-primary' : row.SG < 0 ? 'text-destructive' : '')}>
                {row.SG > 0 ? `+${row.SG}` : row.SG}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
