'use client';

import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

/**
 * Bola de futebol desenhada em SVG (sem emoji). Círculo branco com gomos
 * escuros no estilo clássico.
 */
function SoccerBall({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="white" stroke="oklch(0.2 0.02 255)" strokeWidth="1.5" />
      {/* Pentágono central */}
      <polygon
        points="24,15 30,19.5 27.7,26.5 20.3,26.5 18,19.5"
        fill="oklch(0.2 0.02 255)"
      />
      {/* Gomos nas bordas */}
      <path d="M24 2 L24 9 M2.5 18 L9 21 M8 40 L13 34 M40 40 L35 34 M45.5 18 L39 21"
        stroke="oklch(0.2 0.02 255)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * Loader temático: a bola rola sobre a linha do gramado, da esquerda para a
 * direita, em loop. Usado nos fallbacks de rota (loading.js) e nas telas que
 * buscam dados.
 *
 * fullScreen: ocupa a altura da viewport (uso em loading.js).
 */
export default function PitchLoader({ label = 'Entrando em campo…', fullScreen = false, className }) {
  const reduce = useReducedMotion();

  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        'flex w-full flex-col items-center justify-center gap-5',
        fullScreen ? 'min-h-[60vh]' : 'py-16',
        className,
      )}
    >
      <div className="relative h-16 w-56 overflow-hidden">
        {/* Linha do gramado */}
        <div className="absolute inset-x-0 bottom-3 h-px bg-border" />
        <div className="absolute inset-x-0 bottom-0 h-3 opacity-40 hero-pattern" />

        {/* Bola rolando */}
        <motion.div
          className="absolute bottom-2"
          initial={{ x: 0 }}
          animate={reduce ? { x: 96 } : { x: [0, 208] }}
          transition={
            reduce
              ? { duration: 0 }
              : { duration: 1.1, repeat: Infinity, ease: 'easeInOut', repeatType: 'reverse' }
          }
        >
          <motion.div
            animate={reduce ? {} : { rotate: 360 }}
            transition={reduce ? {} : { duration: 1.1, repeat: Infinity, ease: 'linear' }}
          >
            <SoccerBall className="h-9 w-9 drop-shadow-sm" />
          </motion.div>
        </motion.div>
      </div>

      <p className="text-sm font-medium text-muted-foreground">{label}</p>
    </div>
  );
}
