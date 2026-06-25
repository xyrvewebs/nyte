import { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { supabase } from "@/lib/supabase";

export default function HomeScreen() {
  const [tier, setTier] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("users")
        .select("current_tier")
        .eq("id", user.id)
        .single();

      setTier(data?.current_tier ?? null);
    }
    load();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to NYTE</Text>
      <Text style={styles.tier}>
        Current tier: {tier === undefined ? "loading..." : tier ?? "None — not subscribed"}
      </Text>
      <Text style={styles.note}>
        Subscription management ships in Phase 1 — subscribe via the web app for now.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 8 },
  title: { fontSize: 22, fontWeight: "600" },
  tier: { fontSize: 16 },
  note: { fontSize: 13, color: "#666", marginTop: 16 },
});
