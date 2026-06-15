/*
 * utils.js — funções utilitárias e listas de rótulos reutilizadas na interface.
 * Reúne: o helper `cn` (classes CSS), formatadores de data e tradutores de
 * "código → texto em português" (ex.: 'LEAGUE' → 'Pontos Corridos'), além das
 * listas de opções usadas nos <select> dos formulários.
 */
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn — junta classes CSS condicionais e resolve conflitos do Tailwind.
 * `clsx` monta a string de classes (ignorando valores falsos) e `twMerge`
 * remove conflitos do Tailwind (ex.: "px-2 px-4" vira "px-4"). Muito usado nos
 * componentes para combinar classes fixas com classes vindas por prop.
 * @param {...any} inputs - classes ou condições (strings, objetos, arrays).
 * @returns {string} a string final de classes.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** Formata uma data ISO em dd/mm/aaaa (pt-BR). Devolve "—" se vier vazia. */
export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/** Como formatDate, mas inclui hora e minuto (dd/mm/aaaa hh:mm). */
export function formatDateTime(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Traduz o tipo da fase ('LEAGUE'/'KNOCKOUT') para texto em português. */
export function phaseTypeLabel(type) {
  return type === 'LEAGUE' ? 'Pontos Corridos' : 'Mata-Mata';
}

/** Traduz o status da partida ('FINISHED'/'SCHEDULED') para português. */
export function statusLabel(status) {
  return status === 'FINISHED' ? 'Encerrado' : 'Agendado';
}

/** Traduz a "perna" do confronto (ida/volta/único) para português. */
export function legLabel(leg) {
  if (leg === 'FIRST_LEG') return 'Jogo de ida';
  if (leg === 'SECOND_LEG') return 'Jogo de volta';
  return 'Jogo único';
}

// Mapa do status do campeonato → rótulo em PT + classes de cor do "badge".
// Centralizar aqui mantém cor e texto consistentes onde quer que apareçam.
const TOURNAMENT_STATUS = {
  NOT_STARTED: { label: 'Não iniciado', className: 'border-border text-muted-foreground' },
  ONGOING: { label: 'Em andamento', className: 'border-accent/30 bg-accent/10 text-accent' },
  FINISHED: { label: 'Encerrado', className: 'border-primary/30 bg-primary/15 text-primary' },
  CANCELLED: { label: 'Cancelado', className: 'border-destructive/30 bg-destructive/10 text-destructive' },
};

/** Rótulo em português do status do campeonato (cai em "Não iniciado" se desconhecido). */
export function tournamentStatusLabel(status) {
  return (TOURNAMENT_STATUS[status] ?? TOURNAMENT_STATUS.NOT_STARTED).label;
}

/** Classes CSS (cor do badge) correspondentes ao status do campeonato. */
export function tournamentStatusClass(status) {
  return (TOURNAMENT_STATUS[status] ?? TOURNAMENT_STATUS.NOT_STARTED).className;
}

export const TOURNAMENT_STATUS_OPTIONS = [
  { value: 'NOT_STARTED', label: 'Não iniciado' },
  { value: 'ONGOING', label: 'Em andamento' },
  { value: 'FINISHED', label: 'Encerrado' },
  { value: 'CANCELLED', label: 'Cancelado' },
];

export const MATCH_STATUS_OPTIONS = [
  { value: 'SCHEDULED', label: 'Agendado' },
  { value: 'FINISHED', label: 'Encerrado' },
];

export const MATCH_LEG_OPTIONS = [
  { value: 'SINGLE', label: 'Jogo único' },
  { value: 'FIRST_LEG', label: 'Jogo de ida' },
  { value: 'SECOND_LEG', label: 'Jogo de volta' },
];

export const PHASE_TYPE_OPTIONS = [
  { value: 'LEAGUE', label: 'Pontos Corridos (todos contra todos)' },
  { value: 'KNOCKOUT', label: 'Mata-Mata (eliminatório)' },
];
