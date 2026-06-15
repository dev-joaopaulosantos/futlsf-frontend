'use client';

import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';
import { HINTS } from '@/lib/hints';
import api from '@/lib/api';
import { notifyError } from '@/lib/handleApi';
import { Trophy } from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

/**
 * TournamentForm — formulário dos dados básicos do campeonato (nome, descrição,
 * logo, organizador). Usa react-hook-form (ver explicação em TeamForm.js). A logo
 * usa o mesmo padrão de upload direto ao Supabase Storage da TeamForm: o backend
 * gera uma URL assinada (POST /tournaments/upload-url) e o frontend envia o
 * arquivo direto para o Storage, sem passar pela nossa API.
 * @param {object} props
 * @param {object} [props.defaultValues] - valores iniciais (edição).
 * @param {(values: object) => void} props.onSubmit - recebe os dados validados.
 * @param {boolean} props.loading - true enquanto salva.
 */
export default function TournamentForm({ defaultValues, onSubmit, loading }) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({ defaultValues });
  const logoUrl = watch('logoUrl');
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  /**
   * Trata a escolha de um arquivo de logo e faz o upload direto ao Supabase:
   * 1. valida tipo e tamanho no cliente;
   * 2. pede ao backend uma URL assinada (POST /tournaments/upload-url);
   * 3. envia o arquivo direto para essa URL (PUT);
   * 4. guarda a URL pública resultante no campo logoUrl (setValue).
   */
  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      notifyError(null, 'Formato não permitido. Use JPG, PNG, WebP ou SVG.');
      return;
    }
    if (file.size > MAX_SIZE) {
      notifyError(null, 'Arquivo muito grande. Máximo: 2 MB.');
      return;
    }

    setUploading(true);
    try {
      const { data } = await api.post('/tournaments/upload-url', {
        fileName: file.name,
        contentType: file.type,
        fileSize: file.size,
      });

      await fetch(data.signedUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });

      setValue('logoUrl', data.publicUrl);
    } catch (err) {
      notifyError(err, 'Erro ao enviar a logo. Tente novamente.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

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

      <Field id="logoUrl" label="Logo do Campeonato" hint="Opcional. JPG, PNG, WebP ou SVG — máx. 2 MB.">
        <div className="flex items-center gap-3">
          {/* Preview com o mesmo estilo do TournamentCard (rounded-xl) */}
          <div className="w-12 h-12 rounded-xl border border-primary/20 bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
            {uploading ? (
              <svg className="w-5 h-5 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : logoUrl ? (
              <img src={logoUrl} alt="preview da logo" className="w-full h-full object-cover" />
            ) : (
              <Trophy className="w-5 h-5 text-primary" />
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? 'Enviando...' : logoUrl ? 'Trocar logo' : 'Selecionar logo'}
            </Button>

            {logoUrl && !uploading && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setValue('logoUrl', '')}
                className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                Remover logo
              </Button>
            )}
          </div>
        </div>

        <input type="hidden" {...register('logoUrl')} />
      </Field>

      <Field id="organizerName" label="Organizador" hint="Quem organiza o campeonato (liga, associação ou pessoa responsável).">
        <Input id="organizerName" placeholder="Ex: Liga Lagoense de Futebol" {...register('organizerName')} />
      </Field>

      <Button type="submit" size="lg" disabled={loading || uploading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  );
}
