'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MATCH_STATUS_OPTIONS, MATCH_LEG_OPTIONS } from '@/lib/utils';

// Converte input numérico vazio em null (evita NaN ao criar/editar partida)
const toScore = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

/**
 * MatchForm — formulário de partida (times, data, placar, status, ida/volta).
 * Reaproveitado em contextos diferentes via flags:
 * - `scoreOnly`: esconde times/data e mostra só placar/status (editar resultado).
 * - `showLeg`: exibe o seletor de "perna" (ida/volta), usado no mata-mata.
 * Usa react-hook-form (ver TeamForm.js).
 * @param {object} props
 * @param {object} [props.defaultValues]
 * @param {Array} [props.teams] - times disponíveis para os seletores.
 * @param {(values: object) => void} props.onSubmit
 * @param {boolean} props.loading
 * @param {boolean} [props.scoreOnly=false]
 * @param {boolean} [props.showLeg=false]
 */
export default function MatchForm({ defaultValues, teams, onSubmit, loading, scoreOnly = false, showLeg = false }) {
  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: { status: 'SCHEDULED', leg: 'SINGLE', ...defaultValues },
  });

  const teamItems = teams?.map((t) => ({ value: t.id.toString(), label: t.name })) ?? [];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {!scoreOnly && (
        <>
          <Field label="Time da Casa" required>
            <Select items={teamItems} onValueChange={(v) => setValue('homeTeamId', parseInt(v))} defaultValue={defaultValues?.homeTeamId?.toString()}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o time" />
              </SelectTrigger>
              <SelectContent>
                {teams?.map((t) => (
                  <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Time Visitante" required>
            <Select items={teamItems} onValueChange={(v) => setValue('awayTeamId', parseInt(v))} defaultValue={defaultValues?.awayTeamId?.toString()}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o time" />
              </SelectTrigger>
              <SelectContent>
                {teams?.map((t) => (
                  <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {showLeg && (
            <Field label="Tipo do jogo" hint="No mata-mata, indique se é jogo único ou confronto de ida e volta.">
              <Select items={MATCH_LEG_OPTIONS} value={watch('leg')} onValueChange={(v) => setValue('leg', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATCH_LEG_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}

          <Field id="matchDate" label="Data da Partida" hint="Opcional. A data prevista para o jogo.">
            <Input id="matchDate" type="date" {...register('matchDate')} />
          </Field>
        </>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field id="homeScore" label="Gols Casa">
          <Input id="homeScore" type="number" min={0} {...register('homeScore', { setValueAs: toScore })} />
        </Field>
        <Field id="awayScore" label="Gols Visitante">
          <Input id="awayScore" type="number" min={0} {...register('awayScore', { setValueAs: toScore })} />
        </Field>
      </div>

      <Field label="Status" hint='Marque como "Encerrado" para o placar entrar na classificação.'>
        <Select items={MATCH_STATUS_OPTIONS} value={watch('status')} onValueChange={(v) => setValue('status', v)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MATCH_STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  );
}
