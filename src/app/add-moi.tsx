import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { createMoi, MOI_TAGS, type MoiTag } from "@/services/moi-api";

export default function AddMoiScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState<MoiTag>(MOI_TAGS[0]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      setError("Give your moi a title.");
      return;
    }
    setError("");
    setSaving(true);
    await createMoi({ title: title.trim(), content: content.trim(), tag });
    setSaving(false);
    setTitle("");
    setContent("");
    router.push("/notes");
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.form}
        >
          <ThemedView style={styles.heading}>
            <ThemedText type="title" style={styles.title}>
              Add New Moi
            </ThemedText>
            <ThemedText themeColor="textSecondary">Capture a new thought</ThemedText>
          </ThemedView>

          <ThemedView style={styles.field}>
            <ThemedText type="smallBold">Title</ThemedText>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
            />
          </ThemedView>

          <ThemedView style={styles.field}>
            <ThemedText type="smallBold">Details</ThemedText>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Write your moi..."
              placeholderTextColor={theme.textSecondary}
              multiline
              numberOfLines={6}
              style={[
                styles.input,
                styles.textArea,
                { backgroundColor: theme.backgroundElement, color: theme.text },
              ]}
            />
          </ThemedView>

          <ThemedView style={styles.field}>
            <ThemedText type="smallBold">Tag</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {MOI_TAGS.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setTag(item)}
                  style={[
                    styles.tagChip,
                    { backgroundColor: tag === item ? theme.primary : theme.backgroundElement },
                  ]}
                >
                  <ThemedText type="small" style={tag === item ? { color: theme.primaryText } : undefined}>
                    {item}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </ThemedView>

          {error ? (
            <ThemedText type="small" themeColor="error">
              {error}
            </ThemedText>
          ) : null}

          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: theme.primary, opacity: pressed || saving ? 0.7 : 1 },
            ]}
          >
            <ThemedText style={[styles.buttonText, { color: theme.primaryText }]}>
              {saving ? "Saving…" : "Save moi"}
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
    paddingBottom: BottomTabInset,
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
  textArea: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  tagChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
    marginRight: Spacing.two,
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
});
