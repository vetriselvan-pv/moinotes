import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { AnimatedPressable } from "@/components/animated-pressable";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { formatAmount, type Moi } from "@/services/moi-api";

export function MoiCard({ moi }: { moi: Moi }) {
  const router = useRouter();

  const isReceived = moi.direction === "received";
  const subtitle = [moi.relation, moi.villageName].filter(Boolean).join(" · ");

  return (
    <AnimatedPressable onPress={() => router.push(`/add-moi?id=${moi.id}`)}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.header}>
          <View style={styles.nameBlock}>
            <ThemedText type="smallBold" numberOfLines={1}>
              {moi.personName}
            </ThemedText>
            {subtitle ? (
              <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                {subtitle}
              </ThemedText>
            ) : null}
          </View>
          <ThemedText
            type="smallBold"
            themeColor={isReceived ? "success" : "error"}
            style={styles.amount}
          >
            {isReceived ? "+" : "−"} {formatAmount(moi)}
          </ThemedText>
        </View>

        <View style={styles.metaRow}>
          <ThemedView type="backgroundSelected" style={styles.pill}>
            <ThemedText type="small" themeColor="textSecondary">
              {isReceived ? "Received" : "Given"}
            </ThemedText>
          </ThemedView>
          {moi.functionName ? (
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.functionText}>
              {moi.functionName}
            </ThemedText>
          ) : null}
        </View>

        {moi.note ? (
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
            {moi.note}
          </ThemedText>
        ) : null}

        <ThemedText type="small" themeColor="textSecondary">
          {new Date(moi.date).toLocaleDateString()}
        </ThemedText>
      </ThemedView>
    </AnimatedPressable>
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
    alignItems: "flex-start",
    gap: Spacing.two,
  },
  nameBlock: {
    flex: 1,
    gap: Spacing.half,
  },
  amount: {
    textAlign: "right",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  pill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.five,
  },
  functionText: {
    flex: 1,
  },
});
