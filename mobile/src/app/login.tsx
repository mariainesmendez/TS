import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, Field, styles } from "@/components/ui";
import { space } from "@/lib/theme";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      router.back();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={{ padding: space(6) }} keyboardShouldPersistTaps="handled">
        <Text style={styles.h1}>Welcome back</Text>
        <Text style={[styles.muted, { marginTop: 4, marginBottom: space(6) }]}>Sign in with your tripshor.com account.</Text>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" onSubmitEditing={submit} returnKeyType="go" />
        {error && <Text style={[styles.error, { marginBottom: space(3) }]}>{error}</Text>}
        <Button title="Sign in" onPress={submit} loading={busy} disabled={!email || !password} />
        <Button title="New to Tripshor? Create an account" variant="ghost" onPress={() => router.replace("/signup")} style={{ marginTop: space(3) }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
