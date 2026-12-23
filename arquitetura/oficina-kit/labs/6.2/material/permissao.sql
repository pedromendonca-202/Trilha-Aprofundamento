-- É este que você muda (1 de 2).

-- Os "crachás" de uma pessoa: ela mesma e os grupos de que é membro. Já funciona.
create or replace function crachas(p_tenant text, p_usuario text) returns setof text
language sql stable as $$
  with recursive meus(sujeito) as (
    select 'usuario:' || p_usuario
    union
    select t.objeto || '#membro'
    from meus m join tuplas t on t.tenant_id = p_tenant and t.relacao = 'membro' and t.sujeito = m.sujeito
  )
  select sujeito from meus;
$$;

-- "Esta pessoa pode ver este documento?"
-- Hoje só enxerga a tupla que aponta direto para o documento. Falta subir pelas pastas.
create or replace function pode_ver(p_tenant text, p_usuario text, p_documento text) returns boolean
language sql stable as $$
  select exists (
    select 1
    from documentos d
    join tuplas t on t.tenant_id = p_tenant and t.objeto = 'documento:' || d.id and t.relacao = 'leitor'
    where d.id = p_documento and d.tenant_id = p_tenant
      and t.sujeito in (select crachas(p_tenant, p_usuario))
  );
$$;

-- "Quais documentos esta pessoa pode ver?"
-- Ainda não existe. A busca vai precisar dela. O mesmo mapa, andado ao contrário: da permissão para os documentos.
create or replace function documentos_visiveis(p_tenant text, p_usuario text) returns setof text
language sql stable as $$
  select null::text where false;
$$;
