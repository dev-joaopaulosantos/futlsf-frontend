import { Badge } from '@/components/ui/badge';
import { formatDate, statusLabel, legLabel } from '@/lib/utils';
import { cn } from '@/lib/utils';

/**
 * MatchCard — cartão de uma partida: status, data, os dois times e o placar.
 * Se a partida está encerrada (FINISHED), mostra o placar; senão, mostra "vs".
 * @param {{ match: object }} props - a partida (com home_team, away_team, placar...).
 */
export default function MatchCard({ match }) {
  const finished = match.status === 'FINISHED';

  return (
    <div className="overflow-hidden bg-card border border-border/50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <Badge
          variant={finished ? 'default' : 'outline'}
          className={cn(
            'text-xs',
            finished ? 'bg-primary/20 text-primary border-primary/30 hover:bg-primary/20' : 'text-accent border-accent/30',
          )}
        >
          {statusLabel(match.status)}
        </Badge>
        <div className="flex items-center gap-2">
          {match.leg && match.leg !== 'SINGLE' && (
            <Badge variant="outline" className="text-xs">{legLabel(match.leg)}</Badge>
          )}
          <span className="text-xs text-muted-foreground">{formatDate(match.matchDate)}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <TeamBlock team={match.home_team} score={match.homeScore} />

        <div className="flex flex-col items-center gap-1 shrink-0">
          {finished ? (
            <div className="flex items-center gap-2 scoreboard font-bold text-2xl">
              <span className="w-8 text-center">{match.homeScore ?? 0}</span>
              <span className="text-muted-foreground text-lg">×</span>
              <span className="w-8 text-center">{match.awayScore ?? 0}</span>
            </div>
          ) : (
            <div className="text-muted-foreground text-sm font-medium px-2">vs</div>
          )}
        </div>

        <TeamBlock team={match.away_team} score={match.awayScore} align="right" />
      </div>
    </div>
  );
}

/**
 * Sub-componente: escudo + nome de um time dentro do cartão. `align="right"`
 * inverte a ordem (escudo à direita) para o time visitante ficar espelhado.
 */
function TeamBlock({ team, align = 'left' }) {
  return (
    <div className={cn('min-w-0 flex-1 flex items-center gap-2', align === 'right' && 'flex-row-reverse')}>
      <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 overflow-hidden">
        {team?.logoUrl ? (
          <img src={team.logoUrl} alt={team.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-xs font-bold text-primary">{team?.name?.charAt(0) ?? '?'}</span>
        )}
      </div>
      <span className={cn('text-sm font-medium truncate', align === 'right' && 'text-right')}>{team?.name ?? '—'}</span>
    </div>
  );
}
