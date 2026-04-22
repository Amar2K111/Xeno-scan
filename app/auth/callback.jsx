import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { applySessionFromAuthCallbackUrl } from '../../src/lib/authSessionFromUrl';
import { supabase } from '../../src/lib/supabase';
import { ensureUserProfileRow } from '../../src/lib/userProfile';

const POST_AUTH_REDIRECT = 'post_auth_redirect';
const isAuthCallbackUrl = (url) => {
  if (typeof url !== 'string' || !url.length) return false;
  return (
    url.includes('/auth/callback') ||
    url.includes('access_token=') ||
    url.includes('refresh_token=') ||
    url.includes('error=')
  );
};

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const finishWithStoredRedirect = async (fallbackTabs) => {
      const redirect = await AsyncStorage.getItem(POST_AUTH_REDIRECT);
      console.log('[auth/callback] finishWithStoredRedirect', { redirect, fallbackTabs });
      await AsyncStorage.removeItem(POST_AUTH_REDIRECT);
      if (redirect) {
        router.replace(redirect);
      } else if (fallbackTabs) {
        router.replace('/(tabs)');
      }
    };

    const handleUrl = async (url) => {
      console.log('[auth/callback] handleUrl', {
        hasUrl: !!url,
        hasQuery: typeof url === 'string' && url.includes('?'),
        hasHash: typeof url === 'string' && url.includes('#'),
        urlPreview: typeof url === 'string' ? url.slice(0, 120) : null,
      });
      if (!url) {
        await finishWithStoredRedirect(true);
        return;
      }
      if (!isAuthCallbackUrl(url)) {
        console.warn('[auth/callback] ignoring non-auth URL', {
          urlPreview: url.slice(0, 120),
        });
        await finishWithStoredRedirect(true);
        return;
      }
      const sessionResult = await applySessionFromAuthCallbackUrl(url);
      console.log('[auth/callback] applySessionFromAuthCallbackUrl result', sessionResult);
      if (!sessionResult.ok) {
        console.warn('[auth/callback]', sessionResult.reason);
        await finishWithStoredRedirect(true);
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        // Do not block redirect on profile upsert.
        void ensureUserProfileRow(supabase, user).then((ensureProfile) => {
          if (!ensureProfile.ok) {
            console.warn('[auth/callback] failed to upsert user_profiles row', ensureProfile.reason);
          }
        });
      }
      const redirect = await AsyncStorage.getItem(POST_AUTH_REDIRECT);
      await AsyncStorage.removeItem(POST_AUTH_REDIRECT);
      router.replace(redirect || '/paywall');
    };

    Linking.getInitialURL().then((url) => {
      console.log('[auth/callback] getInitialURL resolved', { hasUrl: !!url });
      if (url) handleUrl(url);
      else finishWithStoredRedirect(true);
    });

    const sub = Linking.addEventListener('url', ({ url }) => {
      console.log('[auth/callback] Linking url event received');
      handleUrl(url);
    });
    return () => sub.remove();
  }, [router]);
  
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#7A1F3D" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
