import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeIn } from "react-native-reanimated";

import { AnimatedPressable } from "@/components/animated-pressable";
import { SuccessCheckmark } from "@/components/illustrations/success-checkmark";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import {
  createMoi,
  deleteMoi,
  fetchMoiById,
  MOI_DIRECTIONS,
  MOI_TYPES,
  updateMoi,
  type MoiDirection,
  type MoiType,
} from "@/services/moi-api";

function toDateInput(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function fromDateInput(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const date = new Date(`${value.trim()}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date.getTime();
}

export default function AddMoiScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = Boolean(id);

  const [personName, setPersonName] = useState("");
  const [villageName, setVillageName] = useState("");
  const [relation, setRelation] = useState("");
  const [functionName, setFunctionName] = useState("");
  const [direction, setDirection] = useState<MoiDirection>("received");
  const [type, setType] = useState<MoiType>("cash");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(toDateInput(Date.now()));
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetchMoiById(id).then((moi) => {
      if (cancelled) return;
      if (!moi) {
        setLoadError(true);
        setLoading(false);
        return;
      }
      setPersonName(moi.personName);
      setVillageName(moi.villageName);
      setRelation(moi.relation);
      setFunctionName(moi.functionName);
      setDirection(moi.direction);
      setType(moi.type);
      setAmount(String(moi.amount));
      setDate(toDateInput(moi.date));
      setNote(moi.note ?? "");
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const resetForm = () => {
    setPersonName("");
    setVillageName("");
    setRelation("");
    setFunctionName("");
    setDirection("received");
    setType("cash");
    setAmount("");
    setDate(toDateInput(Date.now()));
    setNote("");
  };

  const handleSave = async () => {
    if (!personName.trim()) {
      setError("Enter the person's name.");
      return;
    }
    if (!villageName.trim()) {
      setError("Enter the village name.");
      return;
    }
    if (!relation.trim()) {
      setError("Enter the relation.");
      return;
    }
    if (!functionName.trim()) {
      setError("Enter the function or event name.");
      return;
    }
    const amountValue = Number(amount);
    if (!amount.trim() || Number.isNaN(amountValue) || amountValue <= 0) {
      setError(type === "cash" ? "Enter a valid amount." : "Enter a valid weight in grams.");
      return;
    }
    const dateValue = fromDateInput(date);
    if (dateValue === null) {
      setError("Enter the date as YYYY-MM-DD.");
      return;
    }

    setError("");
    setSaving(true);
    const input = {
      personName: personName.trim(),
      villageName: villageName.trim(),
      relation: relation.trim(),
      functionName: functionName.trim(),
      direction,
      type,
      amount: amountValue,
      note: note.trim() || undefined,
      date: dateValue,
    };

    try {
      if (isEditing && id) {
        await updateMoi(id, input);
      } else {
        await createMoi(input);
      }
    } catch (err) {
      setSaving(false);
      setError(err instanceof Error ? err.message : "Couldn't save. Try again.");
      return;
    }

    setSaving(false);
    resetForm();
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      router.push("/history");
    }, 900);
  };

  const handleDelete = () => {
    if (!id) return;

    const doDelete = async () => {
      try {
        await deleteMoi(id);
        router.push("/history");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't delete. Try again.");
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm("Remove this entry? This can't be undone.")) {
        doDelete();
      }
      return;
    }

    Alert.alert("Delete moi", "Remove this entry? This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: doDelete,
      },
    ]);
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} />
      </ThemedView>
    );
  }

  if (loadError) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={[styles.safeArea, styles.loadErrorContainer]}>
          <ThemedText themeColor="error">Couldn't load this entry.</ThemedText>
          <Pressable onPress={() => router.push("/history")}>
            <ThemedText themeColor="primary">Back to History</ThemedText>
          </Pressable>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.form}
          >
            <ThemedView style={styles.heading}>
              <ThemedText type="title" style={styles.title}>
                {isEditing ? "Edit Moi" : "Add New Moi"}
              </ThemedText>
              <ThemedText themeColor="textSecondary">
                {isEditing ? "Update this entry" : "Record a moi given or received"}
              </ThemedText>
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">Direction</ThemedText>
              <ThemedView style={styles.segmentRow}>
                {MOI_DIRECTIONS.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setDirection(item)}
                    style={[
                      styles.segment,
                      { backgroundColor: direction === item ? theme.primary : theme.backgroundElement },
                    ]}
                  >
                    <ThemedText
                      type="smallBold"
                      style={direction === item ? { color: theme.primaryText } : undefined}
                    >
                      {item === "received" ? "Received" : "Given"}
                    </ThemedText>
                  </Pressable>
                ))}
              </ThemedView>
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">Person&apos;s name</ThemedText>
              <TextInput
                value={personName}
                onChangeText={setPersonName}
                placeholder="e.g. Kumar"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
              />
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">Village</ThemedText>
              <TextInput
                value={villageName}
                onChangeText={setVillageName}
                placeholder="e.g. Alagapuram"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
              />
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">Relation</ThemedText>
              <TextInput
                value={relation}
                onChangeText={setRelation}
                placeholder="e.g. Cousin, Friend, Neighbor"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
              />
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">Function / event</ThemedText>
              <TextInput
                value={functionName}
                onChangeText={setFunctionName}
                placeholder="e.g. Priya's Wedding"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
              />
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">Type</ThemedText>
              <ThemedView style={styles.segmentRow}>
                {MOI_TYPES.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setType(item)}
                    style={[
                      styles.segment,
                      { backgroundColor: type === item ? theme.primary : theme.backgroundElement },
                    ]}
                  >
                    <ThemedText type="smallBold" style={type === item ? { color: theme.primaryText } : undefined}>
                      {item === "cash" ? "Cash" : "Gold"}
                    </ThemedText>
                  </Pressable>
                ))}
              </ThemedView>
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">{type === "cash" ? "Amount (₹)" : "Weight (grams)"}</ThemedText>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder={type === "cash" ? "e.g. 5001" : "e.g. 4"}
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
                style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
              />
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">Date</ThemedText>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
              />
            </ThemedView>

            <ThemedView style={styles.field}>
              <ThemedText type="smallBold">Note (optional)</ThemedText>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Anything else worth remembering..."
                placeholderTextColor={theme.textSecondary}
                multiline
                numberOfLines={4}
                style={[
                  styles.input,
                  styles.textArea,
                  { backgroundColor: theme.backgroundElement, color: theme.text },
                ]}
              />
            </ThemedView>

            {error ? (
              <ThemedText type="small" themeColor="error">
                {error}
              </ThemedText>
            ) : null}

            <AnimatedPressable
              onPress={handleSave}
              disabled={saving}
              style={[styles.button, { backgroundColor: theme.primary, opacity: saving ? 0.7 : 1 }]}
            >
              <ThemedText style={[styles.buttonText, { color: theme.primaryText }]}>
                {saving ? "Saving…" : isEditing ? "Save changes" : "Save moi"}
              </ThemedText>
            </AnimatedPressable>

            {isEditing ? (
              <Pressable onPress={handleDelete} style={({ pressed }) => [styles.deleteButton, { opacity: pressed ? 0.7 : 1 }]}>
                <ThemedText themeColor="error">Delete entry</ThemedText>
              </Pressable>
            ) : null}
          </KeyboardAvoidingView>
        </ScrollView>

        {showSuccess ? (
          <Animated.View entering={FadeIn.duration(200)} style={[styles.successOverlay, { backgroundColor: theme.background }]}>
            <SuccessCheckmark size={96} />
            <ThemedText type="smallBold" style={styles.successText}>
              Saved!
            </ThemedText>
          </Animated.View>
        ) : null}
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
    paddingBottom: BottomTabInset,
  },
  loadErrorContainer: {
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.two,
  },
  form: {
    gap: Spacing.four,
    paddingBottom: Spacing.five,
  },
  heading: {
    gap: Spacing.one,
    marginTop: Spacing.three,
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
    minHeight: 100,
    textAlignVertical: "top",
  },
  segmentRow: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    alignItems: "center",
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
  deleteButton: {
    alignItems: "center",
    paddingVertical: Spacing.two,
  },
  successOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
  },
  successText: {
    fontSize: 20,
  },
});
