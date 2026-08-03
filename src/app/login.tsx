import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { AnimatedPressable } from "@/components/animated-pressable";
import { GiftIllustration } from "@/components/illustrations/gift-illustration";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/use-auth";
import { useFloatingBob } from "@/hooks/use-floating-bob";
import { useTheme } from "@/hooks/use-theme";

export default function Login() {
  const theme = useTheme();
  const router = useRouter();
  const { signIn, signUp } = useAuth();
  const floatStyle = useFloatingBob();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  const handleSubmit = async () => {
    if (isRegister && !name.trim()) {
      setError("Enter your name.");
      return;
    }
    if (!email.trim() || !password) {
      setError("Enter both email and password.");
      return;
    }
    if (isRegister && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      if (isRegister) {
        await signUp(name.trim(), email.trim(), password);
      } else {
        await signIn(email.trim(), password);
      }
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMode = () => {
    setError("");
    setMode(isRegister ? "login" : "register");
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.form}
        >
          <Animated.View entering={FadeInDown.duration(500)} style={styles.illustration}>
            <Animated.View style={floatStyle}>
              <GiftIllustration size={140} />
            </Animated.View>
          </Animated.View>

          <Animated.View
            key={`heading-${mode}`}
            entering={FadeInDown.delay(100).duration(500)}
            style={styles.heading}
          >
            <ThemedText type="title" style={styles.title}>
              {isRegister ? "Create account" : "Welcome back"}
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              {isRegister ? "Sign up to start tracking your moi" : "Sign in to continue"}
            </ThemedText>
          </Animated.View>

          {isRegister ? (
            <Animated.View entering={FadeInDown.delay(180).duration(500)} style={styles.field}>
              <ThemedText type="smallBold">Name</ThemedText>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={theme.textSecondary}
                autoCorrect={false}
                style={[
                  styles.input,
                  { backgroundColor: theme.backgroundElement, color: theme.text },
                ]}
              />
            </Animated.View>
          ) : null}

          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.field}>
            <ThemedText type="smallBold">Email</ThemedText>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              style={[
                styles.input,
                { backgroundColor: theme.backgroundElement, color: theme.text },
              ]}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(280).duration(500)} style={styles.field}>
            <ThemedText type="smallBold">Password</ThemedText>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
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

          <Animated.View entering={FadeInUp.delay(360).duration(500)}>
            <AnimatedPressable
              onPress={handleSubmit}
              disabled={submitting}
              style={[styles.button, { backgroundColor: theme.primary, opacity: submitting ? 0.7 : 1 }]}
            >
              <ThemedText style={[styles.buttonText, { color: theme.primaryText }]}>
                {submitting ? (isRegister ? "Creating account…" : "Signing in…") : isRegister ? "Create account" : "Log in"}
              </ThemedText>
            </AnimatedPressable>
          </Animated.View>

          <Pressable onPress={toggleMode} style={styles.toggleButton}>
            <ThemedText type="small" themeColor="textSecondary">
              {isRegister ? "Already have an account? " : "Don't have an account? "}
              <ThemedText type="small" themeColor="primary">
                {isRegister ? "Log in" : "Sign up"}
              </ThemedText>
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
  illustration: {
    alignItems: "center",
    marginBottom: Spacing.one,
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
