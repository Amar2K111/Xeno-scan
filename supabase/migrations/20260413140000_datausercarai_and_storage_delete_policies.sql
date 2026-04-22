-- Run via `supabase db push` or paste in Dashboard → SQL Editor.
-- Fixes: DELETE on `datausercarai` returned 0 rows (missing/blocked RLS) and storage objects not removed.

-- 1) Table `datausercarai`: allow authenticated users to delete their own rows
ALTER TABLE public.datausercarai ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "datausercarai_delete_own" ON public.datausercarai;
CREATE POLICY "datausercarai_delete_own" ON public.datausercarai
  FOR DELETE
  TO authenticated
  USING (
    auth.uid()::text = trim(both from user_id::text)
    OR auth.uid() = user_id
  );

-- 2) Storage `car-photos`: allow authenticated users to delete objects under their user_id folder
-- (Skip if policy already exists; adjust names if you use different policies.)
DROP POLICY IF EXISTS "Users can delete own car photos" ON storage.objects;
CREATE POLICY "Users can delete own car photos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'car-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
