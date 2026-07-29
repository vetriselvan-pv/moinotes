import { StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import type { Moi } from "@/services/moi-api";

export function MoiCard({ moi }: { moi: Moi }) {
  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedView style={styles.header}>
        <ThemedText type="smallBold" style={styles.title}>
          {moi.title}
        </ThemedText>
        <ThemedView type="backgroundSelected" style={styles.tagPill}>
          <ThemedText type="small" themeColor="textSecondary">
            {moi.tag}
          </ThemedText>
        </ThemedView>
      </ThemedView>
      <ThemedText type="small" themeColor="textSecondary" numberOfLines={3}>
        {moi.content}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {new Date(moi.createdAt).toLocaleDateString()}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.one,
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: Spacing.two,
  },
  title: {
    flex: 1,
  },
  tagPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.five,
  },
});
