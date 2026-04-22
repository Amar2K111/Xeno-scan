import { Stack } from "expo-router";
import { StatusBar, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { SQLiteProvider } from 'expo-sqlite';
import { DatabaseInitializer } from "../utils/initialiseDb";
import { RevenueCatProvider } from "@/provider/RevenueCatProvider";
import { StripeProvider } from "@stripe/stripe-react-native";
import { getStripePublishableKey, STRIPE_RETURN_URL_SCHEME } from "@/utils/stripeConfig";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { InformationProvider } from "@/src/context/InformationContext";
import { TranslationProvider } from "../context/TranslationContext";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import { AuthProvider } from "@/src/context/AuthContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "../context/TranslationContext";
import { useI18n } from "../hook/usei18n";
import { useEffect, useRef } from "react";

// Garde le splash visible jusqu'à ce qu'on appelle hideAsync() (évite le flash + blocage en dev client)
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  return (
    <ThemeProvider>
      <MainLayout />
    </ThemeProvider>
  );
}

function MainLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const splashHidden = useRef(false);

  useEffect(() => {
    const hide = () => {
      if (splashHidden.current) return;
      splashHidden.current = true;
      SplashScreen.hideAsync().catch(() => {});
    };
    // Cache le splash dès que le layout principal est monté (bundle chargé)
    hide();
    // Secours : si quelque chose bloque (ex. Metro déconnecté au retour sur l'app), on cache quand même après 12s
    const t = setTimeout(hide, 12000);
    return () => clearTimeout(t);
  }, []);

  const stripePk = getStripePublishableKey();

  return (
<GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
        <SQLiteProvider databaseName="treeidentifier.db">
          <DatabaseInitializer />
        <AuthProvider>
        <InformationProvider>
          <TranslationProvider>
            <StripeProvider
              publishableKey={stripePk}
              merchantIdentifier=""
              urlScheme={STRIPE_RETURN_URL_SCHEME}
            >
              <RevenueCatProvider>
                <StackWithTranslations colors={colors} insets={insets} />
              </RevenueCatProvider>
            </StripeProvider>
          </TranslationProvider>
        </InformationProvider>
        </AuthProvider>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}

function StackWithTranslations({ colors, insets }) {
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);

  return (
    <View style={{ flex: 1, paddingBottom: insets.bottom }}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.primary}
        translucent={true}
      />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.foreground,
          headerShadowVisible: false,
          animation: 'fade'
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false, title: "" }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "" }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, title: "" }} />
        <Stack.Screen name="paywall" options={{ headerShown: false, title: "", gestureEnabled: false }} />
        <Stack.Screen name="settings" options={{ headerShown: true, title: i18n.t("settings_screen_title") }} />
        <Stack.Screen name="image" options={{ headerShown: false, title: "" }} />
        <Stack.Screen
          name="info/[id]"
          options={{
            title: "",
            headerShown: true,
            headerTransparent: false,
            headerStyle: { backgroundColor: "#FFFFFF" },
            headerTintColor: "#111111",
            headerShadowVisible: true,
          }}
        />
        <Stack.Screen name="favoris" options={{ headerShown: true, title: i18n.t("favoris_screen_title") }} />
        <Stack.Screen name="auth/callback" options={{ headerShown: false, title: "" }} />
      </Stack>
    </View>
  );
}