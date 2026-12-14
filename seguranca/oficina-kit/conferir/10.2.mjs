// Aula 10.2: a política do agente e o hook. A conferência é o script de m10/, que fala com o contêiner "agente".
import { join } from 'node:path'
import { KIT, caixa, rodar } from '../ferramentas/comum.mjs'
export const conferir = () => { caixa(); return rodar('bash', [join(KIT, 'm10', 'verificar-10-2.sh')], { tolera: true }).codigo }
