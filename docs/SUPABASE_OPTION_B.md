# Option B : Supabase (Google + Storage + table analyse)

À exécuter **une seule fois** dans le **Dashboard Supabase** (SQL Editor) et dans **Authentication → URL Configuration**.

---

## 1. Activer Google dans Supabase

1. **Supabase Dashboard** → **Authentication** → **Providers** → **Google** → activer.
2. Créer un projet / des identifiants dans [Google Cloud Console](https://console.cloud.google.com/) (OAuth 2.0 Client ID pour type "Application Web" et éventuellement Android).
3. Renseigner **Client ID** et **Client Secret** dans Supabase (Google provider).

---

## 2. Redirect URL pour l’app

Dans **Authentication** → **URL Configuration** → **Redirect URLs**, ajouter :

- En dev Expo : `xenoscan://auth/callback` (ou `exp://...` si tu utilises le scheme Expo).
- En prod : `xenoscan://auth/callback`.

(Le scheme vient de `app.json` → `expo.scheme`.)

---

## 3. Table `analyse` (cloud)

Coller et exécuter dans **SQL Editor** :

```sql
-- Table des analyses (cloud, liée à auth.users)
CREATE TABLE IF NOT EXISTS public.analyse (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  guid TEXT NOT NULL,
  name TEXT NOT NULL,
  uri TEXT,
  json TEXT,
  favorite BOOLEAN DEFAULT false,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, name)
);

-- Index pour les requêtes par user
CREATE INDEX IF NOT EXISTS idx_analyse_user_id ON public.analyse(user_id);
CREATE INDEX IF NOT EXISTS idx_analyse_created_at ON public.analyse(created_at DESC);

-- RLS : chaque user ne voit que ses lignes
ALTER TABLE public.analyse ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own analyses" ON public.analyse;
CREATE POLICY "Users can read own analyses" ON public.analyse
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own analyses" ON public.analyse;
CREATE POLICY "Users can insert own analyses" ON public.analyse
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own analyses" ON public.analyse;
CREATE POLICY "Users can update own analyses" ON public.analyse
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own analyses" ON public.analyse;
CREATE POLICY "Users can delete own analyses" ON public.analyse
  FOR DELETE USING (auth.uid() = user_id);
```

---

## 4. Storage : bucket `car-photos`

1. **Storage** → **New bucket** → nom : `car-photos` → **Public** (lecture publique pour afficher les images), créer.
2. Puis dans **Storage** → **Policies** pour le bucket `car-photos`, ajouter les politiques suivantes (ou équivalent en SQL) :

- **INSERT** : `(bucket_id = 'car-photos' AND (storage.foldername(name))[1] = auth.uid()::text)`
- **SELECT** : `bucket_id = 'car-photos'` (lecture publique si le bucket est public).
- **UPDATE / DELETE** : `(bucket_id = 'car-photos' AND (storage.foldername(name))[1] = auth.uid()::text)`

Si tu préfères tout en SQL (Storage RLS), dans **SQL Editor** :

```sql
-- Politique : l'utilisateur ne peut uploader que dans son dossier {user_id}/
CREATE POLICY "Users can upload own car photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'car-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Lecture : tout le monde peut lire (bucket public)
CREATE POLICY "Public read car photos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'car-photos');

-- Suppression : uniquement son dossier
CREATE POLICY "Users can delete own car photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'car-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

(Si le bucket n’existe pas encore, le créer d’abord dans l’UI Storage, puis appliquer ces policies.)

---

Après ça, l’app peut utiliser la connexion Google, enregistrer les photos dans `car-photos/{user_id}/{guid}.webp` et les analyses dans `public.analyse` liées à `user_id`.
