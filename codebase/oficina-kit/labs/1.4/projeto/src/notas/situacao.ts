import type {Nota} from "../tipos.ts";

const NOTA_MINIMA = 7;

export function ultimaNota(notas: Nota[]) {
	return notas[notas.length - 1].valor;
}

export function situacao(nota: number) {
	return nota > NOTA_MINIMA ? "aprovado" : "em recuperação";
}
