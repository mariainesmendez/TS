import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { colors, radius, space } from "@/lib/theme";

/** Horizontal image + text row used for hotels, transport and guides. */
export function ListingCard({
  imageUrl,
  title,
  subtitle,
  meta,
  price,
  onPress,
  round,
}: {
  imageUrl: string | null;
  title: string;
  subtitle?: string | null;
  meta?: string | null;
  price?: string | null;
  onPress: () => void;
  round?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.card, pressed && { opacity: 0.9 }]} accessibilityRole="button" accessibilityLabel={title}>
      <Image source={imageUrl ? { uri: imageUrl } : undefined} style={[s.image, round && { borderRadius: 48 }]} contentFit="cover" transition={150} />
      <View style={s.body}>
        <Text style={s.title} numberOfLines={2}>{title}</Text>
        {subtitle ? <Text style={s.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        {meta ? <Text style={s.meta} numberOfLines={2}>{meta}</Text> : null}
        {price ? <Text style={s.price}>{price}</Text> : null}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space(3),
    marginBottom: space(3),
  },
  image: { width: 96, height: 96, borderRadius: radius.md, backgroundColor: "#E5E7EB" },
  body: { flex: 1, marginLeft: space(3), justifyContent: "center" },
  title: { fontSize: 16, fontWeight: "700", color: colors.text },
  subtitle: { fontSize: 13, color: colors.accent, fontWeight: "600", marginTop: 2 },
  meta: { fontSize: 13, color: colors.muted, marginTop: 4 },
  price: { fontSize: 15, fontWeight: "800", color: colors.text, marginTop: 6 },
});
