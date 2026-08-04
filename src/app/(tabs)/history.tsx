import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";

import { EmptyState } from "@/components/empty-state";
import { MoiCard } from "@/components/moi-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import {
  computeTotals,
  fetchMois,
  formatCash,
  formatGold,
  groupByFunction,
  type Moi,
} from "@/services/moi-api";

function TotalsRow({ label, cash, gold }: { label: string; cash: number; gold: number }) {
  return (
    <View style={styles.totalsRow}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {formatCash(cash)} · {formatGold(gold)}
      </ThemedText>
    </View>
  );
}

export default function MoiHistoryScreen() {
  const theme = useTheme();
  const [mois, setMois] = useState<Moi[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchMois();
      setMois(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load your moi entries.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load().then(() => setLoading(false));
    }, [load])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const overall = computeTotals(mois);
  const sections = groupByFunction(mois).map((group) => ({
    title: group.functionName,
    totals: group.totals,
    data: group.mois,
  }));

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heading}>
          <ThemedText type="title" style={styles.title}>
            Moi History
          </ThemedText>
          <ThemedText themeColor="textSecondary">Your moi book, all in one place</ThemedText>
        </ThemedView>

        {error ? (
          <ThemedText type="small" themeColor="error">
            {error}
          </ThemedText>
        ) : null}

        {!loading && !error ? (
          <Animated.View entering={FadeInDown.duration(400)}>
            <ThemedView type="backgroundElement" style={styles.summaryCard}>
              <TotalsRow label="Received" cash={overall.receivedCash} gold={overall.receivedGold} />
              <TotalsRow label="Given" cash={overall.givenCash} gold={overall.givenGold} />
            </ThemedView>
          </Animated.View>
        ) : null}

        <SectionList
          sections={sections}
          keyExtractor={(moi) => moi.id}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 40).duration(350)}>
              <MoiCard moi={item} />
            </Animated.View>
          )}
          renderSectionHeader={({ section }) => (
            <ThemedView type="background" style={styles.sectionHeader}>
              <ThemedText type="smallBold">{section.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {formatCash(section.totals.receivedCash - section.totals.givenCash)} ·{" "}
                {formatGold(section.totals.receivedGold - section.totals.givenGold)}
              </ThemedText>
            </ThemedView>
          )}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          ItemSeparatorComponent={() => <ThemedView style={styles.separator} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.primary} />
          }
          ListEmptyComponent={
            !loading ? (
              <EmptyState
                title="No moi entries yet"
                message="Tap “Add Moi” to record the first one."
              />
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
    paddingBottom: Spacing.three,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  summaryCard: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.one,
    marginBottom: Spacing.three,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.two,
  },
  separator: {
    height: Spacing.two,
  },
  list: {
    paddingBottom: BottomTabInset + Spacing.three,
  },
});
