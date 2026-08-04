import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ProfileIcon } from "@/components/illustrations/profile-illustration";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    router.replace("/login");
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ProfileIcon size={112} />

        <ThemedView style={styles.info}>
          <ThemedText type="subtitle" style={styles.centerText}>
            {user?.name ?? "Moi User"}
          </ThemedText>
          {user?.email ? (
            <ThemedText themeColor="textSecondary" style={styles.centerText}>
              {user.email}
            </ThemedText>
          ) : null}
        </ThemedView>

        <Pressable
          onPress={() => router.push("/reset-password")}
          style={({ pressed }) => [styles.actionButton, { opacity: pressed ? 0.7 : 1 }]}
        >
          <SymbolView
            tintColor={theme.primary}
            name={{ ios: "lock", android: "lock", web: "lock" }}
            size={16}
          />
          <ThemedText themeColor="primary">Change Password</ThemedText>
        </Pressable>

        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [styles.actionButton, { opacity: pressed ? 0.7 : 1 }]}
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
  info: {
    gap: Spacing.half,
  },
  centerText: {
    textAlign: "center",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    marginTop: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
});
