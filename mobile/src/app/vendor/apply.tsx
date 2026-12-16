import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, Field, styles } from "@/components/ui";
import { space } from "@/lib/theme";

export default function VendorApplyScreen() {
  const { me, refresh } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState({ businessName: "", contactEmail: me?.user.email ?? "", contactPhone: "", country: "Nepal", description: "" });
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const apply = useMutation({
    mutationFn: () => {
      const body = Object.fromEntries(Object.entries(form).filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim()]));
      return api.post("/api/v1/vendor/apply", body);
    },
    onSuccess: async () => {
      await refresh();
      qc.invalidateQueries({ queryKey: ["vendor"] });
      router.replace("/vendor");
    },
  });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: space(6) }} keyboardShouldPersistTaps="handled">
      <Text style={styles.h1}>List your trips on Tripshor</Text>
      <Text style={[styles.muted, { marginTop: 4, marginBottom: space(6) }]}>
        Tell us about your business. You can start adding packages right away; Tripshor reviews your account before they go live.
      </Text>
      <Field label="Business name" value={form.businessName} onChangeText={set("businessName")} />
      <Field label="Contact email" value={form.contactEmail} onChangeText={set("contactEmail")} keyboardType="email-address" autoCapitalize="none" />
      <Field label="Phone (optional)" value={form.contactPhone} onChangeText={set("contactPhone")} keyboardType="phone-pad" />
      <Field label="Country" value={form.country} onChangeText={set("country")} />
      <Field label="About your business (optional)" value={form.description} onChangeText={set("description")} multiline />
      {apply.isError && <Text style={[styles.error, { marginBottom: space(3) }]}>{errorMessage(apply.error)}</Text>}
      <Button title="Submit application" onPress={() => apply.mutate()} loading={apply.isPending} disabled={form.businessName.trim().length < 2 || !form.contactEmail.trim()} />
    </ScrollView>
  );
}
