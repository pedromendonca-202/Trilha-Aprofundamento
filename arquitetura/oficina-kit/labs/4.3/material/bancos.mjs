// NÃO MEXA. Sobe dois Postgres de verdade na sua máquina: o primário, que grava, e uma réplica, que copia o primário e só lê.
// A réplica recebe tudo na hora e espera 2 segundos para aplicar. O atraso é de propósito: em produção ele muda sozinho.
import fs from 'node:fs'
import path from 'node:path'
import { iniciarPostgres } from '../../apoio/postgres.mjs'

const aqui = import.meta.dirname

export async function abrirBancos({ portas = [4439, 4438], pasta = path.join(aqui, '.dados') } = {}) {
  const [portaPrimario, portaReplica] = portas
  const casa = path.join(pasta, 'primario'), copia = path.join(pasta, 'replica')
  const primario = await iniciarPostgres({ pasta: casa, porta: portaPrimario, zerar: true, config: { wal_keep_size: '256MB' } })
  await primario.sql('create table agendamentos (id bigint generated always as identity primary key, cliente text not null)')
  await copiarPasta(primario, casa, copia)
  const replica = await iniciarPostgres({ pasta: copia, porta: portaReplica, config: { primary_conninfo: `host=127.0.0.1 port=${portaPrimario} user=postgres` } })
  const bancos = {
    primario, replica,
    async atraso(segundos) {
      await replica.sql(`alter system set recovery_min_apply_delay = '${Number(segundos)}s'`)
      await replica.sql('select pg_reload_conf()')
      await new Promise((ok) => setTimeout(ok, 300))
    },
    async parar() { await replica.parar(); await primario.parar() },
  }
  // Só começa quando a réplica já está acompanhando o primário.
  for (let i = 0; !(await primario.sql("select 1 from pg_stat_replication where state = 'streaming'")).length; i++) {
    if (i > 200) throw new Error(`a réplica não se ligou ao primário. Veja ${replica.registro}`)
    await new Promise((ok) => setTimeout(ok, 100))
  }
  await bancos.atraso(2)
  return bancos
}

// Uma réplica nasce de uma cópia dos arquivos do primário, tirada com ele de pé. O arquivo standby.signal diz "você é réplica".
async function copiarPasta(primario, de, para) {
  fs.rmSync(para, { recursive: true, force: true })
  const sessao = await primario.cliente()
  await sessao.query("select pg_backup_start('laboratorio', fast => true)")
  fs.cpSync(de, para, {
    recursive: true,
    filter: (arquivo) => {
      const [topo, dentro] = path.relative(de, arquivo).split(path.sep)
      return topo !== 'postmaster.pid' && !(topo === 'pg_wal' && dentro && dentro !== 'archive_status')
    },
  })
  const { rows: [{ labelfile }] } = await sessao.query('select labelfile from pg_backup_stop(false)')
  fs.writeFileSync(path.join(para, 'backup_label'), labelfile)
  fs.writeFileSync(path.join(para, 'standby.signal'), '')
  await sessao.end()
}
