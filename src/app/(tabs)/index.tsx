import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";

import { EmptyState } from "@/components/empty-state";
import { MoiCard } from "@/components/moi-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { fetchMois, type Moi } from "@/services/moi-api";

export default function SearchScreen() {
  const theme = useTheme();

  const [name, setName] = useState("");
  const [villageName, setVillageName] = useState("");
  const [results, setResults] = useState<Moi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!name.trim() && !villageName.trim()) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);

    const handle = setTimeout(() => {
      fetchMois({ name, villageName })
        .then((data) => {
          if (!cancelled) {
            setResults(data);
            setError(null);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setResults([]);
            setError(err instanceof Error ? err.message : "Couldn't search right now.");
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [name, villageName]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heading}>
          <ThemedText type="title" style={styles.title}>
            Search
          </ThemedText>
          <ThemedText themeColor="textSecondary">Find a moi by name or village</ThemedText>
        </ThemedView>

        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Search by name..."
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
        />

        <TextInput
          value={villageName}
          onChangeText={setVillageName}
          placeholder="Search by village..."
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
        />

        {error ? (
          <ThemedText type="small" themeColor="error">
            {error}
          </ThemedText>
        ) : null}

        {loading ? (
          <ActivityIndicator color={theme.primary} style={styles.loader} />
        ) : (
          <FlatList
            data={results}
            keyExtractor={(moi) => moi.id}
            renderItem={({ item, index }) => (
              <Animated.View entering={FadeInDown.delay(index * 40).duration(350)}>
                <MoiCard moi={item} />
              </Animated.View>
            )}
            contentContainerStyle={styles.list}
            ItemSeparatorComponent={() => <ThemedView style={styles.separator} />}
            ListEmptyComponent={
              <EmptyState title="No matches" message="Try a different name or village." />
            }
          />
        )}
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
    gap: Spacing.three,
  },
  heading: {
    gap: Spacing.one,
    paddingTop: Spacing.three,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  input: {
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  loader: {
    marginTop: Spacing.five,
  },
  list: {
    paddingBottom: BottomTabInset + Spacing.three,
  },
  separator: {
    height: Spacing.three,
  },
});
