import { StyleSheet } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { EmptyStateIllustration } from "@/components/illustrations/empty-state-illustration";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useFloatingBob } from "@/hooks/use-floating-bob";

export function EmptyState({ title, message }: { title: string; message: string }) {
  const floatStyle = useFloatingBob();

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
      <Animated.View style={floatStyle}>
        <EmptyStateIllustration size={140} />
      </Animated.View>
      <ThemedText type="smallBold" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.message}>
        {message}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.one,
    marginTop: Spacing.five,
    paddingHorizontal: Spacing.four,
  },
  title: {
    textAlign: "center",
  },
  message: {
    textAlign: "center",
  },
});
