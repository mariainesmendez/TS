import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { PackageCard as Pkg } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { colors, radius, space } from "@/lib/theme";
import { useToggleWishlist } from "@/lib/wishlist";

export function PackageCard({ pkg, variant = "list" }: { pkg: Pkg; variant?: "list" | "carousel" }) {
  const toggle = useToggleWishlist();
  const width = variant === "carousel" ? 260 : undefined;

  return (
    <View style={[s.card, { width }]}>
      <Pressable
        onPress={() => router.push({ pathname: "/package/[slug]", params: { slug: pkg.slug } })}
        style={({ pressed }) => pressed && { opacity: 0.92 }}
        accessibilityRole="button"
        accessibilityLabel={`${pkg.title}, ${formatPrice(pkg.basePriceCents, pkg.currency)}`}
      >
        <Image source={pkg.coverImageUrl ? { uri: pkg.coverImageUrl } : undefined} style={s.image} contentFit="cover" transition={150} placeholder={{ blurhash: "L6Pj0^jE.AyE_3t7t7R**0o#DgR4" }} />
        <View style={s.body}>
          {pkg.subcategory ? <Text style={s.eyebrow} numberOfLines={1}>{pkg.subcategory}</Text> : null}
          <Text style={s.title} numberOfLines={2}>{pkg.title}</Text>
          <View style={s.meta}>
            {pkg.duration ? (
              <Text style={s.metaText}>
                <Ionicons name="time-outline" size={13} /> {pkg.duration}
              </Text>
            ) : null}
            {pkg.ratingCount > 0 ? (
              <Text style={s.metaText}>
                <Ionicons name="star" size={13} color="#F59E0B" /> {pkg.ratingAvg.toFixed(1)} ({pkg.ratingCount})
              </Text>
            ) : null}
          </View>
          <Text style={s.price}>
            {pkg.basePriceCents > 0 ? <Text style={s.from}>From </Text> : null}
            {formatPrice(pkg.basePriceCents, pkg.currency)}
          </Text>
        </View>
      </Pressable>
      {/* Sibling of the card button, not nested in it, so each is its own control. */}
      <Pressable
        hitSlop={10}
        onPress={() => toggle(pkg.id)}
        style={s.heart}
        accessibilityRole="button"
        accessibilityLabel={pkg.wishlisted ? `Remove ${pkg.title} from saved` : `Save ${pkg.title}`}
      >
        <Ionicons name={pkg.wishlisted ? "heart" : "heart-outline"} size={20} color={pkg.wishlisted ? colors.brand : colors.text} />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: "100%", aspectRatio: 16 / 10, backgroundColor: "#E5E7EB" },
  heart: {
    position: "absolute",
    top: space(2),
    right: space(2),
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: { padding: space(3) },
  eyebrow: { fontSize: 12, fontWeight: "600", color: colors.accent, marginBottom: 2 },
  title: { fontSize: 16, fontWeight: "700", color: colors.text, lineHeight: 21 },
  meta: { flexDirection: "row", gap: space(3), marginTop: space(1) },
  metaText: { fontSize: 13, color: colors.muted },
  price: { fontSize: 17, fontWeight: "800", color: colors.text, marginTop: space(2) },
  from: { fontSize: 13, fontWeight: "500", color: colors.muted },
});
