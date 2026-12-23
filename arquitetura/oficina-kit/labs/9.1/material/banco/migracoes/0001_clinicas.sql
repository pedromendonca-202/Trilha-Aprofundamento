create table public.clinicas (
  id uuid primary key default gen_random_uuid(),
  nome text not null
);
create table public.membros (
  clinica_id uuid not null references public.clinicas (id),
  usuario_id uuid not null,
  primary key (clinica_id, usuario_id)
);
alter table public.clinicas enable row level security;
alter table public.membros enable row level security;
create policy "vejo os meus vínculos" on public.membros for select to authenticated using (usuario_id = (select auth.uid()));
create policy "vejo a minha clínica" on public.clinicas for select to authenticated
  using (id in (select clinica_id from public.membros where usuario_id = (select auth.uid())));
