import { router } from "expo-router";
import type { Ionicons } from "@expo/vector-icons";
import { Button, Empty } from "./ui";

export function SignInPrompt({ icon, title, body }: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }) {
  return <Empty icon={icon} title={title} body={body} action={<Button title="Sign in" onPress={() => router.push("/login")} style={{ minWidth: 200 }} />} />;
}
