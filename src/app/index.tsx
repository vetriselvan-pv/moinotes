import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MoiCard } from "@/components/moi-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { fetchMois, MOI_TAGS, type Moi, type MoiTag } from "@/services/moi-api";

const DAY = 24 * 60 * 60 * 1000;
const DATE_PRESETS = [
  { key: "all", label: "All time", days: null },
  { key: "7", label: "Last 7 days", days: 7 },
  { key: "30", label: "Last 30 days", days: 30 },
] as const;
type DatePresetKey = (typeof DATE_PRESETS)[number]["key"];

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? theme.primary : theme.backgroundElement },
      ]}
    >
      <ThemedText type="small" style={selected ? { color: theme.primaryText } : undefined}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export default function SearchScreen() {
  const theme = useTheme();

  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<MoiTag | null>(null);
  const [datePreset, setDatePreset] = useState<DatePresetKey>("all");
  const [results, setResults] = useState<Moi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const preset = DATE_PRESETS.find((item) => item.key === datePreset);
    const from = preset?.days ? Date.now() - preset.days * DAY : undefined;

    const handle = setTimeout(() => {
      fetchMois({ query, tag: tag ?? undefined, from }).then((data) => {
        if (!cancelled) {
          setResults(data);
          setLoading(false);
        }
      });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [query, tag, datePreset]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heading}>
          <ThemedText type="title" style={styles.title}>
            Search
          </ThemedText>
          <ThemedText themeColor="textSecondary">Find your moi&apos;s</ThemedText>
        </ThemedView>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search title or content..."
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          <Chip label="All tags" selected={tag === null} onPress={() => setTag(null)} />
          {MOI_TAGS.map((item) => (
            <Chip key={item} label={item} selected={tag === item} onPress={() => setTag(item)} />
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {DATE_PRESETS.map((preset) => (
            <Chip
              key={preset.key}
              label={preset.label}
              selected={datePreset === preset.key}
              onPress={() => setDatePreset(preset.key)}
            />
          ))}
        </ScrollView>

        {loading ? (
          <ActivityIndicator color={theme.primary} style={styles.loader} />
        ) : (
          <FlatList
            data={results}
            keyExtractor={(moi) => moi.id}
            renderItem={({ item }) => <MoiCard moi={item} />}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <ThemedText themeColor="textSecondary" style={styles.emptyText}>
                No moi&apos;s match your filters.
              </ThemedText>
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
  chipRow: {
    flexGrow: 0,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
    marginRight: Spacing.two,
  },
  loader: {
    marginTop: Spacing.five,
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
