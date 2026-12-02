create table if not exists public.clicks (
  id bigint generated always as identity primary key,
  product_slug text not null,
  idea_slug text,
  referrer_path text,
  country text,
  is_affiliate boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists clicks_product_created_idx on public.clicks (product_slug, created_at desc);
alter table public.clicks enable row level security;
