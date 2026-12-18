-- My posts, and the one caption each photo shows. Run this once in the Supabase SQL Editor,
-- after schema.sql and photo-booth.sql.
--
-- user_id stays unreadable through the API. These functions run as the database owner,
-- but only ever return or change rows that belong to whoever is calling them.

-- The caption the person who dropped the photo chose to show on the wall.
-- Empty until they pick; the wall falls back to the first caption (position 1).
alter table public.generations
  add column picked_caption_id bigint references public.captions (id) on delete set null;

grant select (picked_caption_id) on public.generations to anon, authenticated;

-- Your own confessions, newest first.
create function public.my_confessions()
returns table (id bigint, created_at timestamptz, body text, mood text, same_count int)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.created_at, c.body, c.mood, c.same_count
  from public.confessions c
  where c.user_id = (select auth.uid())
  order by c.created_at desc;
$$;

-- The ids of your own photo drops. The app reads the drops themselves through the normal API.
create function public.my_drop_ids()
returns setof bigint
language sql
stable
security definer
set search_path = ''
as $$
  select g.id
  from public.generations g
  where g.user_id = (select auth.uid())
  order by g.created_at desc;
$$;

-- Choose which of your drop's three captions shows on the wall.
create function public.pick_caption(drop_id bigint, caption_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.generations g
  set picked_caption_id = pick_caption.caption_id
  where g.id = pick_caption.drop_id
    and g.user_id = (select auth.uid())
    and exists (
      select 1 from public.captions c
      where c.id = pick_caption.caption_id and c.generation_id = pick_caption.drop_id
    );
  if not found then
    raise exception 'You can only pick a caption on your own drop.';
  end if;
end;
$$;

revoke execute on function public.my_confessions() from public, anon;
revoke execute on function public.my_drop_ids() from public, anon;
revoke execute on function public.pick_caption(bigint, bigint) from public, anon;
grant execute on function public.my_confessions() to authenticated;
grant execute on function public.my_drop_ids() to authenticated;
grant execute on function public.pick_caption(bigint, bigint) to authenticated;
