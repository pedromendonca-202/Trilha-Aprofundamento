-- Não mexa. A rede Bem Viver, e a Clínica Aurora como vizinha no mesmo banco.
insert into documentos (id, tenant_id, titulo, criado_em) values
  ('manual-da-rede',   'bem-viver', 'Manual da rede',            '2026-01-10'),
  ('aluguel-centro',   'bem-viver', 'Contrato de aluguel',       '2026-02-03'),
  ('laudo-ana',        'bem-viver', 'Laudo de Ana',              '2026-03-04'),
  ('laudo-bruno',      'bem-viver', 'Laudo de Bruno',            '2026-03-05'),
  ('laudo-aurora-1',   'aurora',    'Laudo da Clínica Aurora',   '2026-12-20');
insert into documentos
  select 'laudo-norte-' || n, 'bem-viver', 'Laudo da unidade Norte ' || n, date '2026-11-01' + n from generate_series(1, 20) n;

insert into tuplas (tenant_id, objeto, relacao, sujeito) values
  -- as pastas: rede > unidade Centro > laudos do Centro, e rede > unidade Norte
  ('bem-viver', 'pasta:centro',             'pai',    'pasta:rede'),
  ('bem-viver', 'pasta:norte',              'pai',    'pasta:rede'),
  ('bem-viver', 'pasta:laudos-centro',      'pai',    'pasta:centro'),
  ('bem-viver', 'documento:manual-da-rede', 'pai',    'pasta:rede'),
  ('bem-viver', 'documento:aluguel-centro', 'pai',    'pasta:centro'),
  ('bem-viver', 'documento:laudo-ana',      'pai',    'pasta:laudos-centro'),
  ('bem-viver', 'documento:laudo-bruno',    'pai',    'pasta:laudos-centro'),
  -- quem está em qual grupo
  ('bem-viver', 'grupo:direcao',            'membro', 'usuario:gabi'),
  ('bem-viver', 'grupo:equipe-centro',      'membro', 'usuario:nina'),
  ('bem-viver', 'grupo:equipe-norte',       'membro', 'usuario:caio'),
  -- quem lê o quê
  ('bem-viver', 'pasta:rede',               'leitor', 'grupo:direcao#membro'),
  ('bem-viver', 'pasta:centro',             'leitor', 'grupo:equipe-centro#membro'),
  ('bem-viver', 'pasta:norte',              'leitor', 'grupo:equipe-norte#membro'),
  -- o contador é de fora, e recebeu um documento só
  ('bem-viver', 'documento:aluguel-centro', 'leitor', 'usuario:teo'),
  ('aurora',    'documento:laudo-aurora-1', 'leitor', 'usuario:iris');
insert into tuplas
  select 'bem-viver', 'documento:laudo-norte-' || n, 'pai', 'pasta:norte' from generate_series(1, 20) n;
