'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { Trophy, Users, Calendar, UserCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';

/**
 * TournamentCard — cartão clicável que resume um campeonato (logo, nome,
 * descrição, nº de times e data). Usado nas listagens (home e painel).
 *
 * @param {object} props
 * @param {object} props.tournament - dados do campeonato a exibir.
 * @param {string} [props.href] - destino do link; se omitido, vai para a página
 *   pública /torneios/:id. (No painel, passa-se a rota de edição.)
 * @param {string} [props.organizerName] - nome do organizador, mostrado quando
 *   um admin vê campeonatos de outras pessoas.
 */
export default function TournamentCard({ tournament, href, organizerName }) {
  const teamCount = tournament.teams?.length ?? 0;
  const target = href ?? `/torneios/${tournament.id}`;

  return (
    <Link href={target} className="h-full">
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="group h-full rounded-xl border border-border/60 bg-card p-5 shadow-sm transition-colors hover:border-primary/50 hover:shadow-md hover:shadow-primary/10"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-primary/20 bg-primary/10">
            {tournament.logoUrl ? (
              <img src={tournament.logoUrl} alt={tournament.name} className="h-full w-full object-cover" />
            ) : (
              <Trophy className="h-7 w-7 text-primary" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-foreground transition-colors group-hover:text-primary">
              {tournament.name}
            </h3>
            {tournament.description && (
              <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{tournament.description}</p>
            )}

            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {teamCount} {teamCount === 1 ? 'time' : 'times'}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(tournament.createdAt)}
              </span>
            </div>
            {organizerName && (
              <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground/70">
                <UserCircle className="h-3 w-3 shrink-0" />
                <span className="truncate">{organizerName}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
