import { useState } from "react";
import { Text, View } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors } from "@/lib/theme";
import { Button, Card, Field, styles } from "./ui";

type Extra = { key: string; label: string; placeholder?: string; numeric?: boolean };

/**
 * Contact form for listings that are booked by inquiry (hotels, transport,
 * guides). Prefills name/email for signed-in users.
 */
export function InquiryForm({
  endpoint,
  title = "Send an inquiry",
  extras = [],
  messageRequired,
}: {
  endpoint: string;
  title?: string;
  extras?: Extra[];
  messageRequired?: boolean;
}) {
  const { me } = useAuth();
  const [values, setValues] = useState<Record<string, string>>({
    name: me?.user.name ?? "",
    email: me?.user.email ?? "",
  });
  const set = (k: string) => (v: string) => setValues((s) => ({ ...s, [k]: v }));

  const mutation = useMutation({
    mutationFn: () => {
      const body: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(values)) {
        if (!v.trim()) continue;
        const extra = extras.find((e) => e.key === k);
        body[k] = extra?.numeric ? Number(v) : v.trim();
      }
      return api.post(endpoint, body);
    },
  });

  if (mutation.isSuccess) {
    return (
      <Card style={{ backgroundColor: "#F0FDF4", borderColor: "#BBF7D0" }}>
        <Text style={[styles.h3, { color: colors.success }]}>Inquiry sent</Text>
        <Text style={[styles.body, { marginTop: 4 }]}>Our team will get back to you by email, usually within a day.</Text>
      </Card>
    );
  }

  const missing = !values.name?.trim() || !values.email?.trim() || (messageRequired && !values.message?.trim());

  return (
    <Card>
      <Text style={[styles.h2, { marginBottom: 12 }]}>{title}</Text>
      <Field label="Name" value={values.name} onChangeText={set("name")} autoComplete="name" />
      <Field label="Email" value={values.email} onChangeText={set("email")} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <Field label="Phone (optional)" value={values.phone ?? ""} onChangeText={set("phone")} keyboardType="phone-pad" autoComplete="tel" />
      {extras.map((e) => (
        <Field key={e.key} label={e.label} placeholder={e.placeholder} value={values[e.key] ?? ""} onChangeText={set(e.key)} keyboardType={e.numeric ? "number-pad" : "default"} />
      ))}
      <Field label={messageRequired ? "Message" : "Message (optional)"} value={values.message ?? ""} onChangeText={set("message")} multiline />
      {mutation.isError && <Text style={[styles.error, { marginBottom: 8 }]}>{errorMessage(mutation.error)}</Text>}
      <View>
        <Button title="Send inquiry" onPress={() => mutation.mutate()} loading={mutation.isPending} disabled={missing} />
      </View>
    </Card>
  );
}
