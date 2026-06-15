'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PERMISSION_OPTIONS } from '@/lib/permissions';

const ROLE_OPTIONS = [
  { value: 'user', label: 'Organizador' },
  { value: 'admin', label: 'Administrador' },
];

/**
 * Formulário de criação/edição de usuário.
 * - allowAdminFields: exibe seletor de papel e permissões (requer manage_admins).
 * - isEdit: senha torna-se opcional.
 */
export default function UserForm({ defaultValues, onSubmit, loading, isEdit = false, allowAdminFields = false }) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: { name: '', email: '', password: '', role: 'user', permissions: [], ...defaultValues },
  });

  const role = watch('role');
  const permissions = watch('permissions') ?? [];

  function togglePermission(value, checked) {
    const next = checked
      ? [...permissions, value]
      : permissions.filter((p) => p !== value);
    setValue('permissions', next, { shouldDirty: true });
  }

  // Monta o "payload" (dados enviados) conforme o contexto: só inclui senha se
  // foi digitada, e só inclui papel/permissões se o usuário logado pode definir
  // campos de admin. Permissões só fazem sentido para o papel 'admin'.
  function submit(values) {
    const payload = {
      name: values.name,
      email: values.email,
    };
    if (values.password) payload.password = values.password;
    if (allowAdminFields) {
      payload.role = values.role;
      payload.permissions = values.role === 'admin' ? values.permissions ?? [] : [];
    }
    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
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
        label={isEdit ? 'Nova senha' : 'Senha'}
        required={!isEdit}
        hint={isEdit ? 'Deixe em branco para manter a senha atual.' : undefined}
        error={errors.password?.message}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register('password', {
            required: isEdit ? false : 'Senha é obrigatória',
            minLength: { value: 6, message: 'A senha deve ter ao menos 6 caracteres' },
          })}
        />
      </Field>

      {allowAdminFields && (
        <>
          <Field label="Papel">
            <Select items={ROLE_OPTIONS} value={role} onValueChange={(v) => setValue('role', v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {role === 'admin' && (
            <Field label="Permissões" hint="Selecione o que este administrador poderá fazer.">
              <div className="space-y-2 rounded-lg border border-border/60 p-3">
                {PERMISSION_OPTIONS.map((perm) => (
                  <label key={perm.value} className="flex cursor-pointer items-start gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                      checked={permissions.includes(perm.value)}
                      onChange={(e) => togglePermission(perm.value, e.target.checked)}
                    />
                    <span>
                      <span className="font-medium">{perm.label}</span>
                      <span className="block text-xs text-muted-foreground">{perm.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </Field>
          )}
        </>
      )}

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  );
}
