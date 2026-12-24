create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  local_id text not null check (char_length(btrim(local_id)) > 0),
  name text not null check (char_length(btrim(name)) > 0),
  amount bigint not null check (amount > 0),
  date date not null,
  category text not null default 'Lainnya'
    check (category in ('Makan', 'Transport', 'Belanja', 'Tagihan', 'Lainnya')),
  constraint expenses_user_id_local_id_key unique (user_id, local_id)
);

create index if not exists expenses_user_date_idx
  on public.expenses (user_id, date desc);

alter table public.expenses enable row level security;

grant select, insert, update, delete on public.expenses to authenticated;

drop policy if exists expenses_select_own on public.expenses;
create policy expenses_select_own
  on public.expenses
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists expenses_insert_own on public.expenses;
create policy expenses_insert_own
  on public.expenses
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists expenses_update_own on public.expenses;
create policy expenses_update_own
  on public.expenses
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists expenses_delete_own on public.expenses;
create policy expenses_delete_own
  on public.expenses
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
