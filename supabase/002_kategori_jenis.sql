begin;

alter table public.expenses
  drop constraint if exists expenses_category_check;

alter table public.expenses
  add constraint expenses_category_check
  check (category in (
    'Makan',
    'Kebutuhan Dapur',
    'Kebutuhan Rumah',
    'Tagihan',
    'Pendidikan',
    'Kesehatan',
    'Transport',
    'Belanja',
    'Lainnya'
  ));

alter table public.expenses
  add column if not exists jenis text not null default 'Tidak rutin'
  check (jenis in ('Rutin', 'Tidak rutin'));

commit;
