/**
 * Assuntos da página inicial, escritos como as perguntas que uma pessoa comum faz.
 * Um dataset entra no assunto pelo seu `theme`: fonte nova com tema existente aparece sozinha.
 * Assunto sem dados aparece como "em breve".
 */
import type { Theme } from '@sb/core';

/** Blocos explicativos que não vêm de dataset (ver components/assuntos/Modulos.tsx → MODULES). */
export type TopicModule = 'processo-legislativo';

export interface Topic {
  id: string;
  title: string;
  question: string;
  intro: string;
  themes: Theme[];
  modules?: TopicModule[];
  /**
   * Com isso, o assunto mostra um indicador por vez, escolhido por botões no topo (nome curto por dataset).
   * Dataset do tema que não estiver aqui entra no fim, com o próprio título.
   */
  tabs?: Record<string, string>;
  /**
   * Indicadores que se leem juntos ficam em sequência, sob um subtítulo. Dataset do tema fora de todo grupo
   * entra no fim, em "Outros dados", para fonte nova não sumir.
   */
  groups?: TopicGroup[];
  /** Nome curto de cada dataset: no resumo do topo e no fim das linhas do gráfico conjunto. Sem nome, vale o título. */
  names?: Record<string, string>;
}

export interface TopicGroup {
  title: string;
  datasets: string[];
  /**
   * Como o grupo aparece:
   * - `juntos`: um gráfico só com todas as linhas (só para dados na mesma unidade e escala, ex.: as três notas do IDEB);
   * - `lado-a-lado`: um gráfico ao lado do outro (dados que se leem juntos, mas em unidades diferentes);
   * - sem nada: um embaixo do outro.
   */
  mode?: 'juntos' | 'lado-a-lado';
}

export const TOPICS: Topic[] = [
  {
    id: 'o-basico',
    title: 'Comida, água e esgoto',
    question: 'Falta o básico para muita gente?',
    intro:
      'Se as pessoas têm comida na mesa, água chegando em casa e esgoto ligado à rede. É a base: sem isso, o resto fica difícil.',
    themes: ['condicoes-de-vida'],
    groups: [
      { title: 'Comida', datasets: ['inseguranca-alimentar-grave', 'inseguranca-alimentar'], mode: 'lado-a-lado' },
      { title: 'Água e esgoto', datasets: ['agua-rede-geral', 'agua-todo-dia', 'esgoto-rede'], mode: 'juntos' },
    ],
    names: {
      'inseguranca-alimentar-grave': 'Faltou comida',
      'inseguranca-alimentar': 'Comida não garantida',
      'agua-rede-geral': 'Água da rede',
      'agua-todo-dia': 'Água todo dia',
      'esgoto-rede': 'Esgoto na rede',
    },
  },
  {
    id: 'custo-de-vida',
    title: 'Custo de vida',
    question: 'Os preços estão subindo muito?',
    intro:
      'Quanto as coisas estão ficando mais caras, se isso está dentro do que o país definiu como aceitável, e o que pesa nos preços: os juros e o dólar.',
    themes: ['economia'],
    groups: [
      { title: 'Inflação', datasets: ['ipca-12-meses', 'ipca-mensal', 'inflacao-esperada'] },
      { title: 'Juros e dólar', datasets: ['selic', 'dolar'], mode: 'lado-a-lado' },
    ],
    names: {
      'ipca-12-meses': 'Inflação em 12 meses',
      'ipca-mensal': 'Inflação do mês',
      'inflacao-esperada': 'Inflação esperada',
      selic: 'Selic',
      dolar: 'Dólar',
    },
  },
  {
    id: 'trabalho',
    title: 'Trabalho',
    question: 'Está fácil arrumar emprego?',
    intro: 'Quantas pessoas procuram trabalho e não encontram, e como isso mudou com o tempo.',
    themes: ['trabalho'],
    groups: [{ title: 'Emprego', datasets: ['desocupacao', 'subutilizacao', 'informalidade'], mode: 'juntos' }],
    names: { desocupacao: 'Desemprego', subutilizacao: 'Subutilização', informalidade: 'Informalidade' },
  },
  {
    id: 'renda',
    title: 'Renda e desigualdade',
    question: 'O dinheiro está chegando a todos?',
    intro:
      'Quanto as pessoas recebem por mês, já descontada a inflação, e como essa renda se divide entre quem ganha mais e quem ganha menos.',
    themes: ['renda'],
    groups: [
      { title: 'Quanto cada um recebe', datasets: ['renda-por-pessoa'] },
      { title: 'Como a renda se divide', datasets: ['gini'] },
      { title: 'A fatia de cada um', datasets: ['renda-10-mais-ricos', 'renda-40-mais-pobres'], mode: 'juntos' },
    ],
    names: {
      'renda-por-pessoa': 'Renda por pessoa',
      gini: 'Gini',
      'renda-10-mais-ricos': '10% mais ricos',
      'renda-40-mais-pobres': '40% mais pobres',
    },
  },
  {
    id: 'crescimento',
    title: 'Crescimento da economia',
    question: 'A economia está crescendo?',
    intro:
      'Quanto o país produz (o PIB) e se isso cresce mais rápido que a população. A população aumenta todo ano: se o PIB cresce menos que ela, cada pessoa fica, em média, com uma fatia menor.',
    themes: ['atividade-economica'],
    groups: [
      { title: 'O país inteiro', datasets: ['pib-crescimento'] },
      { title: 'Por pessoa', datasets: ['pib-per-capita-crescimento', 'pib-per-capita', 'populacao'], mode: 'lado-a-lado' },
    ],
    names: {
      'pib-crescimento': 'PIB',
      'pib-per-capita-crescimento': 'PIB por pessoa',
      'pib-per-capita': 'PIB por pessoa (R$)',
      populacao: 'População',
    },
  },
  {
    id: 'desenvolvimento-humano',
    title: 'Desenvolvimento humano',
    question: 'O Brasil está melhorando no geral?',
    intro:
      'Uma nota de 0 a 1 que junta tempo de vida, estudo e renda. A ONU usa uma conta para comparar o Brasil com o mundo; o Atlas Brasil usa outra para comparar regiões e estados. Por isso os dois números aparecem separados.',
    themes: ['desenvolvimento-humano'],
    groups: [
      { title: 'O Brasil no mundo (ONU)', datasets: ['idh-onu'] },
      { title: 'Dentro do Brasil (Atlas Brasil)', datasets: ['idhm', 'idhm-longevidade', 'idhm-educacao', 'idhm-renda'], mode: 'juntos' },
    ],
    names: { 'idh-onu': 'IDH (ONU)', idhm: 'IDHM', 'idhm-longevidade': 'Vida longa', 'idhm-educacao': 'Educação', 'idhm-renda': 'Renda' },
  },
  {
    id: 'politica',
    title: 'Política',
    question: 'O que o Congresso decidiu?',
    intro:
      'O que foi votado em Brasília, em que passo cada proposta está agora e o que ainda falta para virar lei, com o link para o registro oficial.',
    themes: ['politica'],
    modules: ['processo-legislativo'],
    tabs: { 'camara-votacoes-plenario': 'Câmara', 'senado-plenario': 'Senado', 'congresso-vetos': 'Vetos' },
  },
  {
    id: 'saude',
    title: 'Saúde',
    question: 'Como está a saúde da população?',
    intro:
      'Quantos bebês morrem antes de fazer 1 ano e como anda a dengue, a partir dos registros do Ministério da Saúde: certidões de óbito, declarações de nascimento e casos notificados.',
    themes: ['saude'],
    names: { 'mortalidade-infantil': 'Mortalidade infantil', dengue: 'Dengue' },
  },
  {
    id: 'educacao',
    title: 'Educação',
    question: 'As crianças estão aprendendo?',
    intro:
      'A nota que o governo dá a cada etapa da escola (o IDEB), quantas crianças e jovens estão estudando e quantos adultos ainda não sabem ler.',
    themes: ['educacao'],
    groups: [
      { title: 'O que os alunos aprendem (IDEB)', datasets: ['ideb-anos-iniciais', 'ideb-anos-finais', 'ideb-ensino-medio'], mode: 'juntos' },
      { title: 'Quem está na escola', datasets: ['creche-0-3', 'escola-15-17'], mode: 'lado-a-lado' },
      { title: 'Ler e escrever', datasets: ['analfabetismo'] },
    ],
    names: {
      'ideb-anos-iniciais': '1º ao 5º ano',
      'ideb-anos-finais': '6º ao 9º ano',
      'ideb-ensino-medio': 'Ensino médio',
      'creche-0-3': 'Creche (até 3 anos)',
      'escola-15-17': 'Escola (15 a 17)',
      analfabetismo: 'Não sabem ler',
    },
  },
  {
    id: 'seguranca',
    title: 'Segurança',
    question: 'O país está mais seguro?',
    intro:
      'Quantas pessoas são assassinadas a cada ano, contadas pelas certidões de óbito do Ministério da Saúde, e não pelos boletins de ocorrência da polícia.',
    themes: ['seguranca'],
    names: { homicidios: 'Assassinatos' },
  },
  {
    id: 'contas-publicas',
    title: 'Contas públicas',
    question: 'As contas do governo fecham?',
    intro:
      'Quanto o governo deve, se ele gasta mais do que arrecada e quanto paga de juros, sempre comparado com tudo o que o país produz (o PIB).',
    themes: ['contas-publicas'],
    groups: [
      { title: 'A dívida', datasets: ['divida-bruta', 'juros-divida'], mode: 'lado-a-lado' },
      { title: 'Gastos e arrecadação', datasets: ['deficit-primario', 'deficit-nominal'], mode: 'juntos' },
    ],
    names: {
      'divida-bruta': 'Dívida',
      'juros-divida': 'Juros da dívida',
      'deficit-primario': 'Sem os juros',
      'deficit-nominal': 'Com os juros',
    },
  },
];

export const topicOfTheme = (theme: Theme) => TOPICS.find((t) => t.themes.includes(theme));
