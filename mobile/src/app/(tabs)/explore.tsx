import { useEffect, useState } from "react";
import { FlatList, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api, errorMessage, type Category, type PackageCard as Pkg } from "@/lib/api";
import { PackageCard } from "@/components/PackageCard";
import { Chip, Empty, ErrorView, Loading, styles } from "@/components/ui";
import { colors, radius, space } from "@/lib/theme";

type Meta = { categories: Category[]; subcategories: Record<string, string[]> };
type Page = { packages: Pkg[]; nextPage: number | null };

// Categories that are listed as packages (vehicles and guides have their own screens).
const PACKAGE_CATEGORIES = new Set(["trekking", "peak_climbing", "expedition", "tours", "heli_tour", "hiking", "spa_massages"]);

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ q?: string; category?: string }>();
  const [input, setInput] = useState(params.q ?? "");
  const [q, setQ] = useState(params.q ?? "");
  const [category, setCategory] = useState(params.category ?? "");
  const [subcategory, setSubcategory] = useState("");

  // Arriving again from Home with new params replaces the filters.
  useEffect(() => {
    if (params.q !== undefined) {
      setInput(params.q);
      setQ(params.q);
    }
    if (params.category !== undefined) {
      setCategory(params.category);
      setSubcategory("");
    }
  }, [params.q, params.category]);

  // Debounce typing so each keystroke isn't a D1 query.
  useEffect(() => {
    const t = setTimeout(() => setQ(input.trim()), 350);
    return () => clearTimeout(t);
  }, [input]);

  const meta = useQuery({ queryKey: ["meta"], queryFn: () => api.get<Meta>("/api/v1/meta"), staleTime: Infinity });

  const list = useInfiniteQuery({
    queryKey: ["packages", { q, category, subcategory }],
    queryFn: ({ pageParam }) => {
      const sp = new URLSearchParams({ page: String(pageParam) });
      if (q) sp.set("q", q);
      if (category) sp.set("category", category);
      if (subcategory) sp.set("subcategory", subcategory);
      return api.get<Page>(`/api/v1/packages?${sp}`);
    },
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextPage,
  });

  const items = list.data?.pages.flatMap((p) => p.packages) ?? [];
  const subs = category ? (meta.data?.subcategories[category] ?? []) : [];

  return (
    <View style={styles.screen}>
      <View style={s.top}>
        <View style={s.search}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Search treks, tours, regions…"
            placeholderTextColor="#9CA3AF"
            returnKeyType="search"
            clearButtonMode="while-editing"
            style={s.input}
            accessibilityLabel="Search packages"
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
          <Chip label="All" active={!category} onPress={() => { setCategory(""); setSubcategory(""); }} />
          {(meta.data?.categories ?? [])
            .filter((c) => PACKAGE_CATEGORIES.has(c.value))
            .map((c) => (
              <Chip key={c.value} label={c.label} active={category === c.value} onPress={() => { setCategory(c.value); setSubcategory(""); }} />
            ))}
        </ScrollView>
        {subs.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[s.chips, { paddingTop: 0 }]}>
            {subs.map((sc) => (
              <Chip key={sc} label={sc} active={subcategory === sc} onPress={() => setSubcategory(subcategory === sc ? "" : sc)} />
            ))}
          </ScrollView>
        )}
      </View>

      {list.isLoading ? (
        <Loading />
      ) : list.error ? (
        <ErrorView message={errorMessage(list.error)} onRetry={list.refetch} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PackageCard pkg={item} />}
          ItemSeparatorComponent={() => <View style={{ height: space(4) }} />}
          contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
          onEndReached={() => list.hasNextPage && !list.isFetchingNextPage && list.fetchNextPage()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={list.isFetchingNextPage ? <View style={{ height: 80 }}><Loading /></View> : undefined}
          ListEmptyComponent={<Empty icon="search-outline" title="No trips found" body="Try a different search or category." />}
          keyboardDismissMode="on-drag"
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  top: { backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: colors.border },
  search: { flexDirection: "row", alignItems: "center", margin: space(4), marginBottom: 0, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space(3) },
  input: { flex: 1, paddingVertical: space(3), paddingHorizontal: space(2), fontSize: 16, color: colors.text },
  chips: { paddingHorizontal: space(4), paddingVertical: space(3) },
});
