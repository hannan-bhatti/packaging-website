create table public.foldline_enquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','quoted','won','closed')),
  name text not null check (char_length(name) between 2 and 80),
  company text check (char_length(company) <= 120),
  phone text not null check (char_length(phone) between 7 and 24),
  city text check (char_length(city) <= 80),
  product text not null check (char_length(product) <= 60),
  length_mm int not null check (length_mm between 50 and 3000),
  width_mm int not null check (width_mm between 50 and 3000),
  height_mm int not null check (height_mm between 20 and 3000),
  ply int not null check (ply in (3,5,7)),
  quantity int not null check (quantity between 1 and 10000000),
  colours int not null default 1 check (colours between 0 and 4),
  notes text check (char_length(notes) <= 1000)
);
alter table public.foldline_enquiries enable row level security;

-- Visitors may add a request and nothing else. They can never read the list.
revoke all on public.foldline_enquiries from anon, authenticated;
grant insert (name, company, phone, city, product, length_mm, width_mm, height_mm, ply, quantity, colours, notes)
  on public.foldline_enquiries to anon, authenticated;
grant select on public.foldline_enquiries to authenticated;
grant update (status) on public.foldline_enquiries to authenticated;

create policy "anyone can send a request" on public.foldline_enquiries
  for insert to anon, authenticated with check (status = 'new');

-- Only an account marked as Foldline admin (set by hand in the database) can read or update.
create policy "admin reads" on public.foldline_enquiries for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'foldline_admin') = 'true');
create policy "admin updates status" on public.foldline_enquiries for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'foldline_admin') = 'true')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'foldline_admin') = 'true');

create index foldline_enquiries_created_idx on public.foldline_enquiries (created_at desc);

-- Stops a bot from filling the free database: at most 40 requests an hour in total.
create schema if not exists private;
create function private.foldline_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.foldline_enquiries where created_at > now() - interval '1 hour') >= 40 then
    raise exception 'Too many requests. Please try again later.' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function private.foldline_rate_limit() from public;
create trigger foldline_rate_limit before insert on public.foldline_enquiries
  for each row execute function private.foldline_rate_limit();

-- Called once a day so the free database does not go to sleep.
create function public.foldline_ping() returns timestamptz
language sql stable set search_path = '' as $$ select now() $$;
