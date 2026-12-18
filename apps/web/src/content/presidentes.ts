/**
 * Presidentes da República desde 1985, para marcar nos gráficos quem governava em cada período.
 * Os números mais antigos do site são de 1990; quem governava antes disso nunca aparece.
 *
 * Fonte: Biblioteca da Presidência da República, página de cada ex-presidente (conferido em 17/12/2026).
 * Quando o presidente foi afastado, a troca é a data em que o vice assumiu (Itamar em 02/10/1992, Temer em
 * 12/05/2016), porque é quando ele passou a governar; a efetivação vai na nota.
 * O fim do mandato é a posse do seguinte. Sem partido nem cor por pessoa: o site não toma lado.
 */

export interface Presidente {
  /** Nome curto, como é conhecido; vai no gráfico */
  nome: string;
  nomeCompleto: string;
  /** AAAA-MM-DD: dia em que passou a governar */
  inicio: string;
  /** AAAA-MM-DD: dia em que o seguinte assumiu; null se ainda governa */
  fim: string | null;
  nota?: string;
}

export const FONTE_PRESIDENTES = {
  nome: 'Biblioteca da Presidência da República',
  url: 'https://www.gov.br/planalto/pt-br/conheca-a-presidencia/biblioteca-da-pr/galeria-de-ex-presidentes/galeria-de-ex-presidentes',
};

export const PRESIDENTES: Presidente[] = [
  { nome: 'Sarney', nomeCompleto: 'José Sarney', inicio: '1985-03-15', fim: '1990-03-15' },
  {
    nome: 'Collor',
    nomeCompleto: 'Fernando Collor',
    inicio: '1990-03-15',
    fim: '1992-10-02',
    nota: 'Afastado em 02/10/1992 pelo processo de impeachment.',
  },
  {
    nome: 'Itamar',
    nomeCompleto: 'Itamar Franco',
    inicio: '1992-10-02',
    fim: '1995-01-01',
    nota: 'Vice de Collor. Assumiu em 02/10/1992 e foi efetivado em 29/12/1992.',
  },
  { nome: 'FHC', nomeCompleto: 'Fernando Henrique Cardoso', inicio: '1995-01-01', fim: '2003-01-01', nota: 'Dois mandatos.' },
  { nome: 'Lula', nomeCompleto: 'Luiz Inácio Lula da Silva', inicio: '2003-01-01', fim: '2011-01-01', nota: 'Dois mandatos.' },
  {
    nome: 'Dilma',
    nomeCompleto: 'Dilma Rousseff',
    inicio: '2011-01-01',
    fim: '2016-05-12',
    nota: 'Reeleita em 2014. Afastada em 12/05/2016 pelo processo de impeachment.',
  },
  {
    nome: 'Temer',
    nomeCompleto: 'Michel Temer',
    inicio: '2016-05-12',
    fim: '2019-01-01',
    nota: 'Vice de Dilma. Assumiu em 12/05/2016 e foi efetivado em 31/08/2016.',
  },
  { nome: 'Bolsonaro', nomeCompleto: 'Jair Bolsonaro', inicio: '2019-01-01', fim: '2023-01-01' },
  { nome: 'Lula', nomeCompleto: 'Luiz Inácio Lula da Silva', inicio: '2023-01-01', fim: null },
];
