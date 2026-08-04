import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { AnimatedPressable } from "@/components/animated-pressable";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { changePassword } from "@/services/auth-api";

export default function ResetPassword() {
  const theme = useTheme();
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!currentPassword) {
      setError("Enter your current password.");
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
      if (Platform.OS === "web") {
        window.alert("Password changed successfully!");
      } else {
        Alert.alert("Success", "Password changed successfully!");
      }
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.form}
        >
          <Animated.View
            entering={FadeInDown.duration(500)}
            style={styles.heading}
          >
            <ThemedText type="title" style={styles.title}>
              Change Password
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              Enter your current password and a new one
            </ThemedText>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.field}>
            <ThemedText type="smallBold">Current Password</ThemedText>
            <TextInput
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Current Password"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.input,
                { backgroundColor: theme.backgroundElement, color: theme.text },
              ]}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(180).duration(500)} style={styles.field}>
            <ThemedText type="smallBold">New Password</ThemedText>
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="New Password (at least 8 chars)"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.input,
                { backgroundColor: theme.backgroundElement, color: theme.text },
              ]}
            />
          </Animated.View>

          {error ? (
            <ThemedText type="small" themeColor="error">
              {error}
            </ThemedText>
          ) : null}

          <Animated.View entering={FadeInUp.delay(260).duration(500)}>
            <AnimatedPressable
              onPress={handleSubmit}
              disabled={submitting}
              style={[styles.button, { backgroundColor: theme.primary, opacity: submitting ? 0.7 : 1 }]}
            >
              <ThemedText style={[styles.buttonText, { color: theme.primaryText }]}>
                {submitting ? "Updating…" : "Change Password"}
              </ThemedText>
            </AnimatedPressable>
          </Animated.View>

          <Pressable onPress={() => router.back()} style={styles.toggleButton}>
            <ThemedText type="small" themeColor="textSecondary">
              Cancel
            </ThemedText>
          </Pressable>
        </KeyboardAvoidingView>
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
    paddingHorizontal: Spacing.four,
    maxWidth: MaxContentWidth,
    alignSelf: "center",
  },
  form: {
    gap: Spacing.four,
  },
  heading: {
    gap: Spacing.one,
    marginBottom: Spacing.two,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  field: {
    gap: Spacing.one,
  },
  input: {
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  button: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontWeight: "600",
  },
  toggleButton: {
    alignItems: "center",
    paddingVertical: Spacing.two,
  },
});
