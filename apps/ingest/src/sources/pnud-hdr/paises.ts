import type { HttpClient } from '../../framework/HttpClient.ts';

/** Grupos de países que a ONU publica (código depois de "ZZx." no CSV). */
export const GRUPOS: Record<string, string> = {
  WORLD: 'Mundo',
  LAC: 'América Latina e Caribe',
  VHHD: 'Países de IDH muito alto',
  HHD: 'Países de IDH alto',
  MHD: 'Países de IDH médio',
  LHD: 'Países de IDH baixo',
  AS: 'Estados Árabes',
  EAP: 'Leste da Ásia e Pacífico',
  ECA: 'Europa e Ásia Central',
  SA: 'Sul da Ásia',
  SSA: 'África Subsaariana',
};

/** Nomes do IBGE que ficam longos ou formais demais para uma lista. */
const CURTOS: Record<string, string> = {
  USA: 'Estados Unidos',
  KOR: 'Coreia do Sul',
  PRK: 'Coreia do Norte',
  RUS: 'Rússia',
  CZE: 'Tchéquia',
  COD: 'Congo (Rep. Democrática)',
  COG: 'Congo',
  HKG: 'Hong Kong (China)',
  PSE: 'Palestina',
};

interface PaisIbge {
  id: { 'ISO-3166-1-ALPHA-3': string };
  nome: { abreviado: string };
}

/** ISO alfa-3 → nome em português, pela API de países do IBGE. */
export async function nomesDosPaises(http: HttpClient): Promise<Map<string, string>> {
  const res = await http.getJson<PaisIbge[]>('https://servicodados.ibge.gov.br/api/v1/paises/');
  const nomes = new Map(res.data.map((p) => [p.id['ISO-3166-1-ALPHA-3'], p.nome.abreviado]));
  for (const [iso, nome] of Object.entries(CURTOS)) nomes.set(iso, nome);
  return nomes;
}
