import * as FileSystem from 'expo-file-system/legacy';
import { supabase } from './supabase';

const BUCKET = 'xenoscan-photos';
const LEGACY_BUCKET = 'car-photos';
const ANALYSES_TABLE_CANDIDATES = ["analyse", "datausercarai"];
let analysesTableCache = null;

async function getAnalysesTableName() {
  if (analysesTableCache) {
    const { error } = await supabase
      .from(analysesTableCache)
      .select("id", { head: true, count: "exact" })
      .limit(1);
    // Cached table can become stale between environments/projects.
    if (!error) return analysesTableCache;
    if (error?.code !== "PGRST205") {
      throw error;
    }
    analysesTableCache = null;
  }

  for (const table of ANALYSES_TABLE_CANDIDATES) {
    const { error } = await supabase.from(table).select("id", { head: true, count: "exact" }).limit(1);
    if (!error) {
      analysesTableCache = table;
      return table;
    }
  }

  throw new Error(
    "Supabase table not found: expected one of `datausercarai` or `analyse`."
  );
}

/** Alignement avec la colonne uuid / text côté Postgres (casse, espaces) */
export function normalizeUserId(userId) {
  return String(userId ?? "").trim();
}

export function normalizeAnalyseGuid(guid) {
  return String(guid ?? "").trim();
}

function storageObjectPathFromPublicUrl(uri, fallbackPath) {
  if (!uri) return fallbackPath;
  const raw = String(uri).split("?")[0];
  const m = raw.match(/\/object\/public\/(?:xenoscan-photos|car-photos)\/(.+)$/);
  if (m?.[1]) return decodeURIComponent(m[1]);
  return fallbackPath;
}

function storagePathFromPublicUrl(uri) {
  if (!uri) return null;
  const raw = String(uri).split("?")[0];
  const m = raw.match(/\/object\/public\/(?:xenoscan-photos|car-photos)\/(.+)$/);
  if (!m?.[1]) return null;
  return decodeURIComponent(m[1]);
}

/** Paths to try when removing storage (URL may differ from actual extension on disk). */
function storagePathsToRemove(uid, guid, snapshotUri) {
  const paths = new Set();
  const fromUrl = snapshotUri ? storageObjectPathFromPublicUrl(snapshotUri, null) : null;
  if (fromUrl) paths.add(fromUrl);
  const g = normalizeAnalyseGuid(guid);
  const u = normalizeUserId(uid);
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    paths.add(`${u}/${g}.${ext}`);
  }
  return [...paths];
}

/**
 * Upload une image locale vers Storage : xenoscan-photos/{userId}/{guid}.webp
 * @returns {Promise<string>} URL publique de l'image
 */
export async function uploadCarPhoto(userId, guid, localUri) {
  const uid = normalizeUserId(userId);
  const g = normalizeAnalyseGuid(guid);
  const ext = localUri.split(".").pop() || "webp";
  const path = `${uid}/${g}.${ext}`;

  // On lit le fichier en base64
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  // ASTUCE : On utilise decode de 'base-64' ou on passe par un format ArrayBuffer
  // Mais avec le client Supabase JS, le plus simple en React Native est d'utiliser un FormData
  // ou de transformer le base64 en ArrayBuffer via une librairie comme 'buffer'
  
  const { decode } = require('base-64');
  const arrayBuffer = new Uint8Array(
    decode(base64)
      .split('')
      .map((c) => c.charCodeAt(0))
  ).buffer;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, arrayBuffer, {
      contentType: `image/${ext}`,
      upsert: true,
    });

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return publicUrl;
}

/**
 * Save picture metadata in `scan_pictures` for collection/history.
 */
export async function insertScanPictureSupabase(
  userId,
  { analysisId = null, imageUrl = null, imagePath = null, source = "camera" }
) {
  const uid = normalizeUserId(userId);
  const resolvedPath = imagePath || storagePathFromPublicUrl(imageUrl);
  if (!resolvedPath) {
    throw new Error("Missing image path for scan_pictures insert.");
  }

  const row = {
    user_id: uid,
    analysis_id: analysisId ? normalizeAnalyseGuid(analysisId) : null,
    image_path: resolvedPath,
    image_url: imageUrl || null,
    source,
  };

  const { error } = await supabase.from("scan_pictures").insert(row);
  if (error) throw error;
}

/**
 * Insère une analyse. En cas de doublon (user_id + name), met à jour uri/json (on garde le même guid — sinon les suppressions depuis l’UI avec l’ancien guid ne matchent plus aucune ligne).
 */
export async function insertAnalyseSupabase(userId, { guid, name, uri, json, brand, model }) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const g = normalizeAnalyseGuid(guid);
  const row = {
    user_id: uid,
    guid: g,
    name,
    uri,
    json: typeof json === "string" ? json : JSON.stringify(json || {}),
    brand,
    model,
    favorite: false,
  };
  const { error } = await supabase.from(table).insert(row);
  if (error) {
    if (error.code === "23505") {
      // If the same guid already exists, refresh that exact row.
      const { error: updateErr, count } = await supabase
        .from(table)
        .update({ name, uri, json: row.json, brand, model })
        .eq("user_id", uid)
        .eq("guid", g)
        .select("id", { count: "exact", head: true });
      if (updateErr) throw updateErr;
      if ((count ?? 0) > 0) return;
      // If duplicate came from legacy constraints (ex: user_id + name), surface it clearly.
      throw new Error(
        "Insert conflict on analyses table. Ensure unique constraint is on (user_id, guid), not (user_id, name)."
      );
    }
    throw error;
  }
}

/**
 * Liste des analyses (collection) avec pagination
 */
export async function getAnalysesSupabase(userId, limit = 20, offset = 0) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const { data, error } = await supabase
    .from(table)
    .select('id, guid, name, uri, brand, model, favorite, created_at')
    .eq('user_id', uid)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return data || [];
}

/**
 * Nombre total d'analyses
 */
export async function getCountAnalysesSupabase(userId) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', uid);
  if (error) throw error;
  return count ?? 0;
}

/**
 * Recherche par texte (brand ou model)
 */
export async function searchAnalysesSupabase(userId, text, limit = 20, offset = 0) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const t = `%${(text || '').toLowerCase()}%`;
  const { data, error } = await supabase
    .from(table)
    .select('id, guid, name, uri, brand, model, favorite, created_at')
    .eq('user_id', uid)
    .or(`brand.ilike.${t},model.ilike.${t}`)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return data || [];
}

export async function getCountSearchAnalysesSupabase(userId, text) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  if (!text) return getCountAnalysesSupabase(userId);
  const t = `%${text.toLowerCase()}%`;
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', uid)
    .or(`brand.ilike.${t},model.ilike.${t}`);
  if (error) throw error;
  return count ?? 0;
}

/**
 * Recherche par liste de marques (rarité)
 */
export async function searchAnalysesByRaritySupabase(userId, brands, limit = 20, offset = 0) {
  if (!brands?.length) return [];
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const { data, error } = await supabase
    .from(table)
    .select('id, guid, name, uri, brand, model, favorite, created_at')
    .eq('user_id', uid)
    .in('brand', brands.map((b) => b.toLowerCase()))
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return data || [];
}

export async function getCountByRaritySupabase(userId, brands) {
  if (!brands?.length) return 0;
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', uid)
    .in('brand', brands.map((b) => b.toLowerCase()));
  if (error) throw error;
  return count ?? 0;
}

/**
 * Une analyse par guid
 */
export async function getAnalyseByGuidSupabase(userId, guid) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const g = normalizeAnalyseGuid(guid);
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('user_id', uid)
    .eq('guid', g)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

/**
 * Favoris
 */
export async function getFavoritesSupabase(userId, limit = 20, offset = 0) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const { data, error } = await supabase
    .from(table)
    .select('id, guid, name, uri, brand, model, favorite, created_at')
    .eq('user_id', uid)
    .eq('favorite', true)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return data || [];
}

export async function getCountFavoritesSupabase(userId) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', uid)
    .eq('favorite', true);
  if (error) throw error;
  return count ?? 0;
}

export async function updateFavoriteSupabase(userId, guid, favorite) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const g = normalizeAnalyseGuid(guid);
  const { error } = await supabase
    .from(table)
    .update({ favorite: !!favorite })
    .eq('user_id', uid)
    .eq('guid', g);
  if (error) throw error;
}

/** Update only the display image for an existing analysis row. */
export async function updateAnalyseUriSupabase(userId, guid, uri) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const g = normalizeAnalyseGuid(guid);
  const { error } = await supabase
    .from(table)
    .update({ uri })
    .eq("user_id", uid)
    .eq("guid", g);
  if (error) throw error;
}

export async function updateAnalyseNameSupabase(userId, guid, name) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const g = normalizeAnalyseGuid(guid);
  const normalizedName = String(name ?? "").trim();
  const { error } = await supabase
    .from(table)
    .update({ name: normalizedName })
    .eq("user_id", uid)
    .eq("guid", g);
  if (error) throw error;
}

/**
 * Suppression cloud : une seule ligne d'analyse (marque, modèle, json, uri, etc.) — tout disparaît avec le DELETE.
 * Ordre : lire l’URI → DELETE la ligne → retirer le fichier storage (best-effort).
 * Pas de relecture après DELETE (évite les faux échecs avec RLS sur SELECT).
 */
export async function deleteAnalyseSupabase(userId, guid) {
  const table = await getAnalysesTableName();
  const uid = normalizeUserId(userId);
  const g = normalizeAnalyseGuid(guid);

  const { data: snapshot, error: readErr } = await supabase
    .from(table)
    .select("uri")
    .eq("user_id", uid)
    .eq("guid", g)
    .maybeSingle();
  if (readErr) throw readErr;

  const { error: delErr, count } = await supabase
    .from(table)
    .delete({ count: "exact" })
    .eq("user_id", uid)
    .eq("guid", g);
  if (delErr) throw delErr;

  if (count === 0) {
    throw new Error(
      "Delete removed 0 rows (RLS). Add a FOR DELETE policy for authenticated users on your analyses table."
    );
  }

  const paths = storagePathsToRemove(uid, g, snapshot?.uri);
  // Try removing from the current app bucket and the legacy bucket.
  await Promise.allSettled([
    supabase.storage.from(BUCKET).remove(paths),
    supabase.storage.from(LEGACY_BUCKET).remove(paths),
  ]);
}
