begin;

alter table public.expenses
  add column if not exists subcategory text;

create table if not exists public.incomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  local_id text not null,
  name text not null check (char_length(btrim(name)) > 0),
  amount bigint not null check (amount > 0),
  deduction bigint not null default 0
    check (deduction >= 0 and deduction <= amount),
  date date not null,
  category text not null
    check (category in ('Gaji', 'Pemberian', 'Lainnya')),
  subcategory text not null,
  constraint incomes_user_id_local_id_key unique (user_id, local_id)
);

alter table public.incomes enable row level security;

revoke all privileges on table public.incomes from anon;
revoke all privileges on table public.incomes from authenticated;
grant select, insert, update, delete on table public.incomes to authenticated;

create policy incomes_select_own
  on public.incomes
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy incomes_insert_own
  on public.incomes
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy incomes_update_own
  on public.incomes
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy incomes_delete_own
  on public.incomes
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

commit;
