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

import { ProfileIcon } from "@/components/illustrations/profile-illustration";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function TabsLayout() {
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
          <TabTrigger name="history" href="/history" asChild>
            <TabButton ios="note.text" web="notes">
              History
            </TabButton>
          </TabTrigger>
          <TabTrigger name="add-moi" href="/add-moi" asChild>
            <TabButton ios="plus.circle.fill" web="add_circle">
              Add Moi
            </TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon={(color) => <ProfileIcon variant="glyph" color={color} size={22} />}>
              Profile
            </TabButton>
          </TabTrigger>
        </BottomTabBar>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & {
  ios?: SFSymbol;
  web?: AndroidSymbol;
  /** Overrides the default SF Symbol icon with a custom-rendered one (e.g. an illustration). */
  icon?: (color: string) => ReactNode;
};

function TabButton({
  children,
  isFocused,
  ios,
  web,
  icon,
  ...props
}: TabButtonProps) {
  const theme = useTheme();
  const color = isFocused ? theme.text : theme.textSecondary;

  return (
    <Pressable {...props} style={styles.tabButtonPressable}>
      {icon ? (
        icon(color)
      ) : (
        <SymbolView tintColor={color} name={{ ios: ios!, web: web! }} size={22} />
      )}
      <ThemedText type="small" themeColor={isFocused ? "text" : "textSecondary"}>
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
