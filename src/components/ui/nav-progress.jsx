'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

// Garante que o history só é "patchado" uma vez na aplicação.
let historyPatched = false;

/**
 * Barra fina de progresso no topo que dá feedback instantâneo de navegação.
 *
 * Início (dois gatilhos):
 *  - Clique em link interno (`<a>`): dispara IMEDIATAMENTE no clique, antes da
 *    rota carregar — feedback instantâneo mesmo em navegações lentas. Roda num
 *    event handler comum, então não cai no warning de insertion effect.
 *  - `history.pushState` (cobre router.push): só dispara quando o pathname de
 *    destino é DIFERENTE do atual (evita falsos disparos internos do Next), e o
 *    estado é adiado com `queueMicrotask` para não atualizar durante o insertion
 *    effect do router.
 *
 * Conclusão: quando o pathname renderizado muda. Watchdog evita barra presa.
 */
export default function NavProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const reduce = useReducedMotion();
  const prevPath = useRef(pathname);
  const finishTimer = useRef(null);

  useEffect(() => {
    function startNav() {
      setActive(true);
      setProgress((p) => (p > 0 && p < 90 ? p : 10));
    }

    // Gatilho 1: clique em link interno (instantâneo)
    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = e.target.closest && e.target.closest('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // mesma rota
      startNav();
    }
    document.addEventListener('click', onClick, true);

    // Gatilho 2: router.push (via patch do pushState)
    window.addEventListener('navprogress:start', startNav);
    if (!historyPatched && typeof window !== 'undefined') {
      historyPatched = true;
      const origPush = window.history.pushState;
      window.history.pushState = function pushState(state, title, url) {
        try {
          if (url != null) {
            const next = new URL(url, window.location.href);
            if (next.pathname !== window.location.pathname) {
              queueMicrotask(() => window.dispatchEvent(new Event('navprogress:start')));
            }
          }
        } catch {
          /* URL inválida — ignora */
        }
        return origPush.apply(this, arguments);
      };
    }

    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('navprogress:start', startNav);
    };
  }, []);

  // Avança a barra gradualmente até ~90% enquanto carrega
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => {
      setProgress((p) => (p < 90 ? p + Math.max(0.5, (90 - p) * 0.1) : p));
    }, 200);
    return () => clearInterval(id);
  }, [active]);

  // Conclui quando a rota renderizada muda
  useEffect(() => {
    if (prevPath.current === pathname) return undefined;
    prevPath.current = pathname;
    setProgress(100);
    clearTimeout(finishTimer.current);
    finishTimer.current = setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 300);
    return undefined;
  }, [pathname]);

  // Watchdog: nunca deixa a barra presa (caso o sinal de conclusão não venha)
  useEffect(() => {
    if (!active) return undefined;
    const id = setTimeout(() => {
      setProgress(100);
      setTimeout(() => {
        setActive(false);
        setProgress(0);
      }, 300);
    }, 8000);
    return () => clearTimeout(id);
  }, [active, pathname]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="h-full rounded-r-full bg-gradient-to-r from-primary to-accent shadow-[0_0_10px_var(--primary)]"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut', duration: reduce ? 0 : 0.3 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
