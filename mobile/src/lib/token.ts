import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// The Better Auth session token lives in the iOS Keychain / Android
// Keystore. SecureStore has no web implementation, so the web preview
// (development only) falls back to localStorage.
const KEY = "tripshor.session";

export async function readToken(): Promise<string | null> {
  if (Platform.OS === "web") return globalThis.localStorage?.getItem(KEY) ?? null;
  return SecureStore.getItemAsync(KEY);
}

export async function writeToken(token: string | null) {
  if (Platform.OS === "web") {
    if (token) globalThis.localStorage?.setItem(KEY, token);
    else globalThis.localStorage?.removeItem(KEY);
    return;
  }
  if (token) await SecureStore.setItemAsync(KEY, token);
  else await SecureStore.deleteItemAsync(KEY);
}
