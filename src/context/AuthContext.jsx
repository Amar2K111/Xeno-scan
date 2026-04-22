import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, BackHandler, Modal, Platform, StyleSheet, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import Constants from 'expo-constants';
import * as AppleAuthentication from 'expo-apple-authentication';
import { supabase } from '../lib/supabase';
import { applySessionFromAuthCallbackUrl } from '../lib/authSessionFromUrl';

const POST_AUTH_REDIRECT = 'post_auth_redirect';



WebBrowser.maybeCompleteAuthSession();

function getNativeAuthRedirectUrl() {
  const configuredScheme = Constants.expoConfig?.scheme || 'xenoscan';
  return Linking.createURL('auth/callback', { scheme: configuredScheme });
}

const AuthContext = createContext({
  user: null,
  session: null,
  loading: true,
  signingOut: false,
  signInWithGoogle: async () => {},
  signInWithApple: async () => {},
  signOut: async () => {},
  deleteAccount: async () => {},
});

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
    });

    return () => subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (!signingOut) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [signingOut]);

  const signInWithGoogle = async () => {
    try {
      const redirectUrl = getNativeAuthRedirectUrl();
      console.log('[Auth/Google] start', { redirectTo: redirectUrl, platform: Platform.OS });

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });

      if (error) {
        console.error('[Auth/Google] signInWithOAuth error', error.message, error);
        throw error;
      }
      if (!data?.url) {
        console.error('[Auth/Google] signInWithOAuth returned no data.url');
        throw new Error('No auth URL');
      }
      console.log('[Auth/Google] OAuth URL received (opening browser)', { urlLength: data.url.length });

      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectUrl,
        { showInRecents: true }
      );

      console.log('[Auth/Google] openAuthSessionAsync result', {
        type: result.type,
        hasUrl: !!result.url,
        urlHasHashFragment: result.url ? result.url.includes('#') : false,
      });

      if (result.type !== 'success' || !result.url) {
        await AsyncStorage.removeItem(POST_AUTH_REDIRECT);
        throw new Error(result.type === 'dismiss' ? 'oauth_cancelled_or_dismissed' : 'oauth_callback_missing');
      }

      const sessionResult = await applySessionFromAuthCallbackUrl(result.url);
      if (!sessionResult.ok) {
        await AsyncStorage.removeItem(POST_AUTH_REDIRECT);
        throw new Error(sessionResult.reason || 'oauth_session_not_established');
      }

      console.log('[Auth/Google] session established from auth session callback URL');
    } catch (err) {
      await AsyncStorage.removeItem(POST_AUTH_REDIRECT);
      console.error('[Auth/Google] catch', err?.message ?? err, err);
      throw err;
    }
  };

  const signInWithApple = async () => {
    try {
      if (Platform.OS === 'ios') {
        // Flux Natif pour iOS
        const credential = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });

        if (credential.identityToken) {
          const { error } = await supabase.auth.signInWithIdToken({
            provider: 'apple',
            token: credential.identityToken,
          });
          if (error) throw error;
          
        }
      }
    } catch (e) {
      if (e.code === 'ERR_REQUEST_CANCELED') {
        await AsyncStorage.removeItem(POST_AUTH_REDIRECT);
      } else {
        await AsyncStorage.removeItem(POST_AUTH_REDIRECT);
        console.error('signInWithApple:', e);
        throw e;
      }
    }
  };

  const deleteAccount = async () => {
    try {
      setLoading(true);
      
      // Appel de la fonction RPC créée dans Supabase
      const { error } = await supabase.rpc('delete_user_account');
      
      if (error) throw error;

      // Une fois le compte supprimé côté serveur, on déconnecte localement
      await supabase.auth.signOut();
      
      alert("Account successfully deleted");
    } catch (err) {
      console.error('deleteAccount:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signingOut,
        signInWithGoogle,
        signInWithApple,
        signOut,
        deleteAccount,
      }}
    >
      {children}
      <Modal
        visible={signingOut}
        transparent
        animationType="fade"
        statusBarTranslucent
        presentationStyle="overFullScreen"
        onRequestClose={() => {}}
      >
        <View style={signOutOverlayStyles.backdrop} pointerEvents="box-none">
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      </Modal>
    </AuthContext.Provider>
  );
}

const signOutOverlayStyles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
});
