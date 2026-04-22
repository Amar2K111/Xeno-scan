import React, { useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Text,
  Image,
  Animated,
  PanResponder,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";
import Collection from "./collection";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import TopGradient from "../../components/TopGradient";
import { useAuth } from "@/src/context/AuthContext";
import { scannerColors as H } from "../../utils/scannerTheme";

const Me = () => {
  const insets = useSafeAreaInsets();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const router = useRouter();
  const { user, loading: authLoading, signingOut, signInWithGoogle, signInWithApple, signOut } = useAuth();
  const [headerHeight, setHeaderHeight] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [authActionLoading, setAuthActionLoading] = useState(false);

  const collapsedTop = Math.max(insets.top + 90, headerHeight - 20);
  const expandedTop = insets.top + 4;
  const sheetTop = useRef(new Animated.Value(collapsedTop)).current;
  const dragStartTop = useRef(collapsedTop);

  useEffect(() => {
    sheetTop.setValue(isExpanded ? expandedTop : collapsedTop);
  }, [collapsedTop, expandedTop, isExpanded, sheetTop]);

  const animateSheet = (toValue) => {
    Animated.spring(sheetTop, {
      toValue,
      useNativeDriver: false,
      damping: 20,
      stiffness: 220,
      mass: 0.9,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 4,
      onPanResponderGrant: () => {
        sheetTop.stopAnimation((value) => {
          dragStartTop.current = value;
        });
      },
      onPanResponderMove: (_, gestureState) => {
        const nextTop = Math.min(
          collapsedTop,
          Math.max(expandedTop, dragStartTop.current + gestureState.dy)
        );
        sheetTop.setValue(nextTop);
      },
      onPanResponderRelease: (_, gestureState) => {
        const movedEnough = gestureState.dy < -40 || gestureState.vy < -0.25;
        const shouldExpand =
          movedEnough || dragStartTop.current + gestureState.dy < (collapsedTop + expandedTop) / 2;

        setIsExpanded(shouldExpand);
        animateSheet(shouldExpand ? expandedTop : collapsedTop);
      },
    })
  ).current;

  return (
    <View style={[styles.mainContainer, { backgroundColor: H.bg }]}>
      <TopGradient height={220} gradientColors={["#fecaca", "#fff1f2", "#ffffff"]} />

      <View
        style={[styles.headerSection, { paddingTop: insets.top + 10 }]}
        onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push("/settings")}
            style={styles.settingsIconBtn}
            accessibilityRole="button"
            accessibilityLabel={i18n.t("settings_screen_title")}
          >
            <MaterialCommunityIcons name="cog" size={22} color={H.text} />
          </Pressable>
        </View>

        <View style={[styles.accountSection, { borderTopColor: H.border }]}>
          {authLoading ? (
            <ActivityIndicator size="small" color={H.accent} />
          ) : user ? (
            <View style={{ flexDirection: "row" }}>
              <View style={styles.accountRow}>
                {user.user_metadata?.avatar_url ? (
                  <Image source={{ uri: user.user_metadata.avatar_url }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <MaterialCommunityIcons name="account" size={24} color={H.muted} />
                  </View>
                )}
                <View style={styles.accountInfo}>
                  <Text style={styles.accountEmail} numberOfLines={1}>
                    {user.email}
                  </Text>
                  <Text style={styles.accountLabel}>{i18n.t("me_account_synced")}</Text>
                </View>
              </View>
              <Pressable
                style={styles.signOutButton}
                onPress={() => signOut()}
                disabled={authActionLoading || signingOut}
              >
                <Text style={styles.signOutText}>
                  {signingOut ? "..." : i18n.t("deconnexion_google")}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <Pressable
                style={styles.authButton}
                onPress={async () => {
                  setAuthActionLoading(true);
                  try {
                    await signInWithGoogle();
                  } catch (e) {
                    console.error(e);
                  } finally {
                    setAuthActionLoading(false);
                  }
                }}
                disabled={authActionLoading}
              >
                {authActionLoading ? (
                  <ActivityIndicator size="small" color={H.onLight} />
                ) : (
                  <>
                    <MaterialCommunityIcons name="google" size={20} color="#4285F4" />
                    <Text style={styles.authButtonText}>{i18n.t("connexion_google")}</Text>
                  </>
                )}
              </Pressable>

              {Platform.OS === "ios" && (
                <Pressable
                  style={styles.authButton}
                  onPress={async () => {
                    setAuthActionLoading(true);
                    try {
                      await signInWithApple();
                    } catch (e) {
                      console.error(e);
                    } finally {
                      setAuthActionLoading(false);
                    }
                  }}
                  disabled={authActionLoading}
                >
                  {authActionLoading ? (
                    <ActivityIndicator size="small" color={H.onLight} />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="apple" size={20} color={H.onLight} />
                      <Text style={styles.authButtonText}>{i18n.t("connexion_apple")}</Text>
                    </>
                  )}
                </Pressable>
              )}
            </View>
          )}
        </View>
      </View>

      <Animated.View
        style={[
          styles.contentContainer,
          {
            backgroundColor: H.panel2,
            top: sheetTop,
            borderTopColor: H.border,
          },
        ]}
      >
        <View {...panResponder.panHandlers} style={styles.dragHandleArea}>
          <View style={[styles.dragHandle, { backgroundColor: H.border }]} />
        </View>
        <View style={[styles.collectionTitleWrap, { borderBottomColor: H.border }]}>
          <Text style={[styles.collectionTitle, { color: H.text }]}>{i18n.t("collection_title_header")}</Text>
        </View>
        <Collection />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  headerSection: {
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: 16,
  },
  settingsIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: H.panel,
    borderWidth: 1,
    borderColor: H.border,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: H.panel,
    borderWidth: 1,
    borderColor: H.border,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  accountSection: {
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 4,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    marginBottom: 12,
  },
  accountInfo: { flex: 1, minWidth: 0 },
  accountEmail: { fontSize: 14, fontWeight: "600", color: H.text },
  accountLabel: { fontSize: 12, marginTop: 2, color: H.muted },
  signOutButton: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: H.border,
  },
  signOutText: { fontSize: 14, fontWeight: "600", color: H.text },
  authButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#f4f4f5",
  },
  authButtonText: { fontSize: 15, fontWeight: "700", color: H.onLight },
  contentContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    zIndex: 5,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dragHandleArea: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 10,
    paddingBottom: 8,
  },
  dragHandle: {
    width: 44,
    height: 5,
    borderRadius: 999,
    opacity: 0.6,
  },
  collectionTitleWrap: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  collectionTitle: {
    fontSize: 17,
    fontWeight: "800",
  },
});

export default Me;
