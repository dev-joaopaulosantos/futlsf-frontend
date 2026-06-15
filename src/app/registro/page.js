'use client';
/*
 * Rota /registro — auto-cadastro de organizador. Client Component.
 * Cria a conta (POST /users/register, sempre role 'user') e, em seguida, já faz
 * login automático para o usuário entrar direto no painel.
 */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Trophy, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLogin } from '@/hooks/useAuth';
import { API_BASE } from '@/lib/publicFetch';
import { notifyError } from '@/lib/handleApi';
import GoogleAuthButton from '@/components/auth/GoogleAuthButton';
import axios from 'axios';
import { toast } from 'sonner';

export default function RegistroPage() {
  // Aqui, um único estado guarda o formulário inteiro como objeto (em vez de um
  // useState por campo). O handleChange genérico atualiza pelo `name` do input.
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const login = useLogin();
  const router = useRouter();

  /** Atualiza no estado apenas o campo que mudou, mantendo os demais (spread). */
  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Validações no cliente (feedback rápido). O backend valida de novo por segurança.
    if (form.password !== form.confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }
    if (form.password.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      // Usa axios puro (rota pública, não precisa de token nem dos interceptors).
      await axios.post(`${API_BASE}/users/register`, {
        name: form.name,
        email: form.email,
        password: form.password,
      });

      // Após registrar, faz login automático
      await login(form.email, form.password);
      toast.success('Conta criada com sucesso! Bem-vindo(a)!');
      router.push('/admin');
    } catch (err) {
      notifyError(err, 'Erro ao criar conta.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-background px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight transition-opacity hover:opacity-80">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/20">
              <Trophy className="h-5 w-5 text-primary" />
            </span>
            Fut Lagoense
          </Link>
          <p className="text-muted-foreground text-sm mt-2">Crie sua conta de organizador</p>
        </div>

        <div className="bg-card border border-border/60 rounded-xl p-8 shadow-lg">
          <div className="flex items-center gap-2 mb-6">
            <UserPlus className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-semibold">Criar Conta</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome completo</Label>
              <Input
                id="name"
                name="name"
                placeholder="João Silva"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="joao@email.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Mínimo 6 caracteres"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirmar senha</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repita a senha"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full mt-2">
              {loading ? 'Criando conta...' : 'Criar Conta'}
            </Button>
          </form>

          <GoogleAuthButton />
        </div>

        <p className="text-center text-sm text-muted-foreground mt-4 space-x-3">
          <Link href="/login" className="hover:text-foreground transition-colors">
            Já tem conta? Entrar
          </Link>
          <span>·</span>
          <Link href="/" className="hover:text-foreground transition-colors">← Início</Link>
        </p>
      </div>
    </div>
  );
}
