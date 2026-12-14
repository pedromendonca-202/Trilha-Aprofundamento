// Aula 3.2: com o nome trocado, "require" aceita o impostor e "verify-full" recusa.
import { Relatorio, caixa, exigirDocker } from '../ferramentas/comum.mjs'
import { apontar, psql } from '../ferramentas/m3.mjs'

export function conferir() {
  caixa(); exigirDocker()
  const r = new Relatorio('3.2', 'Conferência da 3.2: quem responde por banco.lab')
  const REQUIRE = 'host=banco.lab sslmode=require'
  const FULL = 'host=banco.lab sslmode=verify-full sslrootcert=ca-kit.crt'
  try {
    apontar('impostor')
    const a = psql(REQUIRE)
    r.item(a.saida === 'impostor', 'nome trocado, sslmode=require: conecta no impostor sem reclamar', a.erro || `respondeu: ${a.saida}`)
    const b = psql(FULL)
    r.item(b.codigo !== 0 && /certificate verify failed/i.test(b.erro), 'nome trocado, sslmode=verify-full: recusa o certificado', b.erro || `conectou em: ${b.saida}`)
    apontar('real')
    const c = psql(FULL)
    r.item(c.saida === 'real', 'nome certo, sslmode=verify-full: conecta no banco verdadeiro', c.erro || `respondeu: ${c.saida}`)
  } finally {
    apontar('real')
  }
  console.log('\nCom o tutor: os dois achados do testssl, a lista do CT e a sua string de produção com verify-full.')
  return r.fechar()
}
