import type { Evento } from '../tipos.ts'

// Resume os eventos de um aluno: quantas aulas ele concluiu e quantas vezes pausou.
export function contarEventos(eventos : Evento[]) {
    let concluidas = 0
    let pausas = 0
    for (const evento of eventos) {
        switch (evento.tipo) {
            case 'aula_pausada':
                pausas += 1
            case 'aula_concluida':
                concluidas += 1
                break
            case 'aula_aberta':
                break
        }
    }
    return { concluidas, pausas }
}
