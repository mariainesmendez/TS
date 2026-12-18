import { useState } from "react";
import { FlatList, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type Guide } from "@/lib/api";
import { GUIDE_TYPE } from "@/lib/format";
import { ListingCard } from "@/components/ListingCard";
import { Chip, Empty, ErrorView, Loading, styles } from "@/components/ui";
import { colors, space } from "@/lib/theme";

const TABS = [
  { value: "trekking_guide", label: "Trekking" },
  { value: "tour_guide", label: "Tour" },
  { value: "climbing_guide", label: "Climbing" },
] as const;

export default function GuidesScreen() {
  const [category, setCategory] = useState<(typeof TABS)[number]["value"]>("trekking_guide");
  const q = useQuery({
    queryKey: ["guides", category],
    queryFn: () => api.get<{ guides: Guide[] }>(`/api/v1/guides?category=${category}`),
  });

  return (
    <View style={styles.screen}>
      <View style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: space(4) }}>
          {TABS.map((t) => <Chip key={t.value} label={t.label} active={category === t.value} onPress={() => setCategory(t.value)} />)}
        </ScrollView>
      </View>
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={q.data!.guides.filter((g) => g.slug)}
          keyExtractor={(g) => g.id}
          contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
          renderItem={({ item: g }) => (
            <ListingCard
              round
              imageUrl={g.photoUrl}
              title={g.name}
              subtitle={`${GUIDE_TYPE[g.type]}${g.yearsExperience ? ` · ${g.yearsExperience} yrs` : ""}`}
              meta={`Speaks ${g.languages}`}
              onPress={() => router.push({ pathname: "/guides/[slug]", params: { slug: g.slug! } })}
            />
          )}
          ListEmptyComponent={<Empty icon="people-outline" title="No guides listed here yet" />}
        />
      )}
    </View>
  );
}
