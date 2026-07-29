import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView type="backgroundElement" style={styles.avatar}>
          <SymbolView
            tintColor={theme.textSecondary}
            name={{ ios: "person.crop.circle.fill", android: "account_circle", web: "account_circle" }}
            size={64}
          />
        </ThemedView>

        <ThemedView style={styles.info}>
          <ThemedText type="subtitle" style={styles.centerText}>
            Moi User
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.centerText}>
            moi.user@example.com
          </ThemedText>
        </ThemedView>

        <Pressable
          onPress={() => router.replace("/login")}
          style={({ pressed }) => [styles.logoutButton, { opacity: pressed ? 0.7 : 1 }]}
        >
          <SymbolView
            tintColor={theme.error}
            name={{ ios: "rectangle.portrait.and.arrow.right", android: "logout", web: "logout" }}
            size={16}
          />
          <ThemedText themeColor="error">Log out</ThemedText>
        </Pressable>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  safeArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset,
    maxWidth: MaxContentWidth,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    gap: Spacing.half,
  },
  centerText: {
    textAlign: "center",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    marginTop: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
});
