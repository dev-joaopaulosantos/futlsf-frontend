'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';
import InfoCallout from '@/components/ui/info-callout';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HINTS } from '@/lib/hints';
import { PHASE_TYPE_OPTIONS } from '@/lib/utils';

/**
 * PhaseForm — formulário de criação/edição de uma fase (nome, tipo, ordem).
 * Usa react-hook-form (ver TeamForm.js). O <Select> de tipo é controlado
 * manualmente com watch/setValue, pois não é um <input> nativo.
 * @param {object} props
 * @param {object} [props.defaultValues] - valores iniciais; padrão tipo LEAGUE, ordem 1.
 * @param {(values: object) => void} props.onSubmit
 * @param {boolean} props.loading
 */
export default function PhaseForm({ defaultValues, onSubmit, loading }) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: { type: 'LEAGUE', order: 1, ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <InfoCallout variant="info" title="O que é uma fase?">
        {HINTS.faseTipo}
      </InfoCallout>

      <Field id="name" label="Nome" required hint='Ex.: "Fase de Grupos", "Semifinal".' error={errors.name?.message}>
        <Input id="name" placeholder="Ex: Fase de Grupos" {...register('name', { required: 'Nome é obrigatório' })} />
      </Field>

      <Field label="Tipo" required hint="Define como os jogos e a classificação funcionam.">
        <Select items={PHASE_TYPE_OPTIONS} value={watch('type')} onValueChange={(v) => setValue('type', v)}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione o tipo" />
          </SelectTrigger>
          <SelectContent>
            {PHASE_TYPE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field id="order" label="Ordem" hint={HINTS.faseOrdem}>
        <Input id="order" type="number" min={1} {...register('order', { valueAsNumber: true })} />
      </Field>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  );
}
