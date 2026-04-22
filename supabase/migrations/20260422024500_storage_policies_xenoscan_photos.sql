-- Policies for app bucket: xenoscan-photos
-- Keep legacy car-photos policies untouched for backward compatibility.

drop policy if exists "Users can upload own xenoscan photos" on storage.objects;
create policy "Users can upload own xenoscan photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'xenoscan-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Public can view xenoscan photos" on storage.objects;
create policy "Public can view xenoscan photos"
  on storage.objects
  for select
  to public
  using (bucket_id = 'xenoscan-photos');

drop policy if exists "Users can update own xenoscan photos" on storage.objects;
create policy "Users can update own xenoscan photos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'xenoscan-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'xenoscan-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own xenoscan photos" on storage.objects;
create policy "Users can delete own xenoscan photos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'xenoscan-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
