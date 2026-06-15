'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';

/**
 * ProfileForm — o usuário edita os próprios dados (nome, e-mail, senha).
 * A senha é opcional: em branco = manter a atual. O campo "confirmar" usa uma
 * validação customizada (`validate`) que compara com a senha digitada.
 * Usa react-hook-form (ver TeamForm.js).
 * @param {object} props
 * @param {object} [props.defaultValues]
 * @param {(values: object) => void} props.onSubmit
 * @param {boolean} props.loading
 */
export default function ProfileForm({ defaultValues, onSubmit, loading }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', ...defaultValues },
  });

  const password = watch('password'); // observado para validar a confirmação

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field id="name" label="Nome" required error={errors.name?.message}>
        <Input id="name" {...register('name', { required: 'Nome é obrigatório' })} />
      </Field>

      <Field id="email" label="E-mail" required error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          {...register('email', {
            required: 'E-mail é obrigatório',
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'E-mail inválido' },
          })}
        />
      </Field>

      <Field
        id="password"
        label="Nova senha"
        hint="Deixe em branco para manter a senha atual."
        error={errors.password?.message}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register('password', {
            minLength: { value: 6, message: 'A senha deve ter ao menos 6 caracteres' },
          })}
        />
      </Field>

      <Field id="confirmPassword" label="Confirmar nova senha" error={errors.confirmPassword?.message}>
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          {...register('confirmPassword', {
            validate: (v) => !password || v === password || 'As senhas não conferem',
          })}
        />
      </Field>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar alterações'}
      </Button>
    </form>
  );
}
