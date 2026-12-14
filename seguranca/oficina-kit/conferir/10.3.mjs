// Aula 10.3: o servidor de desenvolvimento corrigido e os arquivos PWNED. A conferência é o script de m10/.
import { join } from 'node:path'
import { KIT, caixa, rodar } from '../ferramentas/comum.mjs'
export const conferir = () => rodar('bash', [join(KIT, 'm10', 'verificar-10-3.sh')], { tolera: true, env: { OFICINA_IP: caixa().ip } }).codigo
