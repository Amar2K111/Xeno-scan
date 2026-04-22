import { supabase } from './lib/supabase';

interface LogPayload {
  packageName: string;
  version : string;
  country : string;
  manufacturer: string;
  status: 'success' | 'error' | number;
  errorMsg?: string | null;
  targetLanguage?: string | null;
  json?: any;
}

/**
 * Log la requête en appelant une Edge Function dédiée (ex: 'log-request')
 * Idéal pour masquer la logique d'insertion et protéger ta table 'logs'
 */
export const insertLog = async ({ 
  packageName,
  version,
  country,
  manufacturer,
  status, 
  errorMsg, 
  targetLanguage, 
  json 
}: LogPayload): Promise<void> => {
  try {

    const { data, error } = await supabase.rpc('insert_log', {
      p_site_name: packageName,
      p_version: version,
      p_language: targetLanguage,
      p_country: country,
      p_status: status,
      p_error: errorMsg || null,
      p_log_data: json || {},
      p_manufacturer: manufacturer
    });

    if (error) {
      console.error("Erreur lors de l'insertion :", error.message);
    } else {
      console.log("Log inséré avec l'ID :", data.id);
    }

  } catch (err: any) {
    console.warn("Failed to log request via Edge Function:", err.message);
  }
};