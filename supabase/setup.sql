-- Run once in the SQL editor of the intended Supabase project.
create table if not exists public.christmas_gifts (
  id text primary key,
  code text not null unique,
  created_at timestamptz not null default now()
);
create table if not exists public.christmas_responses (
  id uuid primary key default gen_random_uuid(),
  gift_id text not null references public.christmas_gifts(id),
  participation_id uuid not null unique,
  completed_at timestamptz not null default now(),
  reaction text check (reaction in ('heart', 'star')),
  reacted_at timestamptz
);
insert into public.christmas_gifts(id,code) values
 ('hope','HOPE'),('joy','JOY'),('warmth','LOVE'),('wish','STAR'),('wonder','PAWS')
on conflict (id) do update set code = excluded.code;
alter table public.christmas_gifts enable row level security;
alter table public.christmas_responses enable row level security;
revoke all on public.christmas_gifts, public.christmas_responses from anon, authenticated;

create or replace function public.christmas_complete(p_gift text, p_participation uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
 if not exists (select 1 from christmas_gifts where id = p_gift) or p_participation is null then
   raise exception 'Invalid participation';
 end if;
 insert into christmas_responses(gift_id, participation_id) values (p_gift, p_participation)
 on conflict (participation_id) do nothing;
 if not exists (select 1 from christmas_responses where participation_id = p_participation and gift_id = p_gift) then
   raise exception 'Participation does not match gift';
 end if;
end $$;
create or replace function public.christmas_react(p_participation uuid, p_reaction text)
returns void language plpgsql security definer set search_path = public as $$
begin
 if p_reaction is null or p_reaction not in ('heart','star') or p_participation is null then raise exception 'Invalid reaction'; end if;
 update christmas_responses set reaction = p_reaction, reacted_at = now()
 where participation_id = p_participation and reaction is null;
 if not found and not exists (select 1 from christmas_responses where participation_id = p_participation and reaction = p_reaction) then
   raise exception 'Participation not found or already reacted';
 end if;
end $$;
create or replace function public.christmas_board()
returns jsonb language sql stable security definer set search_path = public as $$
 select jsonb_build_object(
   'moments', (select count(*) from christmas_responses),
   'hearts', (select count(*) from christmas_responses where reaction = 'heart'),
   'stars', (select count(*) from christmas_responses where reaction = 'star'),
   'activity', coalesce((select jsonb_agg(row_to_json(a)) from
     (select gift_id, completed_at, reaction from christmas_responses order by completed_at desc limit 12) a), '[]'::jsonb)
 );
$$;
revoke all on function public.christmas_complete(text,uuid), public.christmas_react(uuid,text), public.christmas_board() from public;
grant execute on function public.christmas_complete(text,uuid), public.christmas_react(uuid,text), public.christmas_board() to anon, authenticated;
