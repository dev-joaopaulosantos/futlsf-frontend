'use client';

import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Field from '@/components/ui/field';
import api from '@/lib/api';
import { notifyError } from '@/lib/handleApi';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

/**
 * TeamForm — formulário de criação/edição de time (com upload de escudo).
 *
 * SOBRE O react-hook-form (usado em todos os forms do projeto):
 * `useForm` gerencia os campos para a gente. As ferramentas principais:
 * - `register('campo', regras)`: "liga" um <input> ao formulário e define
 *   validações (ex.: required). Espalhamos o retorno no input com `{...register(...)}`.
 * - `handleSubmit(onSubmit)`: valida tudo e, se ok, chama seu `onSubmit` com os
 *   valores; se houver erros, nem chama (e preenche `formState.errors`).
 * - `watch('campo')`: lê o valor atual de um campo para reagir a ele (aqui,
 *   mostrar o preview do escudo).
 * - `setValue('campo', valor)`: muda um valor programaticamente (usado após o
 *   upload, para gravar a URL da imagem num campo escondido).
 *
 * @param {object} props
 * @param {object} [props.defaultValues] - valores iniciais (no modo edição).
 * @param {(values: object) => void} props.onSubmit - recebe os dados do formulário.
 * @param {boolean} props.loading - true enquanto salva (desabilita o botão).
 */
export default function TeamForm({ defaultValues, onSubmit, loading }) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({ defaultValues });
  const logoUrl = watch('logoUrl');
  const fileInputRef = useRef(null); // referência ao <input file> escondido
  const [uploading, setUploading] = useState(false);

  /**
   * Trata a escolha de um arquivo de escudo e faz o UPLOAD DIRETO ao Storage:
   * 1. valida tipo e tamanho no cliente;
   * 2. pede ao backend uma URL assinada (POST /teams/upload-url);
   * 3. envia o arquivo direto para essa URL (PUT), sem passar pela nossa API;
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
      const { data } = await api.post('/teams/upload-url', {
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
      notifyError(err, 'Erro ao enviar o escudo. Tente novamente.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field id="name" label="Nome do Time" required error={errors.name?.message}>
        <Input id="name" placeholder="Ex: Flamengo" {...register('name', { required: 'Nome é obrigatório' })} />
      </Field>

      <Field id="logoUrl" label="Escudo do Time" hint="Opcional. JPG, PNG, WebP ou SVG — máx. 2 MB.">
        <div className="flex items-center gap-3">
          {/* Preview circular */}
          <div className="w-12 h-12 rounded-full border border-border bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
            {uploading ? (
              <svg className="w-5 h-5 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : logoUrl ? (
              <img src={logoUrl} alt="preview do escudo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-muted-foreground text-xs">?</span>
            )}
          </div>

          {/* Botões de ação */}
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
              {uploading ? 'Enviando...' : logoUrl ? 'Trocar escudo' : 'Selecionar escudo'}
            </Button>

            {logoUrl && !uploading && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setValue('logoUrl', '')}
                className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                Remover escudo
              </Button>
            )}
          </div>
        </div>

        <input type="hidden" {...register('logoUrl')} />
      </Field>

      <Button type="submit" size="lg" disabled={loading || uploading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  );
}
