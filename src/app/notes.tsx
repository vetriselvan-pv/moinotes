import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MoiCard } from "@/components/moi-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { fetchMois, type Moi } from "@/services/moi-api";

export default function MoiNotesScreen() {
  const theme = useTheme();
  const [mois, setMois] = useState<Moi[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await fetchMois();
    setMois(data);
  }, []);

  useEffect(() => {
    load().then(() => setLoading(false));
  }, [load]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heading}>
          <ThemedText type="title" style={styles.title}>
            Moi Notes
          </ThemedText>
          <ThemedText themeColor="textSecondary">Your moi&apos;s, all in one place</ThemedText>
        </ThemedView>

        <FlatList
          data={mois}
          keyExtractor={(moi) => moi.id}
          renderItem={({ item }) => <MoiCard moi={item} />}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.primary} />
          }
          ListEmptyComponent={
            !loading ? (
              <ThemedText themeColor="textSecondary" style={styles.emptyText}>
                No moi notes yet. Tap &ldquo;Add New Moi&rdquo; to create one.
              </ThemedText>
            ) : null
          }
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
  },
  safeArea: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
  },
  heading: {
    gap: Spacing.one,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  list: {
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  emptyText: {
    textAlign: "center",
    marginTop: Spacing.five,
  },
});
