'use client';
/*
 * Rota /login — formulário de acesso. Client Component (usa estado e eventos).
 * Ao enviar, chama o hook `useLogin`; se der certo, redireciona para /admin.
 */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLogin } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import GoogleAuthButton from '@/components/auth/GoogleAuthButton';
import Link from 'next/link';

export default function LoginPage() {
  // Cada campo controlado por um estado: o valor do input vem do estado e o
  // onChange o atualiza (padrão "controlled component" do React).
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); // desabilita o botão durante o envio
  const login = useLogin();
  const router = useRouter();

  /**
   * Trata o envio do formulário. `e.preventDefault()` impede o recarregamento
   * padrão da página pelo navegador, deixando o React cuidar do envio.
   */
  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Login realizado com sucesso!');
      router.push('/admin');
    } catch (err) {
      notifyError(err, 'Credenciais inválidas.');
    } finally {
      setLoading(false); // roda dando certo ou errado: reabilita o botão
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
          <p className="text-muted-foreground text-sm mt-2">Acesso ao painel do organizador</p>
        </div>

        <div className="bg-card border border-border/60 rounded-xl p-8 shadow-lg">
          <h1 className="text-xl font-semibold mb-6">Entrar</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@futlsf.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full mt-2">
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          <GoogleAuthButton />
        </div>

        <p className="text-center text-sm text-muted-foreground mt-4 space-x-3">
          <Link href="/registro" className="hover:text-foreground transition-colors">
            Criar conta
          </Link>
          <span>·</span>
          <Link href="/" className="hover:text-foreground transition-colors">← Início</Link>
        </p>
      </div>
    </div>
  );
}
