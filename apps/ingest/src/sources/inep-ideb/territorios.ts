import type { Territory } from '@sb/core';

/** Nome sem acento, minúsculo e sem pontos/espaços extras ("M. G. do Sul" → "m g do sul"). */
export const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const REGIOES: [string, string][] = [
  ['1', 'Norte'],
  ['2', 'Nordeste'],
  ['3', 'Sudeste'],
  ['4', 'Sul'],
  ['5', 'Centro-Oeste'],
];

/** Código IBGE, nome oficial e os apelidos usados nas planilhas do INEP. */
const ESTADOS: [string, string, ...string[]][] = [
  ['11', 'Rondônia'],
  ['12', 'Acre'],
  ['13', 'Amazonas'],
  ['14', 'Roraima'],
  ['15', 'Pará'],
  ['16', 'Amapá'],
  ['17', 'Tocantins'],
  ['21', 'Maranhão'],
  ['22', 'Piauí'],
  ['23', 'Ceará'],
  ['24', 'Rio Grande do Norte', 'R. G. do Norte'],
  ['25', 'Paraíba'],
  ['26', 'Pernambuco'],
  ['27', 'Alagoas'],
  ['28', 'Sergipe'],
  ['29', 'Bahia'],
  ['31', 'Minas Gerais'],
  ['32', 'Espírito Santo'],
  ['33', 'Rio de Janeiro'],
  ['35', 'São Paulo'],
  ['41', 'Paraná'],
  ['42', 'Santa Catarina'],
  ['43', 'Rio Grande do Sul', 'R. G. do Sul'],
  ['50', 'Mato Grosso do Sul', 'M. G. do Sul'],
  ['51', 'Mato Grosso'],
  ['52', 'Goiás'],
  ['53', 'Distrito Federal'],
];

const POR_NOME = new Map<string, Territory>([
  ['brasil', { level: 'pais', code: '1', name: 'Brasil' }],
  ...REGIOES.map(([code, name]): [string, Territory] => [normalizar(name), { level: 'regiao', code, name }]),
  ...ESTADOS.flatMap(([code, name, ...apelidos]) =>
    [name, ...apelidos].map((n): [string, Territory] => [normalizar(n), { level: 'uf', code, name }]),
  ),
]);

/** Território pelo nome escrito na planilha; undefined se não reconhecer. */
export const territorioPorNome = (nome: string) => POR_NOME.get(normalizar(nome));
