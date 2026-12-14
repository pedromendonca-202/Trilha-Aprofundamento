CREATE TABLE matriculas (
  id INTEGER PRIMARY KEY,
  aluno_id INTEGER NOT NULL REFERENCES alunos(id),
  turma TEXT NOT NULL
);

CREATE TABLE notas (
  id INTEGER PRIMARY KEY,
  matricula_id INTEGER NOT NULL REFERENCES matriculas(id),
  valor REAL NOT NULL
);
