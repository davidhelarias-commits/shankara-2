-- SHANKARA schema. Run once in Supabase → SQL Editor.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null check (char_length(first_name) between 1 and 40),
  birth_date date not null check (birth_date <= current_date - interval '18 years'),  -- age gate enforced in the database
  hometown text not null check (char_length(hometown) between 1 and 80),       -- hometown only, never coordinates
  avatar_path text not null,                                                    -- profile photo (storage path)
  photos jsonb not null check (jsonb_typeof(photos) = 'array' and jsonb_array_length(photos) between 3 and 6), -- [{path, caption}]
  verification_status text not null default 'pending' check (verification_status in ('pending','approved','rejected')),
  verification_note text,
  bio text not null default '' check (char_length(bio) <= 300),
  hobbies text[] not null default '{}',
  prompts jsonb not null default '[]',
  preference text not null default 'Coffee chats',
  is_private boolean not null default true,                                    -- private by default
  role text not null default 'user' check (role in ('user','moderator')),
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

-- Student proof. Private: only the owner and moderators can read it. Never exposed to other members.
create table public.verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  doc_type text not null check (doc_type in ('Student ID card','Mark sheet','Fee payment slip')),
  file_path text not null,
  created_at timestamptz not null default now()
);

create table public.likes (
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (from_id, to_id), check (from_id <> to_id)
);

create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id), check (blocker_id <> blocked_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index on public.messages (sender_id, recipient_id, created_at);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);

-- Helper functions (security definer so policies can call them without recursion)
create function public.is_blocked(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from blocks where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a))
$$;

create function public.is_match(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from likes x join likes y on x.from_id = y.to_id and x.to_id = y.from_id
                 where x.from_id = a and x.to_id = b)
$$;

create function public.is_moderator() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'moderator' and not suspended)
$$;

create function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and not suspended and verification_status = 'approved')
$$;

-- Members register an uploaded document; status goes back to pending unless already approved.
create function public.submit_verification(doc_type text, file_path text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if split_part(file_path, '/', 1) <> auth.uid()::text then raise exception 'Invalid file'; end if;
  insert into verifications (user_id, doc_type, file_path) values (auth.uid(), doc_type, file_path);
  update profiles set verification_status = 'pending', verification_note = null
    where id = auth.uid() and verification_status <> 'approved';
end $$;

create function public.review_verification(target uuid, approve boolean, note text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_moderator() then raise exception 'Not allowed'; end if;
  update profiles set verification_status = case when approve then 'approved' else 'rejected' end,
                      verification_note = nullif(note, '') where id = target;
end $$;

create function public.moderate_user(target uuid, do_suspend boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_moderator() then raise exception 'Not allowed'; end if;
  update profiles set suspended = do_suspend where id = target;
end $$;

-- What other members can see: no birth date, no email, age only.
-- Private profiles appear only to people you have mutually connected with.
create view public.member_cards as
select p.id, p.first_name, date_part('year', age(p.birth_date))::int as age,
       p.hometown, p.avatar_path, p.photos, p.bio, p.hobbies, p.prompts, p.preference
from public.profiles p
where public.is_active()                      -- viewer must be verified too
  and p.suspended = false
  and p.verification_status = 'approved'
  and p.id <> auth.uid()
  and not public.is_blocked(auth.uid(), p.id)
  and (p.is_private = false or public.is_match(auth.uid(), p.id));

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.blocks enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.verifications enable row level security;

create policy "own or moderator reads profile" on public.profiles for select using (id = auth.uid() or public.is_moderator());
create policy "create own profile" on public.profiles for insert with check (id = auth.uid());
create policy "update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "read own likes" on public.likes for select using (from_id = auth.uid() or to_id = auth.uid());
create policy "send like" on public.likes for insert with check (from_id = auth.uid() and public.is_active() and not public.is_blocked(from_id, to_id));
create policy "withdraw like" on public.likes for delete using (from_id = auth.uid());

create policy "read own blocks" on public.blocks for select using (blocker_id = auth.uid());
create policy "block" on public.blocks for insert with check (blocker_id = auth.uid());
create policy "unblock" on public.blocks for delete using (blocker_id = auth.uid());

create policy "read own messages" on public.messages for select using (sender_id = auth.uid() or recipient_id = auth.uid());
create policy "send message to a match" on public.messages for insert
  with check (sender_id = auth.uid() and public.is_active() and public.is_match(sender_id, recipient_id) and not public.is_blocked(sender_id, recipient_id));

create policy "own or moderator reads verification" on public.verifications for select using (user_id = auth.uid() or public.is_moderator());

create policy "file report" on public.reports for insert with check (reporter_id = auth.uid());
create policy "moderators read reports" on public.reports for select using (public.is_moderator());
create policy "moderators update reports" on public.reports for update using (public.is_moderator());

-- Column-level privileges: members cannot grant themselves moderator or un-suspend, or change birth date.
revoke all on all tables in schema public from anon;
revoke insert, update on public.profiles from authenticated;
grant insert (id, first_name, birth_date, hometown, bio, hobbies, prompts, preference, is_private, avatar_path, photos) on public.profiles to authenticated;
grant update (first_name, hometown, bio, hobbies, prompts, preference, is_private, avatar_path, photos) on public.profiles to authenticated;
revoke update on public.reports from authenticated;
grant update (status) on public.reports to authenticated;
grant select on public.member_cards to authenticated;
revoke insert, update, delete on public.verifications from authenticated;   -- only via submit_verification()
grant select on public.verifications to authenticated;
grant execute on function public.submit_verification(text, text), public.review_verification(uuid, boolean, text) to authenticated;

-- Storage: two PRIVATE buckets (photos are served with short-lived signed links).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('profile-photos', 'profile-photos', false, 5242880, array['image/jpeg','image/png','image/webp']),
  ('verification-docs', 'verification-docs', false, 8388608, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;

create policy "signed-in members read photos" on storage.objects for select to authenticated
  using (bucket_id = 'profile-photos');
create policy "upload own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "upload own verification doc" on storage.objects for insert to authenticated
  with check (bucket_id = 'verification-docs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owner or moderator reads verification doc" on storage.objects for select to authenticated
  using (bucket_id = 'verification-docs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_moderator()));

-- Explicit table access for signed-in members. Newer Supabase projects no longer grant this automatically,
-- which shows up as "permission denied for table ..." in the app. Row Level Security still limits which rows each member can touch.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, delete on public.likes to authenticated;
grant select, insert, delete on public.blocks to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert on public.reports to authenticated;
grant select on public.verifications to authenticated;
grant select on public.member_cards to authenticated;
grant execute on function public.is_blocked(uuid, uuid), public.is_match(uuid, uuid), public.is_moderator(), public.is_active(),
  public.moderate_user(uuid, boolean), public.submit_verification(text, text), public.review_verification(uuid, boolean, text) to authenticated;
