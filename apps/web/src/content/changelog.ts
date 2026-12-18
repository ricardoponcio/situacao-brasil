/**
 * Novidades do site (changelog público), da mais nova para a mais antiga.
 *
 * REGRA (`.githooks/pre-commit` → `scripts/changelog.ts` barra o commit fora dela):
 * - Todo commit que muda código sobe a versão do `package.json` da raiz (x.y.z). Ela aparece no rodapé.
 * - **Minor (y sobe, z volta a 0)**: muda o que a pessoa lê ou encontra no site (dado novo, assunto, número
 *   calculado de outro jeito, tela nova). Ganha uma entrada aqui, no topo, com a mesma versão x.y.0.
 * - **Patch (z sobe)**: ajuste de visual, configuração, correção por dentro, coleta, build. Não entra aqui.
 * - Só versões x.y.0 entram nesta lista. Escreva para o público do site: frases simples, dizendo o que a pessoa
 *   vê ou ganha, sem termos técnicos.
 * - x fica em 0 até o site ser considerado completo. A data é a da publicação (o push para a `main`).
 */

export interface Release {
  /** x.y.z */
  version: string;
  /** AAAA-MM-DD */
  date: string;
  title: string;
  changes: string[];
  /** Escrita depois, a partir do histórico do projeto (as versões antes do changelog existir). */
  retroactive?: boolean;
}

export const RELEASES: Release[] = [
  {
    version: '0.16.0',
    date: '2026-12-18',
    title: 'O Brasil em uma tela',
    changes: [
      'A página inicial virou uma lista: um número por assunto, com a tendência dos últimos anos e a comparação com um ano antes, separada em blocos (no seu bolso, vida e serviços básicos, o país e o governo, Congresso). As frases de antes continuam lá, num botão para quem prefere ler.',
      'A comparação com um ano antes vem em verde quando o número melhorou e em vermelho quando piorou. Inflação, juros e dólar também ganharam cor: subir é pior.',
      'Cada assunto agora abre com um resumo de todos os seus números e um menu para pular direto para cada parte.',
      'Números que usam a mesma medida aparecem no mesmo gráfico, como as três notas do IDEB, e os que se leem juntos ficam lado a lado. Ainda dá para ver um por vez e comparar com os estados.',
      'Onde a pesquisa não foi feita, como em 2020 e 2021, a linha do gráfico aparece tracejada, em vez de ligar os anos como se houvesse dado.',
    ],
  },
  {
    version: '0.15.0',
    date: '2026-12-18',
    title: 'Educação, renda e contas do governo',
    changes: [
      'Educação ganhou dados: a nota do IDEB do 1º ao 5º ano, do 6º ao 9º ano e do ensino médio, desde 2005; quantas crianças vão à creche; quantos jovens de 15 a 17 anos estão na escola; e quantos adultos não sabem ler e escrever. Tudo também por região e estado.',
      'Assunto novo: "Renda e desigualdade". Mostra quanto cada pessoa recebe por mês, já sem a inflação, e como a renda se divide: o índice de Gini e quanto fica com os 10% mais ricos e com os 40% mais pobres.',
      'Contas públicas ganhou dados do Banco Central: a dívida do governo, os juros que ele paga e se ele gasta mais do que arrecada, com e sem os juros.',
      'A inflação agora aparece junto com a renda por pessoa: preço subindo pesa menos quando a renda sobe mais.',
    ],
  },
  {
    version: '0.14.0',
    date: '2026-12-17',
    title: 'Quem era o presidente em cada parte do gráfico',
    changes: [
      'Na página de cada dado, o gráfico mostra faixas com o nome de quem era o presidente em cada período, de Sarney até hoje. Dá para esconder no botão "Mostrar presidentes".',
      'Junto vem um aviso: o presidente não decide tudo sozinho, e muitos números só mudam anos depois de uma decisão.',
    ],
  },
  {
    version: '0.13.0',
    date: '2026-12-03',
    title: 'PIB, PIB por pessoa e população',
    changes: [
      'Novo assunto: "A economia está crescendo?". Mostra quanto o PIB, a soma de tudo o que o país produz, cresceu ou caiu, já sem a inflação.',
      'O PIB por pessoa e a população do Brasil aparecem ao lado: a população aumenta todo ano, e só sobra mais para cada um quando o PIB cresce mais rápido que ela.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-12-02',
    title: 'Cartões da página inicial dizem o que é cada número',
    changes: [
      'Embaixo de cada número dos cartões, uma frase curta diz o que ele é. Por exemplo: "5,1% de quem procura trabalho não encontra" e "12,2 por mil nascidos: bebês morrem antes de completar 1 ano".',
      'O cartão de Desenvolvimento humano diz que a nota é do IDH da ONU.',
    ],
  },
  {
    version: '0.11.0',
    date: '2026-12-02',
    title: 'Página inicial: o retrato de hoje',
    changes: [
      'As frases de "O Brasil hoje" não falam mais do ano de cada número: o ano aparece na página de cada assunto e de cada dado.',
      'Desenvolvimento humano aparece com uma frase só na página inicial, com o IDH da ONU, que é o mais recente. O IDHM dos estados continua na página do assunto.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-12-01',
    title: 'Versão no rodapé e esta página de novidades',
    changes: [
      'O rodapé mostra a versão do site e a data da última publicação.',
      'Esta página conta o que mudou no site, versão por versão.',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-12-01',
    title: 'Desenvolvimento humano: o IDH',
    changes: [
      'Assunto novo: Desenvolvimento humano.',
      'IDH da ONU desde 1990, com a posição do Brasil entre os países e comparação com outros países no gráfico.',
      'IDHM do Atlas Brasil para o país, as regiões e os estados, com as três partes: tempo de vida, estudo e renda.',
      'Gráficos de séries longas ganham o botão "Tudo", para ver o histórico inteiro.',
    ],
    retroactive: true,
  },
  {
    version: '0.8.0',
    date: '2026-11-17',
    title: 'Propostas apensadas juntas',
    changes: [
      'Projetos que andam juntos com outro (apensados) aparecem dentro da proposta principal, e não mais soltos na lista.',
    ],
    retroactive: true,
  },
  {
    version: '0.7.0',
    date: '2026-11-10',
    title: 'Saúde e segurança',
    changes: [
      'Assassinatos, mortes de bebês antes de 1 ano e casos de dengue, a partir dos registros do Ministério da Saúde.',
      'Indicadores que se leem juntos ficam agrupados dentro de cada assunto.',
    ],
    retroactive: true,
  },
  {
    version: '0.6.0',
    date: '2026-11-05',
    title: 'Estados e regiões',
    changes: [
      'Os gráficos deixam comparar o Brasil com regiões e estados.',
      'Escolha do período do gráfico (de 6 meses a 10 anos).',
      'Na Política, botões para ver Câmara, Senado ou vetos.',
    ],
    retroactive: true,
  },
  {
    version: '0.5.0',
    date: '2026-11-03',
    title: 'Visual novo e endereço novo',
    changes: ['O site ganhou o visual do Pense Brasil e passou a ficar em monitor.pensebrasil.com.br.'],
    retroactive: true,
  },
  {
    version: '0.4.0',
    date: '2026-11-01',
    title: 'Propostas explicadas em linguagem simples',
    changes: [
      'Cada proposta votada ganha um resumo em linguagem simples, feito por inteligência artificial a partir do texto oficial, com aviso e link para o original.',
    ],
    retroactive: true,
  },
  {
    version: '0.3.0',
    date: '2026-10-31',
    title: 'Comida, água, Senado e Banco Central',
    changes: [
      'Assunto novo: comida, água e esgoto (fome, água da rede e esgoto ligado à rede).',
      'Decisões do Plenário do Senado e vetos do Presidente.',
      'Juros básicos, dólar e inflação esperada, do Banco Central.',
      'Data da próxima divulgação de cada número do IBGE.',
      'Página de cada proposta, juntando Câmara, Senado e vetos.',
    ],
    retroactive: true,
  },
  {
    version: '0.2.0',
    date: '2026-10-30',
    title: 'Em que pé está cada proposta',
    changes: ['Cada proposta votada na Câmara mostra onde está agora e qual é o próximo passo até virar lei.'],
    retroactive: true,
  },
  {
    version: '0.1.0',
    date: '2026-10-27',
    title: 'Primeira versão no ar',
    changes: [
      'Inflação e desemprego do IBGE, com uma frase simples explicando cada número.',
      'Votações do Plenário da Câmara.',
      '"Leia junto": número que sozinho conta meia verdade aparece com o seu par.',
      'Explicação de como uma lei é feita.',
      'Cada número leva até a consulta original e à resposta guardada no momento da coleta.',
    ],
    retroactive: true,
  },
];
