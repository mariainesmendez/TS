import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage, ApiError, type PackageDetail } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";
import { Calendar } from "@/components/Calendar";
import { InquiryForm } from "@/components/InquiryForm";
import { Button, Card, ErrorView, Field, Loading, styles } from "@/components/ui";
import { colors, radius, space } from "@/lib/theme";

export default function BookScreen() {
  const { slug, inquire } = useLocalSearchParams<{ slug: string; inquire?: string }>();
  const { me } = useAuth();
  const qc = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["package", slug],
    queryFn: () => api.get<PackageDetail>(`/api/v1/packages/${encodeURIComponent(slug)}`),
  });

  const [optionId, setOptionId] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [pax, setPax] = useState(1);
  const [name, setName] = useState(me?.user.name ?? "");
  const [email, setEmail] = useState(me?.user.email ?? "");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const option = data?.options.find((o) => o.id === (optionId ?? data.options[0]?.id));
  const slots = useMemo(() => {
    const m = new Map<string, { remaining: number; priceCents: number | null }>();
    for (const a of data?.availability ?? []) if (a.optionId === option?.id) m.set(a.date, a);
    return m;
  }, [data, option]);
  const slot = date ? slots.get(date) : undefined;
  const unitCents = slot?.priceCents ?? option?.priceCents ?? 0;
  const maxPax = Math.min(option?.maxPax ?? 1, slot?.remaining ?? Infinity);

  const book = useMutation({
    mutationFn: () =>
      api.post<{ voucherCode: string }>("/api/v1/bookings", {
        packageSlug: slug,
        optionId: option!.id,
        travelDate: date,
        pax,
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim() || undefined,
        notes: notes.trim() || undefined,
      }),
    onSuccess: ({ voucherCode }) => {
      qc.invalidateQueries({ queryKey: ["my-bookings"] });
      qc.invalidateQueries({ queryKey: ["package", slug] });
      router.dismissAll();
      router.push({ pathname: "/booking/[voucher]", params: { voucher: voucherCode, fresh: "1" } });
    },
  });

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorView message={errorMessage(error)} onRetry={refetch} />;

  if (inquire) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.pad} keyboardShouldPersistTaps="handled">
        <Text style={[styles.h2, { marginBottom: space(1) }]}>{data.package.title}</Text>
        <Text style={[styles.muted, { marginBottom: space(4) }]}>This trip is priced per group. Tell us your plans and we'll send a quote.</Text>
        <InquiryForm
          endpoint={`/api/v1/packages/${encodeURIComponent(slug)}/inquiry`}
          title="Ask for a price"
          extras={[
            { key: "travelDate", label: "Preferred date (optional)", placeholder: "YYYY-MM-DD" },
            { key: "pax", label: "Travellers (optional)", numeric: true },
          ]}
        />
      </ScrollView>
    );
  }

  const fieldErrors = book.error instanceof ApiError && book.error.code === "invalid_input" ? (book.error.detail as Record<string, string[]>) : {};
  const ready = option && date && pax >= 1 && name.trim() && email.trim();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={[styles.pad, { paddingBottom: 140 }]} keyboardShouldPersistTaps="handled">
        <Text style={styles.h2}>{data.package.title}</Text>

        {data.options.length > 1 && (
          <>
            <Text style={[styles.label, { marginTop: space(5) }]}>Option</Text>
            {data.options.map((o) => {
              const active = o.id === option?.id;
              return (
                <Pressable
                  key={o.id}
                  onPress={() => { setOptionId(o.id); setDate(null); setPax(1); }}
                  style={[s.option, active && { borderColor: colors.brand, backgroundColor: "#FEF2F2" }]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                >
                  <Ionicons name={active ? "radio-button-on" : "radio-button-off"} size={20} color={active ? colors.brand : colors.muted} />
                  <Text style={[styles.h3, { flex: 1, marginLeft: 10 }]}>{o.name}</Text>
                  <Text style={{ fontWeight: "700", color: colors.text }}>{formatPrice(o.priceCents, o.currency)}</Text>
                </Pressable>
              );
            })}
          </>
        )}

        <Text style={[styles.label, { marginTop: space(5) }]}>Travel date</Text>
        <Card>
          <Calendar value={date} onChange={(d) => { setDate(d); setPax((n) => Math.max(1, Math.min(n, slots.get(d)?.remaining ?? n))); }} isDisabled={(d) => slots.get(d)?.remaining === 0} />
        </Card>

        <Text style={[styles.label, { marginTop: space(5) }]}>Travellers</Text>
        <Card style={[styles.row, { justifyContent: "space-between" }]}>
          <Text style={styles.body}>{pax} {pax === 1 ? "person" : "people"}</Text>
          <View style={styles.row}>
            <Pressable onPress={() => setPax(Math.max(1, pax - 1))} style={s.step} accessibilityLabel="Fewer travellers" disabled={pax <= 1}>
              <Ionicons name="remove" size={20} color={pax <= 1 ? "#D1D5DB" : colors.text} />
            </Pressable>
            <Pressable onPress={() => setPax(Math.min(maxPax, pax + 1))} style={[s.step, { marginLeft: 8 }]} accessibilityLabel="More travellers" disabled={pax >= maxPax}>
              <Ionicons name="add" size={20} color={pax >= maxPax ? "#D1D5DB" : colors.text} />
            </Pressable>
          </View>
        </Card>
        {slot ? <Text style={styles.hint}>{slot.remaining} spots left on this date</Text> : null}

        <Text style={[styles.h3, { marginTop: space(6), marginBottom: space(3) }]}>Lead traveller</Text>
        <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" error={fieldErrors.customerName?.[0]} />
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={fieldErrors.customerEmail?.[0]} hint="We contact you here about this booking." />
        <Field label="Phone / WhatsApp (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" />
        <Field label="Notes for the operator (optional)" value={notes} onChangeText={setNotes} multiline placeholder="Dietary needs, pickup hotel, questions…" />

        <View style={s.note}>
          <Ionicons name="information-circle-outline" size={18} color={colors.warning} />
          <Text style={[styles.body, { flex: 1, marginLeft: 8, fontSize: 14 }]}>
            Reserve now, pay later: no payment is taken in the app. Tripshor will email you to confirm the booking and arrange payment.
          </Text>
        </View>
      </ScrollView>

      <View style={s.bar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.muted}>{date ? formatDate(date) : "Pick a date"}</Text>
          <Text style={s.total}>{formatPrice(unitCents * pax, option?.currency)}</Text>
        </View>
        <Button
          title={me ? "Reserve" : "Sign in to book"}
          disabled={!!me && !ready}
          loading={book.isPending}
          onPress={() => (me ? book.mutate() : router.push("/login"))}
        />
      </View>
      {book.isError && (
        <View style={s.errorToast}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>{errorMessage(book.error)}</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  option: { flexDirection: "row", alignItems: "center", padding: space(4), borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: "#fff", marginBottom: space(2) },
  step: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  note: { flexDirection: "row", alignItems: "flex-start", padding: space(3), borderRadius: radius.md, backgroundColor: "#FFFBEB", marginTop: space(2) },
  bar: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: colors.border, padding: space(4), paddingBottom: space(8) },
  total: { fontSize: 20, fontWeight: "800", color: colors.text },
  errorToast: { position: "absolute", left: space(4), right: space(4), bottom: 110, backgroundColor: colors.danger, padding: space(3), borderRadius: radius.md },
});
