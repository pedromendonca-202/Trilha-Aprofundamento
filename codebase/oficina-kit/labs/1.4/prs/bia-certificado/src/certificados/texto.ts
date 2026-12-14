import type {Aluno} from "../tipos.ts"
export function textoDoCertificado( aluno:Aluno,curso:string ){
      return `Certificamos que ${aluno.nome} concluiu ${curso}.` }
