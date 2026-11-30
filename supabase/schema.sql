-- =============================================================================
-- Streetmob: estrutura do banco (Supabase)
-- Como usar: Supabase > SQL Editor > New query > cole TUDO e clique em Run.
-- Pode rodar de novo sem problema (não apaga dados).
-- =============================================================================

-- ---------- Tabelas ----------------------------------------------------------

create table if not exists public.produtos (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nome                text not null check (length(trim(nome)) > 0),
  categoria           text not null check (categoria in ('bicicleta', 'scooter', 'motinha')),
  marca               text,
  preco               numeric(10, 2) check (preco is null or preco >= 0),
  preco_promocional   numeric(10, 2) check (preco_promocional is null or preco_promocional >= 0),
  descricao           text,
  fotos               text[] not null default '{}',
  destaque            boolean not null default false,
  status              text not null default 'disponivel'
                      check (status in ('disponivel', 'vendido', 'sob_encomenda')),
  cores               text[],
  potencia_w          integer check (potencia_w is null or potencia_w >= 0),
  autonomia_km        integer check (autonomia_km is null or autonomia_km >= 0),
  velocidade_max_kmh  integer check (velocidade_max_kmh is null or velocidade_max_kmh >= 0),
  bateria             text,
  tempo_recarga_h     numeric(4, 1) check (tempo_recarga_h is null or tempo_recarga_h >= 0),
  peso_kg             numeric(5, 1) check (peso_kg is null or peso_kg >= 0),
  aro                 text,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create index if not exists produtos_criado_em_idx on public.produtos (criado_em desc);

create table if not exists public.banners (
  id          uuid primary key default gen_random_uuid(),
  imagem_url  text not null,
  titulo      text not null check (length(trim(titulo)) > 0),
  subtitulo   text,
  link        text,
  ordem       integer not null default 0,
  ativo       boolean not null default true,
  criado_em   timestamptz not null default now()
);

-- Atualiza "atualizado_em" a cada alteração de produto
create or replace function public.set_atualizado_em()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists produtos_atualizado_em on public.produtos;
create trigger produtos_atualizado_em
  before update on public.produtos
  for each row execute function public.set_atualizado_em();

-- ---------- Segurança (RLS) --------------------------------------------------
-- Qualquer pessoa LÊ o catálogo (o site é público).
-- Só ESCREVE quem tem app_metadata.role = 'admin' (definido no passo final).
-- app_metadata não pode ser alterado pelo próprio usuário (user_metadata pode).

alter table public.produtos enable row level security;
alter table public.banners  enable row level security;

grant select on public.produtos, public.banners to anon, authenticated;
grant insert, update, delete on public.produtos, public.banners to authenticated;

drop policy if exists "Catálogo: leitura pública" on public.produtos;
create policy "Catálogo: leitura pública"
  on public.produtos for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin: cria produtos" on public.produtos;
create policy "Admin: cria produtos"
  on public.produtos for insert
  to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin: edita produtos" on public.produtos;
create policy "Admin: edita produtos"
  on public.produtos for update
  to authenticated
  using      ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin: apaga produtos" on public.produtos;
create policy "Admin: apaga produtos"
  on public.produtos for delete
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Banners: público vê só os ativos; admin vê e altera todos
drop policy if exists "Banners: leitura" on public.banners;
create policy "Banners: leitura"
  on public.banners for select
  to anon, authenticated
  using (ativo or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin: cria banners" on public.banners;
create policy "Admin: cria banners"
  on public.banners for insert
  to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin: edita banners" on public.banners;
create policy "Admin: edita banners"
  on public.banners for update
  to authenticated
  using      ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin: apaga banners" on public.banners;
create policy "Admin: apaga banners"
  on public.banners for delete
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ---------- Fotos (Storage) --------------------------------------------------
-- Bucket público "produtos": qualquer um vê as fotos; só admin envia/troca/apaga.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Fotos: admin envia" on storage.objects;
create policy "Fotos: admin envia"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'produtos' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Fotos: admin lê" on storage.objects;
create policy "Fotos: admin lê"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'produtos' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Fotos: admin troca" on storage.objects;
create policy "Fotos: admin troca"
  on storage.objects for update
  to authenticated
  using      (bucket_id = 'produtos' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'produtos' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Fotos: admin apaga" on storage.objects;
create policy "Fotos: admin apaga"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'produtos' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- =============================================================================
-- PASSO FINAL (rode separado, depois de criar o usuário em
-- Authentication > Users > Add user > Create new user, marcando "Auto Confirm"):
--
--   update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--   where email = 'EMAIL-DO-DONO@exemplo.com';
--
-- Para tirar o acesso de alguém: troque || '{"role":"admin"}' por - 'role'.
-- O acesso novo vale a partir do próximo login.
-- =============================================================================
