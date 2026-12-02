create table if not exists public.niche_selector_events (
  id bigint generated always as identity primary key,
  event text not null check (event in ('filter', 'open')),
  idea_slug text,
  created_at timestamptz not null default now(),
  check ((event = 'open') = (idea_slug is not null))
);

alter table public.niche_selector_events enable row level security;
