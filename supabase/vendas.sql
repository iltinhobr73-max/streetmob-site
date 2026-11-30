-- =============================================================================
-- Streetmob: controle de vendas (faturamento por mês)
-- Como usar: Supabase > SQL Editor > New query > cole TUDO e clique em Run.
-- Pode rodar de novo sem problema (não apaga dados).
-- =============================================================================

create table if not exists public.vendas (
  id               uuid primary key default gen_random_uuid(),
  produto_id       uuid references public.produtos (id) on delete set null,
  produto_nome     text not null check (length(trim(produto_nome)) > 0),
  valor            numeric(10, 2) not null check (valor >= 0),
  data             date not null default current_date,
  forma_pagamento  text not null default 'pix'
                   check (forma_pagamento in ('pix', 'cartao', 'dinheiro', 'financiamento', 'outro')),
  observacao       text,
  criado_em        timestamptz not null default now()
);

create index if not exists vendas_data_idx on public.vendas (data desc);
create index if not exists vendas_produto_idx on public.vendas (produto_id);

-- PRIVADO: só administradores veem e alteram as vendas (o público não tem acesso).
alter table public.vendas enable row level security;

revoke all on public.vendas from anon;
grant select, insert, update, delete on public.vendas to authenticated;

drop policy if exists "Admin: vê vendas" on public.vendas;
create policy "Admin: vê vendas"
  on public.vendas for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin: registra vendas" on public.vendas;
create policy "Admin: registra vendas"
  on public.vendas for insert
  to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin: corrige vendas" on public.vendas;
create policy "Admin: corrige vendas"
  on public.vendas for update
  to authenticated
  using      ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin: apaga vendas" on public.vendas;
create policy "Admin: apaga vendas"
  on public.vendas for delete
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
