import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from "expo-router/ui";
import { SymbolView, type AndroidSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, type ViewStyle } from "react-native";
import type { SFSymbol } from "sf-symbols-typescript";

import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <BottomTabBar>
          <TabTrigger name="index" href="/" asChild>
            <TabButton ios="magnifyingglass" web="search">
              Search
            </TabButton>
          </TabTrigger>
          <TabTrigger name="notes" href="/notes" asChild>
            <TabButton ios="note.text" web="notes">
              Notes
            </TabButton>
          </TabTrigger>
          <TabTrigger name="add-moi" href="/add-moi" asChild>
            <TabButton ios="plus.circle.fill" web="add_circle">
              Add Moi
            </TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton ios="person.circle" web="person">
              Profile
            </TabButton>
          </TabTrigger>
        </BottomTabBar>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & {
  ios: SFSymbol;
  web: AndroidSymbol;
};

function TabButton({
  children,
  isFocused,
  ios,
  web,
  ...props
}: TabButtonProps) {
  const theme = useTheme();

  return (
    <Pressable {...props} style={styles.tabButtonPressable}>
      <SymbolView
        tintColor={isFocused ? theme.text : theme.textSecondary}
        name={{ ios, web }}
        size={22}
      />
      <ThemedText
        type="small"
        themeColor={isFocused ? "text" : "textSecondary"}
      >
        {children}
      </ThemedText>
    </Pressable>
  );
}

function BottomTabBar({ children }: { children?: ReactNode }) {
  const theme = useTheme();

  return (
    <ThemedView
      type="background"
      style={[styles.bar, { borderTopColor: theme.backgroundSelected }]}
    >
      <ThemedView style={styles.barInner}>{children}</ThemedView>
    </ThemedView>
  );
}

const fixed: ViewStyle["position"] = "fixed" as ViewStyle["position"];

const styles = StyleSheet.create({
  slot: {
    flex: 1,
  },
  bar: {
    position: fixed,
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
  barInner: {
    flexDirection: "row",
    width: "100%",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
  },
  tabButtonPressable: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.half,
    paddingVertical: Spacing.two,
  },
});
