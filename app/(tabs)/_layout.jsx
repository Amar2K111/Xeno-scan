import { Tabs, useRouter } from "expo-router";
import { View, Pressable, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BottomTabBar } from '@react-navigation/bottom-tabs';
import { usePremiumAccess } from "@/src/hook/usePremiumAccess";
import { useInformation } from '@/src/context/InformationContext';
import { useAuth } from '@/src/context/AuthContext';
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";

export default function TabLayout() {
  const { colors } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const router = useRouter();
  const { hasPremium, loading: premiumLoading } = usePremiumAccess();
  const { appConfig } = useInformation();
  const { user, loading: authLoading } = useAuth();

  const handlePress = () => {
    if (authLoading || premiumLoading) return;
    if (!user) {
      router.push("/(tabs)/me");
      return;
    }
    if (hasPremium || appConfig?.app_data?.is_test) {
      router.push("/image");
    } else {
      router.push("/paywall");
    }
  };

  return (
    <Tabs
      key={targetLanguage}
      tabBar={(props) => (
        <View style={styles.tabBarWrapper}>
          <View style={styles.tabBarBackground} />
          <View pointerEvents="none" style={styles.cameraArc} />
          <BottomTabBar {...props} />
          <Pressable
            onPress={handlePress}
            style={({ pressed }) => [
              styles.cameraButton,
              { backgroundColor: colors.primary, transform: [{ scale: pressed ? 0.95 : 1 }] },
            ]}
          >
            <MaterialCommunityIcons name="camera" size={36} color={colors.primaryForeground} />
          </Pressable>
        </View>
      )}
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarShowLabel: true,
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 10,
          height: 46,
          paddingBottom: 0,
          paddingTop: 0,
          borderTopWidth: 0,
          borderRadius: 0,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarItemStyle: {
          paddingHorizontal: 4,
          paddingVertical: 0,
          justifyContent: "center",
          alignItems: "center",
          marginTop: 0,
        },
        tabBarIconStyle: {
          marginTop: -8,
          marginBottom: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          lineHeight: 12,
          fontWeight: "600",
          marginTop: 2,
          includeFontPadding: false,
        },
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.foreground,
        sceneStyle: { paddingBottom: 74, backgroundColor: "#FFFFFF" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={() => ({
          headerShown: false,
          title: i18n.t("tabs_home"),
          tabBarLabel: i18n.t("tabs_home"),
          tabBarIcon: ({ color }) =>
            <MaterialCommunityIcons size={22} name="home-variant" color={color} />,
        })}
      />

      <Tabs.Screen
        name="collection"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="me"
        options={() => ({
          headerShown: false,
          title: i18n.t("tabs_me"),
          headerTitle: i18n.t("tabs_profile"),
          headerRight: () => (
            <Pressable 
              onPress={() => router.push("/settings")}
              style={{ marginRight: 15 }}
            >
              <MaterialCommunityIcons name="cog" size={24} color={colors.foreground} />
            </Pressable>
          ),
          tabBarLabel: i18n.t("tabs_me"),
          tabBarIcon: ({ color }) =>
            <MaterialCommunityIcons size={22} name="account-circle" color={color} />,
        })}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: "relative",
    backgroundColor: "#FFFFFF",
  },
  tabBarBackground: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 10,
    height: 46,
    backgroundColor: "#FFFFFF",
  },
  cameraArc: {
    position: "absolute",
    left: "50%",
    marginLeft: -66,
    bottom: 34,
    width: 132,
    height: 66,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 66,
    borderTopRightRadius: 66,
    zIndex: 2,
  },
  cameraButton: {
    position: "absolute",
    left: "50%",
    marginLeft: -41,
    bottom: 14,
    width: 82,
    height: 82,
    borderRadius: 41,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
    shadowOpacity: 0,
    elevation: 0,
  },
});