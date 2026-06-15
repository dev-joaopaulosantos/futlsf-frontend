'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { Palette, Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const THEMES = [
  { value: 'light',          label: 'Gramado',  dot: '#3d8c5a' },
  { value: 'dark',           label: 'Noite',    dot: '#4a7cb5' },
  { value: 'theme-fogo',     label: 'Fogo',     dot: '#c0392b' },
  { value: 'theme-nacional', label: 'Nacional', dot: '#2e8b57' },
  { value: 'theme-estadio',  label: 'Estádio',  dot: '#c49a2b' },
];

function ThemeDot({ color }) {
  return (
    <span
      className="h-3 w-3 shrink-0 rounded-full border border-black/10"
      style={{ background: color }}
    />
  );
}

function ThemeOptionList({ theme, onSelect }) {
  return (
    <div className="space-y-px">
      {THEMES.map((t) => (
        <button
          key={t.value}
          onClick={() => onSelect(t.value)}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-muted',
            theme === t.value ? 'font-semibold text-foreground' : 'text-muted-foreground',
          )}
        >
          <ThemeDot color={t.dot} />
          <span className="flex-1 text-left">{t.label}</span>
          {theme === t.value && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
        </button>
      ))}
    </div>
  );
}

/**
 * variant="icon"   — ícone de paleta que abre dropdown para baixo (usado no Header)
 * variant="sidebar" — linha expansível inline sem absolute (usado na Sidebar)
 */
export default function ThemeToggle({ className, variant = 'icon' }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const ref = useRef(null);

  useEffect(() => setMounted(true), []);

  // Fecha ao clicar fora (só no mode icon com dropdown flutuante)
  useEffect(() => {
    if (variant !== 'icon' || !open) return;
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open, variant]);

  if (variant === 'sidebar') {
    const current = THEMES.find((t) => t.value === theme) ?? THEMES[1];
    return (
      <div className={cn('space-y-1', className)}>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
        >
          <Palette className="h-4 w-4 shrink-0" />
          <span className="flex-1 text-left">Tema</span>
          {mounted && <ThemeDot color={current.dot} />}
          <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 transition-transform', open && 'rotate-180')} />
        </button>
        {open && mounted && (
          <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-1">
            <ThemeOptionList theme={theme} onSelect={(v) => { setTheme(v); setOpen(false); }} />
          </div>
        )}
      </div>
    );
  }

  // variant="icon" — dropdown flutuante abrindo para baixo
  return (
    <div ref={ref} className={cn('relative', className)}>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Selecionar tema"
        onClick={() => setOpen((v) => !v)}
      >
        <Palette className="h-4 w-4" />
      </Button>

      {open && mounted && (
        <div className="absolute right-0 top-full z-50 mt-1 min-w-[160px] rounded-lg border border-border bg-popover p-1 shadow-lg">
          <ThemeOptionList theme={theme} onSelect={(v) => { setTheme(v); setOpen(false); }} />
        </div>
      )}
    </div>
  );
}
