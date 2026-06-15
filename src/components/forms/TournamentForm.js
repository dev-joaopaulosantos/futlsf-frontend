'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';
import { HINTS } from '@/lib/hints';

/**
 * TournamentForm — formulário dos dados básicos do campeonato (nome, descrição,
 * logo, organizador). Usa react-hook-form (ver explicação em TeamForm.js). Os
 * textos de ajuda vêm de `HINTS` para manter o tom didático consistente.
 * @param {object} props
 * @param {object} [props.defaultValues] - valores iniciais (edição).
 * @param {(values: object) => void} props.onSubmit - recebe os dados validados.
 * @param {boolean} props.loading - true enquanto salva.
 */
export default function TournamentForm({ defaultValues, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field id="name" label="Nome" required hint={HINTS.campoNome} error={errors.name?.message}>
        <Input
          id="name"
          placeholder="Ex: Copa Lagoense 2026"
          {...register('name', { required: 'Nome é obrigatório' })}
        />
      </Field>

      <Field id="description" label="Descrição" hint={HINTS.campoDescricao}>
        <Input id="description" placeholder="Descrição do campeonato" {...register('description')} />
      </Field>

      <Field id="logoUrl" label="URL do Logo" hint={HINTS.campoLogo}>
        <Input id="logoUrl" placeholder="https://..." {...register('logoUrl')} />
      </Field>

      <Field id="organizerName" label="Organizador" hint="Quem organiza o campeonato (liga, associação ou pessoa responsável).">
        <Input id="organizerName" placeholder="Ex: Liga Lagoense de Futebol" {...register('organizerName')} />
      </Field>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  );
}
