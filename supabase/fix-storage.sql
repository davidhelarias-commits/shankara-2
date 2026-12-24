-- Safe to run more than once. Re-creates the photo/document storage buckets and their access rules.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('profile-photos', 'profile-photos', false, 5242880, array['image/jpeg','image/png','image/webp']),
  ('verification-docs', 'verification-docs', false, 8388608, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;

drop policy if exists "signed-in members read photos" on storage.objects;
create policy "signed-in members read photos" on storage.objects for select to authenticated using (bucket_id = 'profile-photos');
drop policy if exists "upload own photos" on storage.objects;
create policy "upload own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "delete own photos" on storage.objects;
create policy "delete own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "upload own verification doc" on storage.objects;
create policy "upload own verification doc" on storage.objects for insert to authenticated
  with check (bucket_id = 'verification-docs' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "owner or moderator reads verification doc" on storage.objects;
create policy "owner or moderator reads verification doc" on storage.objects for select to authenticated
  using (bucket_id = 'verification-docs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_moderator()));
