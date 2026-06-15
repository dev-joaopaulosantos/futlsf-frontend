'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';

/**
 * GroupForm — formulário simples para nomear um grupo (ex.: "Grupo A").
 * Usa react-hook-form (ver TeamForm.js).
 * @param {object} props
 * @param {object} [props.defaultValues]
 * @param {(values: object) => void} props.onSubmit
 * @param {boolean} props.loading
 */
export default function GroupForm({ defaultValues, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field id="name" label="Nome do Grupo" required hint='Ex.: "Grupo A", "Grupo B".' error={errors.name?.message}>
        <Input id="name" placeholder="Ex: Grupo A" {...register('name', { required: 'Nome é obrigatório' })} />
      </Field>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  );
}
