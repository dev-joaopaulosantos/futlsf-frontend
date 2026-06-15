'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Trash2, Trophy, Medal, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TOURNAMENT_STATUS_OPTIONS } from '@/lib/utils';

// Os <Select> não lidam bem com `null`, então usamos a string 'null' para
// representar "nenhum"; `toId` converte de volta para número (ou null) no envio.
const NONE = 'null';
const toId = (v) => (v === NONE || v === undefined || v === '' ? null : Number(v));

/** Sub-componente: seletor de time reutilizável que inclui a opção "Nenhum". */
function TeamSelect({ value, onChange, teams, placeholder = 'Selecione o time' }) {
  const items = [{ value: NONE, label: '— Nenhum —' }, ...(teams?.map((t) => ({ value: String(t.id), label: t.name })) ?? [])];
  return (
    <Select items={items} value={value ?? NONE} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>— Nenhum —</SelectItem>
        {teams?.map((t) => (
          <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/**
 * TournamentResultsForm — registra o desfecho do campeonato: status, pódio,
 * premiações individuais (artilheiro etc.) e lista de prêmios.
 *
 * Destaque: `useFieldArray` (do react-hook-form) gerencia uma LISTA dinâmica de
 * campos — aqui, as premiações que o usuário pode adicionar/remover (append/remove).
 * @param {object} props
 * @param {object} props.tournament - dados atuais (para preencher os valores).
 * @param {Array} props.teams - times do campeonato (para os seletores de pódio).
 * @param {(values: object) => void} props.onSubmit
 * @param {boolean} props.loading
 */
export default function TournamentResultsForm({ tournament, teams, onSubmit, loading }) {
  const { register, handleSubmit, setValue, watch, control } = useForm({
    defaultValues: {
      status: tournament.status ?? 'NOT_STARTED',
      championId: tournament.championId ? String(tournament.championId) : NONE,
      runnerUpId: tournament.runnerUpId ? String(tournament.runnerUpId) : NONE,
      thirdPlaceId: tournament.thirdPlaceId ? String(tournament.thirdPlaceId) : NONE,
      topScorerName: tournament.topScorerName ?? '',
      topScorerTeamId: tournament.topScorerTeamId ? String(tournament.topScorerTeamId) : NONE,
      bestPlayerName: tournament.bestPlayerName ?? '',
      bestPlayerTeamId: tournament.bestPlayerTeamId ? String(tournament.bestPlayerTeamId) : NONE,
      bestGoalkeeperName: tournament.bestGoalkeeperName ?? '',
      bestGoalkeeperTeamId: tournament.bestGoalkeeperTeamId ? String(tournament.bestGoalkeeperTeamId) : NONE,
      awards: tournament.awards?.length ? tournament.awards : [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'awards' });

  function submit(values) {
    const payload = {
      status: values.status,
      championId: toId(values.championId),
      runnerUpId: toId(values.runnerUpId),
      thirdPlaceId: toId(values.thirdPlaceId),
      topScorerName: values.topScorerName?.trim() || null,
      topScorerTeamId: toId(values.topScorerTeamId),
      bestPlayerName: values.bestPlayerName?.trim() || null,
      bestPlayerTeamId: toId(values.bestPlayerTeamId),
      bestGoalkeeperName: values.bestGoalkeeperName?.trim() || null,
      bestGoalkeeperTeamId: toId(values.bestGoalkeeperTeamId),
      awards: (values.awards ?? [])
        .map((a) => ({ title: a.title?.trim() ?? '', prize: a.prize?.trim() ?? '' }))
        .filter((a) => a.title || a.prize),
    };
    onSubmit(payload);
  }

  const individual = [
    { key: 'topScorer', label: 'Artilheiro', icon: Trophy },
    { key: 'bestPlayer', label: 'Melhor jogador', icon: Award },
    { key: 'bestGoalkeeper', label: 'Melhor goleiro', icon: Medal },
  ];

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-5">
      <Field label="Status do campeonato">
        <Select items={TOURNAMENT_STATUS_OPTIONS} value={watch('status')} onValueChange={(v) => setValue('status', v)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TOURNAMENT_STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {/* Pódio */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Pódio</h3>
        <Field label="Campeão">
          <TeamSelect value={watch('championId')} onChange={(v) => setValue('championId', v)} teams={teams} />
        </Field>
        <Field label="Vice-campeão">
          <TeamSelect value={watch('runnerUpId')} onChange={(v) => setValue('runnerUpId', v)} teams={teams} />
        </Field>
        <Field label="Terceiro lugar">
          <TeamSelect value={watch('thirdPlaceId')} onChange={(v) => setValue('thirdPlaceId', v)} teams={teams} />
        </Field>
      </div>

      {/* Premiações individuais */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Premiações individuais</h3>
        {individual.map(({ key, label }) => (
          <div key={key} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Field label={label}>
              <Input placeholder="Nome do jogador" {...register(`${key}Name`)} />
            </Field>
            <Field label="Time">
              <TeamSelect value={watch(`${key}TeamId`)} onChange={(v) => setValue(`${key}TeamId`, v)} teams={teams} />
            </Field>
          </div>
        ))}
      </div>

      {/* Premiações (prêmios) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Premiações</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => append({ title: '', prize: '' })}>
            <Plus className="h-4 w-4" /> Adicionar
          </Button>
        </div>
        {fields.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Nenhuma premiação. Use o botão acima para adicionar (ex.: 1º lugar → R$ 5.000 + troféu).
          </p>
        ) : (
          <div className="space-y-2">
            {fields.map((field, i) => (
              <div key={field.id} className="flex items-end gap-2">
                <Field label={i === 0 ? 'Colocação / título' : undefined} className="flex-1">
                  <Input placeholder="Ex: 1º lugar" {...register(`awards.${i}.title`)} />
                </Field>
                <Field label={i === 0 ? 'Prêmio' : undefined} className="flex-1">
                  <Input placeholder="Ex: R$ 5.000 + troféu" {...register(`awards.${i}.prize`)} />
                </Field>
                <Tooltip>
                  <TooltipTrigger render={<Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => remove(i)} aria-label="Remover premiação" />}>
                    <Trash2 className="h-4 w-4" />
                  </TooltipTrigger>
                  <TooltipContent>Remover premiação</TooltipContent>
                </Tooltip>
              </div>
            ))}
          </div>
        )}
      </div>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar resultados'}
      </Button>
    </form>
  );
}
