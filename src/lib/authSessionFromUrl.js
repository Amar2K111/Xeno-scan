import { supabase } from './supabase';

function decodeUriSafely(value) {
  if (typeof value !== 'string') return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function extractParam(params, key) {
  const raw = params.get(key);
  return raw ? decodeUriSafely(raw) : '';
}

function readTokensFromUrl(url) {
  if (!url || typeof url !== 'string') return null;

  // Supabase OAuth callbacks can return tokens either in query string or hash fragment.
  const queryIndex = url.indexOf('?');
  const hashIndex = url.indexOf('#');
  const querySlice = queryIndex >= 0 ? url.slice(queryIndex + 1, hashIndex >= 0 ? hashIndex : undefined) : '';
  const hashSlice = hashIndex >= 0 ? url.slice(hashIndex + 1) : '';

  const queryParams = new URLSearchParams(querySlice);
  const hashParams = new URLSearchParams(hashSlice);

  const accessToken = extractParam(hashParams, 'access_token') || extractParam(queryParams, 'access_token');
  const refreshToken = extractParam(hashParams, 'refresh_token') || extractParam(queryParams, 'refresh_token');
  const errorDescription =
    extractParam(hashParams, 'error_description') ||
    extractParam(queryParams, 'error_description') ||
    extractParam(hashParams, 'error') ||
    extractParam(queryParams, 'error');

  return { accessToken, refreshToken, errorDescription };
}

export async function applySessionFromAuthCallbackUrl(url) {
  const tokens = readTokensFromUrl(url);
  if (!tokens) {
    console.warn('[authSessionFromUrl] invalid URL payload');
    return { ok: false, reason: 'invalid_url' };
  }

  console.log('[authSessionFromUrl] parsed callback tokens', {
    hasAccessToken: !!tokens.accessToken,
    hasRefreshToken: !!tokens.refreshToken,
    hasErrorDescription: !!tokens.errorDescription,
  });

  if (tokens.errorDescription) {
    console.warn('[authSessionFromUrl] provider returned error', tokens.errorDescription);
    return { ok: false, reason: tokens.errorDescription };
  }

  if (!tokens.accessToken || !tokens.refreshToken) {
    console.warn('[authSessionFromUrl] missing expected auth tokens');
    return { ok: false, reason: 'missing_auth_tokens' };
  }

  const { error } = await supabase.auth.setSession({
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  });

  if (error) {
    console.warn('[authSessionFromUrl] supabase.auth.setSession failed', error?.message || error);
    return { ok: false, reason: error.message || 'set_session_failed' };
  }

  console.log('[authSessionFromUrl] session applied successfully');
  return { ok: true };
}
