create table public.pacientes (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id),
  nome text not null,
  telefone text not null
);
create table public.agendamentos (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id),
  paciente_id uuid not null references public.pacientes (id),
  servico text not null,
  inicio timestamptz not null,
  situacao text not null default 'marcado'
);
alter table public.pacientes enable row level security;
alter table public.agendamentos enable row level security;
create policy "pacientes da minha clínica" on public.pacientes for all to authenticated
  using (clinica_id in (select clinica_id from public.membros where usuario_id = (select auth.uid())));
create policy "agenda da minha clínica" on public.agendamentos for all to authenticated
  using (clinica_id in (select clinica_id from public.membros where usuario_id = (select auth.uid())));
