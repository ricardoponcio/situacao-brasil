/**
 * Novidades do site (changelog público), da mais nova para a mais antiga.
 *
 * REGRA: toda mudança no código entra aqui, numa versão nova no topo, e a versão do `package.json` da raiz
 * acompanha. O commit é barrado sem isso (`.githooks/pre-commit` → `scripts/changelog.ts`).
 * - Escreva para o público do site: frases simples, dizendo o que a pessoa vê ou ganha, sem termos técnicos.
 * - Versão (x.y.z): y sobe com coisa nova para quem usa o site (dado, tela, assunto); z sobe com correção ou
 *   melhoria por dentro. x fica em 0 até o site ser considerado completo.
 * - A data é a da publicação (o push para a `main`, que vai ao ar em poucos minutos).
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
    version: '0.10.1',
    date: '2026-12-01',
    title: 'IDH da ONU no ar',
    changes: ['O IDH da ONU, com a posição do Brasil entre os países, passa a aparecer no site. A coleta não conseguia baixar o arquivo da ONU.'],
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
    version: '0.7.1',
    date: '2026-11-16',
    title: 'Site mais estável',
    changes: ['A coleta dos dados ficou mais leve. O site parou de sair do ar quando ela rodava.'],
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

export const CURRENT = RELEASES[0]!;
