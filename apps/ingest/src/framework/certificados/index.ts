/**
 * Certificados intermediários que alguns servidores oficiais esquecem de enviar.
 *
 * O servidor de arquivos do INEP (download.inep.gov.br) manda só o próprio certificado, sem o intermediário da
 * RNP, e a conexão falha com UNABLE_TO_VERIFY_LEAF_SIGNATURE. Navegadores completam a cadeia sozinhos (baixam o
 * intermediário pelo endereço que o certificado indica); o Node não. Aqui o intermediário público é acrescentado
 * às autoridades em que o Node confia. A verificação continua ligada: a cadeia ainda precisa chegar a uma raiz
 * já confiável (GlobalSign Root R46).
 *
 * - rnp-icpedu-gr46-ov-tls-ca-2025.pem: RNP ICPEdu GR46 OV TLS CA 2025, emitido por GlobalSign Root R46, válido
 *   até 19/11/2030. Baixado de http://secure.globalsign.com/cacert/rnpicpedugr46ovtlsca2025.crt (endereço do
 *   campo "Authority Information Access" do certificado do INEP). SHA-256:
 *   E1:07:47:D4:DA:7B:AB:09:CB:A9:95:2F:01:9D:35:34:CB:9F:BA:07:0B:F1:3D:87:91:B1:69:9C:D2:FF:59:DD
 */
import tls from 'node:tls';
import { readFileSync } from 'node:fs';

const ARQUIVOS = ['rnp-icpedu-gr46-ov-tls-ca-2025.pem'];

let feito = false;

/** Acrescenta os intermediários às autoridades padrão do Node. Pode ser chamada mais de uma vez. */
export function confiarIntermediarios(): void {
  if (feito) return;
  feito = true;
  const extras = ARQUIVOS.map((f) => readFileSync(new URL(f, import.meta.url), 'utf8'));
  tls.setDefaultCACertificates([...tls.getCACertificates('default'), ...extras]);
}
