import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in `.env` (Dashboard → Project Settings → API).
const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

if (!url || !anon) {
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. Copy values from Supabase Dashboard → Project Settings → API into `.env`, then restart Expo.'
  );
}

export const supabaseUrl = url;
export const supabaseAnonKey = anon;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage, // <--- C'est ça qui sauvegarde la session !
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // Important sur mobile
  },
});