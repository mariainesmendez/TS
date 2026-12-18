import { useState } from "react";
import { Dimensions, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type PackageDetail } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { useToggleWishlist } from "@/lib/wishlist";
import { Bullets, Button, Card, ErrorView, Loading, styles } from "@/components/ui";
import { colors, radius, space } from "@/lib/theme";

const { width } = Dimensions.get("window");

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: space(6) }}>
      <Text style={[styles.h2, { marginBottom: space(3) }]}>{title}</Text>
      {children}
    </View>
  );
}

export default function PackageScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const insets = useSafeAreaInsets();
  const { me } = useAuth();
  const toggle = useToggleWishlist();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showAllItinerary, setShowAllItinerary] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["package", slug],
    queryFn: () => api.get<PackageDetail>(`/api/v1/packages/${encodeURIComponent(slug)}`),
  });

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorView message={errorMessage(error)} onRetry={refetch} />;

  const { package: p, vendor, options, reviews } = data;
  const images = [p.coverImageUrl, ...p.gallery].filter((u, i, a): u is string => !!u && a.indexOf(u) === i);
  const bookable = options.length > 0 && p.basePriceCents > 0;
  const fromCents = options.length ? Math.min(...options.map((o) => o.priceCents)) : p.basePriceCents;
  const itinerary = showAllItinerary ? p.itinerary : p.itinerary.slice(0, 6);

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => toggle(p.id)} style={s.headerBtn} accessibilityLabel={p.wishlisted ? "Remove from saved" : "Save"}>
              <Ionicons name={p.wishlisted ? "heart" : "heart-outline"} size={22} color={p.wishlisted ? colors.brand : colors.text} />
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <FlatList
          horizontal
          pagingEnabled
          data={images.length ? images : [null]}
          keyExtractor={(u, i) => `${u}-${i}`}
          renderItem={({ item }) => (
            <Image source={item ? { uri: item } : undefined} style={{ width, height: width * 0.75, backgroundColor: "#E5E7EB" }} contentFit="cover" transition={150} />
          )}
          showsHorizontalScrollIndicator={false}
        />

        <View style={styles.pad}>
          {p.subcategory ? <Text style={s.eyebrow}>{p.subcategory}</Text> : null}
          <Text style={styles.h1}>{p.title}</Text>
          <View style={[styles.row, { gap: space(4), marginTop: space(2), flexWrap: "wrap" }]}>
            <Text style={styles.muted}><Ionicons name="location-outline" size={14} /> {p.destination}</Text>
            {p.duration ? <Text style={styles.muted}><Ionicons name="time-outline" size={14} /> {p.duration}</Text> : null}
            {p.ratingCount > 0 ? (
              <Text style={styles.muted}><Ionicons name="star" size={14} color="#F59E0B" /> {p.ratingAvg.toFixed(1)} · {p.ratingCount} reviews</Text>
            ) : null}
          </View>
          {vendor ? <Text style={[styles.muted, { marginTop: space(2) }]}>Operated by <Text style={{ fontWeight: "700", color: colors.text }}>{vendor.businessName}</Text></Text> : null}

          <View style={s.trust}>
            {[
              ["calendar-outline", "Free cancellation"],
              ["wallet-outline", "Reserve now, pay later"],
              ["shield-checkmark-outline", "Verified local operator"],
            ].map(([icon, label]) => (
              <View key={label} style={[styles.row, { marginBottom: 6 }]}>
                <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={16} color={colors.success} />
                <Text style={[styles.body, { marginLeft: 8, fontSize: 14 }]}>{label}</Text>
              </View>
            ))}
          </View>

          {p.overviewFacts.length > 0 && (
            <View style={s.facts}>
              {p.overviewFacts.map((f, i) => (
                <View key={i} style={s.fact}>
                  <Text style={s.factLabel}>{f.label}</Text>
                  <Text style={s.factValue}>{f.value}</Text>
                </View>
              ))}
            </View>
          )}

          {(p.summary || p.description) && (
            <Section title="Overview">
              <Text style={styles.body}>{p.description || p.summary}</Text>
            </Section>
          )}

          {p.highlights.length > 0 && (
            <Section title="Highlights">
              <Bullets items={p.highlights} icon="sparkles-outline" color={colors.accent} />
            </Section>
          )}

          {p.itinerary.length > 0 && (
            <Section title="Itinerary">
              {itinerary.map((line, i) => (
                <View key={i} style={s.step}>
                  <View style={s.dot}><Text style={s.dotText}>{i + 1}</Text></View>
                  <Text style={[styles.body, { flex: 1 }]}>{line}</Text>
                </View>
              ))}
              {p.itinerary.length > 6 && (
                <Button variant="ghost" title={showAllItinerary ? "Show less" : `Show all ${p.itinerary.length} days`} onPress={() => setShowAllItinerary(!showAllItinerary)} />
              )}
            </Section>
          )}

          {p.costIncludes.length > 0 && (
            <Section title="What's included">
              <Bullets items={p.costIncludes} />
            </Section>
          )}
          {p.costExcludes.length > 0 && (
            <Section title="Not included">
              <Bullets items={p.costExcludes} icon="close-circle" color={colors.muted} />
            </Section>
          )}

          {p.faqs.length > 0 && (
            <Section title="FAQs">
              {p.faqs.map((f, i) => (
                <Pressable key={i} onPress={() => setOpenFaq(openFaq === i ? null : i)} style={s.faq} accessibilityRole="button" accessibilityState={{ expanded: openFaq === i }}>
                  <View style={[styles.row, { justifyContent: "space-between" }]}>
                    <Text style={[styles.h3, { flex: 1, marginRight: 8 }]}>{f.question}</Text>
                    <Ionicons name={openFaq === i ? "chevron-up" : "chevron-down"} size={18} color={colors.muted} />
                  </View>
                  {openFaq === i && <Text style={[styles.body, { marginTop: 8 }]}>{f.answer}</Text>}
                </Pressable>
              ))}
            </Section>
          )}

          <Section title={`Reviews${reviews.length ? ` (${reviews.length})` : ""}`}>
            {reviews.length === 0 ? (
              <Text style={styles.muted}>No reviews yet.</Text>
            ) : (
              reviews.map((r) => (
                <Card key={r.id} style={{ marginBottom: space(3) }}>
                  <View style={[styles.row, { justifyContent: "space-between" }]}>
                    <Text style={styles.h3}>{r.authorName}</Text>
                    <Text style={{ color: "#F59E0B" }}>{"★".repeat(r.rating)}<Text style={{ color: "#E5E7EB" }}>{"★".repeat(5 - r.rating)}</Text></Text>
                  </View>
                  {r.title ? <Text style={[styles.h3, { marginTop: 6 }]}>{r.title}</Text> : null}
                  {r.body ? <Text style={[styles.body, { marginTop: 4 }]}>{r.body}</Text> : null}
                </Card>
              ))
            )}
          </Section>
        </View>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: insets.bottom + space(3) }]}>
        <View style={{ flex: 1 }}>
          {bookable ? (
            <>
              <Text style={styles.muted}>From</Text>
              <Text style={s.price}>{formatPrice(fromCents, p.currency)}<Text style={styles.muted}> / person</Text></Text>
            </>
          ) : (
            <Text style={styles.muted}>Price on request</Text>
          )}
        </View>
        <Button
          title={bookable ? "Check availability" : "Ask for price"}
          onPress={() => {
            if (!bookable) return router.push({ pathname: "/book/[slug]", params: { slug: p.slug, inquire: "1" } });
            if (!me) return router.push("/login");
            router.push({ pathname: "/book/[slug]", params: { slug: p.slug } });
          }}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  headerBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.92)", alignItems: "center", justifyContent: "center" },
  eyebrow: { color: colors.accent, fontWeight: "700", fontSize: 13, marginBottom: 4 },
  trust: { marginTop: space(4), padding: space(3), borderRadius: radius.md, backgroundColor: "#F0FDF4" },
  facts: { flexDirection: "row", flexWrap: "wrap", marginTop: space(4), borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: "#fff" },
  fact: { width: "50%", padding: space(3) },
  factLabel: { fontSize: 12, color: colors.muted },
  factValue: { fontSize: 14, fontWeight: "700", color: colors.text, marginTop: 2 },
  step: { flexDirection: "row", alignItems: "flex-start", marginBottom: space(3) },
  dot: { width: 26, height: 26, borderRadius: 13, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center", marginRight: space(3) },
  dotText: { fontSize: 12, fontWeight: "800", color: colors.brand },
  faq: { paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.border },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: space(4),
    paddingTop: space(3),
  },
  price: { fontSize: 20, fontWeight: "800", color: colors.text },
});
