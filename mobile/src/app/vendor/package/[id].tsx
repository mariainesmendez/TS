import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError, errorMessage, type Category } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, Chip, ErrorView, Field, Loading, StatusBadge, styles } from "@/components/ui";
import { colors, radius, space } from "@/lib/theme";

type VendorPackage = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description: string | null;
  category: string;
  subcategory: string | null;
  basePriceCents: number;
  currency: string;
  duration: string | null;
  highlights: string | null;
  itinerary: string | null;
  costIncludes: string | null;
  costExcludes: string | null;
  coverImageKey: string | null;
  coverImageUrl: string | null;
  status: "draft" | "published" | "archived";
};

type Meta = { categories: Category[]; subcategories: Record<string, string[]> };

const TEXT_FIELDS = ["title", "summary", "description", "duration", "highlights", "itinerary", "costIncludes", "costExcludes"] as const;
type Form = Record<(typeof TEXT_FIELDS)[number], string> & { category: string; subcategory: string; price: string };

const EMPTY: Form = { title: "", summary: "", description: "", duration: "", highlights: "", itinerary: "", costIncludes: "", costExcludes: "", category: "trekking", subcategory: "", price: "" };

export default function PackageEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === "new";
  const qc = useQueryClient();
  const { me } = useAuth();

  const meta = useQuery({ queryKey: ["meta"], queryFn: () => api.get<Meta>("/api/v1/meta"), staleTime: Infinity });
  const existing = useQuery({
    queryKey: ["vendor", "package", id],
    queryFn: () => api.get<{ package: VendorPackage }>(`/api/v1/vendor/packages/${id}`),
    enabled: !isNew,
  });

  const [form, setForm] = useState<Form>(EMPTY);
  const [cover, setCover] = useState<{ key: string; url: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const p = existing.data?.package;
    if (!p) return;
    setForm({
      title: p.title,
      summary: p.summary ?? "",
      description: p.description ?? "",
      duration: p.duration ?? "",
      highlights: p.highlights ?? "",
      itinerary: p.itinerary ?? "",
      costIncludes: p.costIncludes ?? "",
      costExcludes: p.costExcludes ?? "",
      category: p.category,
      subcategory: p.subcategory ?? "",
      price: p.basePriceCents ? String(p.basePriceCents / 100) : "",
    });
    if (p.coverImageKey && p.coverImageUrl) setCover({ key: p.coverImageKey, url: p.coverImageUrl });
  }, [existing.data]);

  const set = (k: keyof Form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const body = () => {
    const out: Record<string, unknown> = {
      title: form.title.trim(),
      category: form.category,
      basePriceCents: Math.round((Number(form.price.replace(/[^0-9.]/g, "")) || 0) * 100),
    };
    for (const k of TEXT_FIELDS) if (k !== "title" && form[k].trim()) out[k] = form[k].trim();
    if (form.subcategory) out.subcategory = form.subcategory;
    if (cover) out.coverImageKey = cover.key;
    return out;
  };

  const done = () => qc.invalidateQueries({ queryKey: ["vendor"] });

  const save = useMutation({
    mutationFn: async (status?: "draft" | "published") => {
      if (isNew) {
        const created = await api.post<{ id: string }>("/api/v1/vendor/packages", body());
        if (status === "published") await api.patch(`/api/v1/vendor/packages/${created.id}`, { status });
        return created.id;
      }
      await api.patch(`/api/v1/vendor/packages/${id}`, { ...body(), ...(status ? { status } : {}) });
      return id;
    },
    onSuccess: async (savedId) => {
      await done();
      if (isNew) router.replace({ pathname: "/vendor/package/[id]", params: { id: savedId } });
    },
  });

  const pickCover = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [16, 10], quality: 0.8 });
    if (result.canceled) return;
    const asset = result.assets[0];
    setUploading(true);
    try {
      const { key } = await api.upload(asset, "packages");
      setCover({ key, url: asset.uri });
    } catch (e) {
      const msg = e instanceof ApiError && e.code === "too_large" ? "That photo is over 5 MB." : errorMessage(e);
      Platform.OS === "web" ? globalThis.alert?.(msg) : Alert.alert("Upload failed", msg);
    } finally {
      setUploading(false);
    }
  };

  if (!isNew && existing.isLoading) return <Loading />;
  if (!isNew && existing.error) return <ErrorView message={errorMessage(existing.error)} onRetry={existing.refetch} />;

  const status = existing.data?.package.status ?? "draft";
  const approved = me?.vendor?.status === "approved";
  const fieldErrors = save.error instanceof ApiError && save.error.code === "invalid_input" ? (save.error.detail as Record<string, string[]>) : {};
  const subs = meta.data?.subcategories[form.category] ?? [];
  const canSave = form.title.trim().length >= 3 && !uploading;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{ title: isNew ? "New package" : "Edit package" }} />
      <ScrollView style={styles.screen} contentContainerStyle={[styles.pad, { paddingBottom: space(16) }]} keyboardShouldPersistTaps="handled">
        {!isNew && (
          <View style={[styles.row, { justifyContent: "space-between", marginBottom: space(4) }]}>
            <Text style={styles.muted}>Status</Text>
            <StatusBadge status={status} />
          </View>
        )}

        <Pressable onPress={pickCover} style={{ marginBottom: space(5) }} accessibilityRole="button" accessibilityLabel="Choose cover photo">
          {cover ? (
            <Image source={{ uri: cover.url }} style={{ width: "100%", aspectRatio: 16 / 10, borderRadius: radius.md }} contentFit="cover" />
          ) : (
            <View style={{ aspectRatio: 16 / 10, borderRadius: radius.md, borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.border, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" }}>
              <Ionicons name="image-outline" size={32} color={colors.muted} />
              <Text style={[styles.muted, { marginTop: 6 }]}>Add a cover photo</Text>
            </View>
          )}
          {uploading && <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(255,255,255,0.7)", borderRadius: radius.md }}><Loading /></View>}
        </Pressable>

        <Field label="Title" value={form.title} onChangeText={set("title")} error={fieldErrors.title?.[0]} />

        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(3) }}>
          {(meta.data?.categories ?? []).map((c) => (
            <Chip key={c.value} label={c.label} active={form.category === c.value} onPress={() => setForm((f) => ({ ...f, category: c.value, subcategory: "" }))} />
          ))}
        </ScrollView>
        {subs.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(4) }}>
            {subs.map((sc) => <Chip key={sc} label={sc} active={form.subcategory === sc} onPress={() => set("subcategory")(form.subcategory === sc ? "" : sc)} />)}
          </ScrollView>
        )}

        <View style={{ flexDirection: "row", gap: space(3) }}>
          <View style={{ flex: 1 }}>
            <Field label="Price per person (USD)" value={form.price} onChangeText={set("price")} keyboardType="decimal-pad" placeholder="0 = price on request" error={fieldErrors.basePriceCents?.[0]} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Duration" value={form.duration} onChangeText={set("duration")} placeholder="e.g. 12 Days" />
          </View>
        </View>
        <Field label="Short summary" value={form.summary} onChangeText={set("summary")} multiline />
        <Field label="Description" value={form.description} onChangeText={set("description")} multiline />
        <Field label="Highlights" value={form.highlights} onChangeText={set("highlights")} multiline hint="One per line." />
        <Field label="Itinerary" value={form.itinerary} onChangeText={set("itinerary")} multiline hint="One day per line." />
        <Field label="Cost includes" value={form.costIncludes} onChangeText={set("costIncludes")} multiline hint="One per line." />
        <Field label="Cost excludes" value={form.costExcludes} onChangeText={set("costExcludes")} multiline hint="One per line." />

        {save.isError && <Text style={[styles.error, { marginBottom: space(3) }]}>{errorMessage(save.error)}</Text>}
        {save.isSuccess && !save.isPending && <Text style={{ color: colors.success, fontWeight: "600", marginBottom: space(3) }}>Saved.</Text>}

        <Button title={isNew ? "Save as draft" : "Save changes"} variant="secondary" onPress={() => save.mutate(undefined)} loading={save.isPending && save.variables === undefined} disabled={!canSave} />
        {status === "published" ? (
          <Button title="Unpublish" variant="danger" style={{ marginTop: space(2) }} onPress={() => save.mutate("draft")} loading={save.isPending && save.variables === "draft"} />
        ) : (
          <Button
            title="Publish"
            style={{ marginTop: space(2) }}
            onPress={() => save.mutate("published")}
            loading={save.isPending && save.variables === "published"}
            disabled={!canSave || !approved}
          />
        )}
        {!approved && <Text style={[styles.hint, { textAlign: "center" }]}>Publishing unlocks once Tripshor approves your vendor account.</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
