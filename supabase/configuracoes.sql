-- Streetmob: execute no SQL Editor do Supabase DEPOIS de schema.sql.
-- Mantém configurações institucionais persistentes e editáveis exclusivamente por admin.
create table if not exists public.configuracoes_loja (
  id integer primary key check (id = 1),
  dados jsonb not null check (jsonb_typeof(dados) = 'object'),
  atualizado_em timestamptz not null default now()
);
alter table public.configuracoes_loja enable row level security;
grant select on public.configuracoes_loja to anon, authenticated;
grant insert, update on public.configuracoes_loja to authenticated;
drop policy if exists "Configurações: leitura pública" on public.configuracoes_loja;
create policy "Configurações: leitura pública" on public.configuracoes_loja for select to anon, authenticated using (true);
drop policy if exists "Configurações: admin cria" on public.configuracoes_loja;
create policy "Configurações: admin cria" on public.configuracoes_loja for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Configurações: admin atualiza" on public.configuracoes_loja;
create policy "Configurações: admin atualiza" on public.configuracoes_loja for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
-- Não existe permissão DELETE para configurações.
