import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDatabase } from './useDatabase';
import * as SupabaseAnalyses from '../lib/supabaseAnalyses';
import { getBrandNamesByRarity } from '@/utils/functions';

function mapRow(row) {
  if (!row) return row;
  return {
    ...row,
    date: row.created_at ?? row.date,
    favorite: row.favorite === true || row.favorite === 1 ? 1 : 0,
  };
}

function mapRows(rows) {
  return (rows || []).map(mapRow);
}

export function useAnalysesSource() {
  const { user } = useAuth();
  const db = useDatabase();
  const userId = user?.id ? SupabaseAnalyses.normalizeUserId(user.id) : null;

  return useMemo(() => {
    const fromSupabase = !!userId;

    return {
      fromSupabase,

      getAllAnalyseWithLimitOffset: async (limit, offset) => {
        if (fromSupabase) return mapRows(await SupabaseAnalyses.getAnalysesSupabase(userId, limit, offset));
        return await db.getAllAnalyseWithLimitOffset(limit, offset);
      },

      getCountAnalyse: async () => {
        if (fromSupabase) return await SupabaseAnalyses.getCountAnalysesSupabase(userId);
        return await db.getCountAnalyse();
      },

      searchAnalyses: async (text, limit, offset) => {
        if (fromSupabase) return mapRows(await SupabaseAnalyses.searchAnalysesSupabase(userId, text, limit, offset));
        return await db.searchAnalyses(text, limit, offset);
      },

      getCountSearchAnalyses: async (text) => {
        if (fromSupabase) return await SupabaseAnalyses.getCountSearchAnalysesSupabase(userId, text);
        return await db.getCountSearchAnalyses(text);
      },

      searchAnalysesByRarity: async (brands, limit, offset) => {
        if (fromSupabase) return mapRows(await SupabaseAnalyses.searchAnalysesByRaritySupabase(userId, brands, limit, offset));
        return await db.searchAnalysesByRarity(brands, limit, offset);
      },

      getCountSearchByRarity: async (brands) => {
        if (fromSupabase) return await SupabaseAnalyses.getCountByRaritySupabase(userId, brands);
        return await db.getCountSearchByRarity(brands);
      },

      getAnalyseByGuid: async (guid) => {
        if (fromSupabase) {
          const row = await SupabaseAnalyses.getAnalyseByGuidSupabase(userId, guid);
          return row ? mapRow(row) : null;
        }
        return await db.getAnalyseByGuid(guid);
      },

      updateFavoriteByGuid: async (guid, favorite) => {
        if (fromSupabase) return await SupabaseAnalyses.updateFavoriteSupabase(userId, guid, favorite);
        return await db.updateFavoriteByGuid(guid, favorite);
      },

      updateAnalyseNameByGuid: async (guid, name) => {
        if (fromSupabase) return await SupabaseAnalyses.updateAnalyseNameSupabase(userId, guid, name);
        return await db.updateAnalyseNameByGuid(guid, name);
      },

      getAllFavoritesWithLimitOffset: async (limit, offset) => {
        if (fromSupabase) return mapRows(await SupabaseAnalyses.getFavoritesSupabase(userId, limit, offset));
        return await db.getAllFavoritesWithLimitOffset(limit, offset);
      },

      getCountFavorites: async () => {
        if (fromSupabase) return await SupabaseAnalyses.getCountFavoritesSupabase(userId);
        return await db.getCountFavorites();
      },

      deleteAnalyseByGuid: async (guid) => {
        if (!userId) {
          throw new Error("Not signed in");
        }
        return await SupabaseAnalyses.deleteAnalyseSupabase(userId, guid);
      },
    };
  }, [userId, db]);
}
