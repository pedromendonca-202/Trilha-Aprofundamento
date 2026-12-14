import assert from "node:assert/strict";
import { test } from "node:test";
import { situacao, ultimaNota } from "./situacao.ts";

test("vale a última nota lançada", () => {
	assert.equal(ultimaNota([{ matricula: "m1", valor: 4 }, { matricula: "m1", valor: 8 }]), 8);
});

test("com 7 está aprovado", () => {
	assert.equal(situacao(7), "aprovado");
});
