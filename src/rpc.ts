import { supabase } from './lib/supabase';

export const getInfoApp = async (
  name: string, 
  version: string, 
  platform: 'ios' | 'android'
): Promise<{ data: any | null; error: any }> => {
  
  const { data, error } = await supabase.rpc('check_app_update', {
    p_name: name,
    p_version: version,
    p_platform: platform
  });

  return { data: data as any, error };
}

export const getContents = async (lang: any): Promise<{ data: any | null; error: any,}> => {
  
  const { data, error } = await supabase.rpc('get_carai_content', {
    p_lang: lang,
  });

  return { data: data as any, error };
}