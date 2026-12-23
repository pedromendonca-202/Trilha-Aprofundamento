-- npx supabase db dump, rodado à mão em 20/03/2026
create table clinicas (id int primary key, nome text not null);
create table consultas (id int primary key, clinica_id int not null, paciente_id int not null, profissional text not null, inicio timestamptz not null, fim timestamptz not null);
insert into clinicas values (1, 'Clínica Girassol'), (2, 'Clínica Vila Nova');
insert into consultas values
  (1, 1, 1, 'Dra. Íris', '2026-03-23 12:00+00', '2026-03-23 12:30+00'),
  (2, 1, 2, 'Dra. Íris', '2026-03-23 13:00+00', '2026-03-23 13:30+00'),
  (3, 2, 3, 'Dr. Otto', '2026-03-24 12:00+00', '2026-03-24 12:30+00');
