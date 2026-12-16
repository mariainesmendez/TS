import { useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type Category, type PackageCard as Pkg } from "@/lib/api";
import { PackageCard } from "@/components/PackageCard";
import { ErrorView, Loading, SectionTitle, styles } from "@/components/ui";
import { colors, radius, space } from "@/lib/theme";

type Home = {
  categories: Category[];
  sections: { title: string; category: string; packages: Pkg[] }[];
};

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  trekking: "trail-sign-outline",
  peak_climbing: "flag-outline",
  expedition: "compass-outline",
  tours: "map-outline",
  heli_tour: "airplane-outline",
  hiking: "walk-outline",
  vehicles: "car-outline",
  guide_porter: "people-outline",
  spa_massages: "leaf-outline",
};

// Some categories have their own listing screens rather than package search.
function categoryHref(value: string): Href {
  if (value === "vehicles") return "/transport";
  if (value === "guide_porter") return "/guides";
  return { pathname: "/explore", params: { category: value } };
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["home"],
    queryFn: () => api.get<Home>("/api/v1/home"),
  });

  return (
    <ScrollView
      style={styles.screen}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor="#fff" />}
    >
      <View style={[s.hero, { paddingTop: insets.top + space(4) }]}>
        <Image source={require("../../../assets/logo-white.png")} style={s.logo} contentFit="contain" accessibilityLabel="Tripshor" />
        <Text style={s.tagline}>Treks, tours & trusted local operators across Nepal</Text>
        <View style={s.search}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search treks, tours, regions…"
            placeholderTextColor="#9CA3AF"
            returnKeyType="search"
            onSubmitEditing={() => router.push({ pathname: "/explore", params: { q } })}
            style={s.searchInput}
            accessibilityLabel="Search"
          />
        </View>
      </View>

      <View style={s.categories}>
        {(data?.categories ?? []).map((c) => (
          <Pressable key={c.value} style={s.category} onPress={() => router.push(categoryHref(c.value))} accessibilityRole="button">
            <View style={s.categoryIcon}>
              <Ionicons name={CATEGORY_ICONS[c.value] ?? "pricetag-outline"} size={24} color={colors.brand} />
            </View>
            <Text style={s.categoryLabel} numberOfLines={2}>{c.label}</Text>
          </Pressable>
        ))}
        {data && (
          <Pressable style={s.category} onPress={() => router.push("/hotels")} accessibilityRole="button">
            <View style={s.categoryIcon}>
              <Ionicons name="bed-outline" size={24} color={colors.brand} />
            </View>
            <Text style={s.categoryLabel}>Hotels</Text>
          </Pressable>
        )}
      </View>

      {isLoading ? (
        <View style={{ height: 240 }}><Loading /></View>
      ) : error ? (
        <View style={{ height: 240 }}><ErrorView message={errorMessage(error)} onRetry={refetch} /></View>
      ) : (
        data!.sections.map((section) => (
          <View key={section.title} style={{ marginBottom: space(6) }}>
            <View style={{ paddingHorizontal: space(4) }}>
              <SectionTitle
                action={
                  <Pressable onPress={() => router.push({ pathname: "/explore", params: { category: section.category } })}>
                    <Text style={{ color: colors.brand, fontWeight: "700" }}>See all</Text>
                  </Pressable>
                }
              >
                {section.title}
              </SectionTitle>
            </View>
            <FlatList
              horizontal
              data={section.packages}
              keyExtractor={(p) => p.id}
              renderItem={({ item }) => <PackageCard pkg={item} variant="carousel" />}
              ItemSeparatorComponent={() => <View style={{ width: space(3) }} />}
              contentContainerStyle={{ paddingHorizontal: space(4) }}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        ))
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: colors.brand, paddingHorizontal: space(4), paddingBottom: space(6), borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  logo: { width: 150, height: 38 },
  tagline: { color: "#FFE4E4", fontSize: 15, marginTop: space(2), marginBottom: space(4) },
  search: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: radius.md, paddingHorizontal: space(3) },
  searchInput: { flex: 1, paddingVertical: space(3), paddingHorizontal: space(2), fontSize: 16, color: colors.text },
  categories: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: space(2), paddingVertical: space(5) },
  category: { width: "25%", alignItems: "center", marginBottom: space(4), paddingHorizontal: space(1) },
  categoryIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  categoryLabel: { fontSize: 12, fontWeight: "600", color: colors.text, textAlign: "center" },
});
