'use client';
/*
 * Rota /admin/perfil — o usuário edita os próprios dados (nome, e-mail, senha).
 * Após salvar, atualiza o store com `setUser` para a interface refletir na hora.
 */
import { useState } from 'react';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import { Card, CardContent } from '@/components/ui/card';
import ProfileForm from '@/components/forms/ProfileForm';
import useAuthStore from '@/store/authStore';
import api from '@/lib/api';

export default function PerfilPage() {
  const { user, setUser } = useAuthStore();
  const [saving, setSaving] = useState(false);

  async function handleSubmit(values) {
    if (!user) return;
    setSaving(true);
    try {
      const payload = { name: values.name, email: values.email };
      if (values.password) payload.password = values.password;

      const { data } = await api.put(`/users/${user.id}`, payload);
      // Mantém os campos de auth (role/permissions) e atualiza nome/email
      setUser({ ...user, ...data.data });
      toast.success('Perfil atualizado com sucesso!');
    } catch (err) {
      notifyError(err, 'Erro ao atualizar o perfil.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageShell size="sm">
      <PageHeader title="Meu Perfil" subtitle="Atualize seus dados de acesso." />
      <Card>
        <CardContent className="pt-6">
          {user && (
            <ProfileForm
              defaultValues={{ name: user.name, email: user.email }}
              onSubmit={handleSubmit}
              loading={saving}
            />
          )}
        </CardContent>
      </Card>
    </PageShell>
  );
}
