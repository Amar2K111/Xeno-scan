// app/index.jsx — simple gate: auth -> paywall.
import { Redirect } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import colors from "../utils/colors";
import { useAuth } from "@/src/context/AuthContext";
import { supabase } from "@/src/lib/supabase";
import { ensureUserProfileRow } from "@/src/lib/userProfile";

function GateLoading() {
  return (
    <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export default function Index() {
  const { session, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!session?.user?.id) return;
    // Keep user registration resilient without blocking navigation.
    void ensureUserProfileRow(supabase, session.user).then((result) => {
      if (!result?.ok) {
        console.warn("Index user profile registration:", result?.reason);
      }
    });
  }, [session?.user?.id]);

  if (authLoading) {
    return <GateLoading />;
  }

  if (!session?.user?.id) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/paywall" />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
