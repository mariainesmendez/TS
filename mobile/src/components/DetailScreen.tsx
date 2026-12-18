import type { ReactNode } from "react";
import { Dimensions, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Image } from "expo-image";
import { styles } from "./ui";
import { colors, space } from "@/lib/theme";

const { width } = Dimensions.get("window");

/** Hero image + title block + body, shared by hotel / transport / guide detail. */
export function DetailScreen({
  imageUrl,
  eyebrow,
  title,
  meta,
  price,
  children,
}: {
  imageUrl: string | null;
  eyebrow?: string | null;
  title: string;
  meta?: (string | null | undefined)[];
  price?: string | null;
  children: ReactNode;
}) {
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled">
        {imageUrl ? <Image source={{ uri: imageUrl }} style={{ width, height: width * 0.62, backgroundColor: "#E5E7EB" }} contentFit="cover" transition={150} /> : null}
        <View style={styles.pad}>
          {eyebrow ? <Text style={{ color: colors.accent, fontWeight: "700", marginBottom: 4 }}>{eyebrow}</Text> : null}
          <Text style={styles.h1}>{title}</Text>
          {meta?.filter(Boolean).map((m, i) => (
            <Text key={i} style={[styles.muted, { marginTop: 4 }]}>{m}</Text>
          ))}
          {price ? <Text style={{ fontSize: 20, fontWeight: "800", color: colors.text, marginTop: space(3) }}>{price}</Text> : null}
          <View style={{ marginTop: space(5) }}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
