import { useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { API_URL, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, Field, styles } from "@/components/ui";
import { colors, space } from "@/lib/theme";

export default function SignupScreen() {
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signUp(name.trim(), email.trim(), password);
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
        <Text style={styles.h1}>Create your account</Text>
        <Text style={[styles.muted, { marginTop: 4, marginBottom: space(6) }]}>Book trips and keep your vouchers in one place.</Text>
        <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" textContentType="newPassword" hint="At least 8 characters." />
        {error && <Text style={[styles.error, { marginBottom: space(3) }]}>{error}</Text>}
        <Button title="Create account" onPress={submit} loading={busy} disabled={!name || !email || password.length < 8} />
        <Text style={[styles.muted, { marginTop: space(4), fontSize: 12, textAlign: "center" }]}>
          By continuing you agree to Tripshor's{" "}
          <Text style={{ color: colors.brand }} onPress={() => Linking.openURL(`${API_URL}/terms-conditions`)}>Terms</Text> and{" "}
          <Text style={{ color: colors.brand }} onPress={() => Linking.openURL(`${API_URL}/privacy-policy`)}>Privacy Policy</Text>.
        </Text>
        <Button title="Already have an account? Sign in" variant="ghost" onPress={() => router.replace("/login")} style={{ marginTop: space(3) }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
