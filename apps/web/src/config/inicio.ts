/**
 * A página inicial em lista: um número por linha, em blocos que dizem do que se trata. A ordem é a de leitura.
 * Cada linha aponta para um assunto (`topic`) e mostra o indicador principal dele, ou o `dataset` escolhido aqui
 * (um assunto pode ter mais de uma linha, como renda e desigualdade). Assunto com dados que não estiver em
 * nenhum bloco entra no fim, em "Outros assuntos", para assunto novo não sumir.
 */
export interface HomeRow {
  topic: string;
  /** Sem isso, vale o indicador principal do assunto (o `featured`). */
  dataset?: string;
  /** Nome da linha. Sem isso, vale o título do assunto. */
  label?: string;
  /** Pergunta embaixo do nome. Sem isso, vale a pergunta do assunto. */
  question?: string;
}

export interface HomeBlock {
  title: string;
  rows: HomeRow[];
}

export const HOME_BLOCKS: HomeBlock[] = [
  {
    title: 'No seu bolso',
    rows: [
      { topic: 'custo-de-vida' },
      { topic: 'renda', label: 'Renda', question: 'Quanto as pessoas recebem?' },
      { topic: 'renda', dataset: 'gini', label: 'Desigualdade', question: 'A renda está mais bem dividida?' },
      { topic: 'trabalho' },
    ],
  },
  {
    title: 'Vida e serviços básicos',
    rows: [
      { topic: 'o-basico', dataset: 'inseguranca-alimentar-grave', label: 'Comida', question: 'Falta comida?' },
      { topic: 'o-basico', dataset: 'esgoto-rede', label: 'Água e esgoto', question: 'A casa tem esgoto ligado à rede?' },
      { topic: 'saude' },
      { topic: 'educacao' },
      { topic: 'seguranca' },
    ],
  },
  {
    title: 'O país e o governo',
    rows: [{ topic: 'crescimento' }, { topic: 'contas-publicas' }, { topic: 'desenvolvimento-humano' }],
  },
  { title: 'Em Brasília', rows: [{ topic: 'politica', label: 'Congresso' }] },
];
