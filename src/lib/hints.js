/**
 * Textos de orientação ("infos") exibidos ao longo do fluxo de criação
 * e gestão de campeonatos. Centralizados aqui para manter o tom didático
 * consistente e facilitar ajustes.
 */

export const HINTS = {
  // Passo 1 — criar o campeonato
  novoCampeonato:
    'Um campeonato é o "guarda-chuva" que reúne os times, as fases e as partidas. Neste primeiro passo você só precisa dar um nome. As demais configurações (times, fases e jogos) são feitas depois, na página do campeonato.',

  // Campos do formulário de campeonato
  campoNome: 'Como o campeonato aparecerá para o público. Ex.: "Copa Lagoense 2026".',
  campoDescricao: 'Opcional. Um resumo curto: edição, categoria ou local da competição.',
  campoLogo: 'Opcional. Cole o endereço (URL) de uma imagem para usar como escudo do campeonato.',

  // Passo 2 — times
  times:
    'Cadastre aqui todos os times participantes. Eles ficam disponíveis para todas as fases deste campeonato — você não precisa recadastrá-los a cada fase.',

  // Passo 3 — fases
  fases:
    'As fases definem o formato da competição, na ordem em que acontecem. Use "Pontos Corridos" para todos contra todos com tabela de classificação, ou "Mata-Mata" para confrontos eliminatórios.',
  faseTipo:
    'Pontos Corridos (LEAGUE): todos jogam entre si e a classificação é por pontos. Mata-Mata (KNOCKOUT): quem perde é eliminado.',
  faseOrdem:
    'Define a sequência das fases (1 acontece antes de 2, e assim por diante). Ex.: Fase de Grupos = 1, Semifinal = 2, Final = 3.',

  // Grupos
  grupos:
    'Em fases de Pontos Corridos você pode dividir os times em grupos (chaves). Cada grupo gera sua própria tabela de classificação.',

  // Partidas
  partidas:
    'Cadastre os jogos desta fase: defina os times, a data e, depois de realizada, o placar. As classificações são atualizadas automaticamente a partir dos resultados.',
};

/**
 * Passos do guia "Próximos passos" exibido na página do campeonato.
 * `done` é calculado na página com base nos dados carregados.
 */
export function buildSetupSteps({ teamsCount, phasesCount, matchesCount = 0 }) {
  return [
    {
      key: 'times',
      label: 'Cadastrar os times participantes',
      done: teamsCount > 0,
    },
    {
      key: 'fases',
      label: 'Criar as fases da competição',
      done: phasesCount > 0,
    },
    {
      key: 'partidas',
      label: 'Lançar as partidas',
      done: matchesCount > 0,
    },
  ];
}
