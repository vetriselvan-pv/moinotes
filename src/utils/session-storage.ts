import { Platform } from "react-native";

import type { AuthSession } from "@/services/auth-api";

// expo-secure-store has no web implementation, so we fall back to
// localStorage there. Native platforms get encrypted on-device storage.
const isWeb = Platform.OS === "web";
const SESSION_KEY = "moinote.session";

async function getItem(key: string): Promise<string | null> {
  if (isWeb) {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(key);
  }
  const SecureStore = await import("expo-secure-store");
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
    return;
  }
  const SecureStore = await import("expo-secure-store");
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (isWeb) {
    if (typeof localStorage !== "undefined") localStorage.removeItem(key);
    return;
  }
  const SecureStore = await import("expo-secure-store");
  await SecureStore.deleteItemAsync(key);
}

export async function getStoredSession(): Promise<AuthSession | null> {
  const raw = await getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as AuthSession) : null;
}

export async function setStoredSession(session: AuthSession): Promise<void> {
  await setItem(SESSION_KEY, JSON.stringify(session));
}

export async function clearStoredSession(): Promise<void> {
  await deleteItem(SESSION_KEY);
}
