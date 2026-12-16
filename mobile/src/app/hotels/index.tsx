import { FlatList, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type Hotel } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { ListingCard } from "@/components/ListingCard";
import { Empty, ErrorView, Loading, styles } from "@/components/ui";
import { space } from "@/lib/theme";

export default function HotelsScreen() {
  const q = useQuery({ queryKey: ["hotels"], queryFn: () => api.get<{ hotels: Hotel[] }>("/api/v1/hotels") });
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;
  return (
    <View style={styles.screen}>
      <FlatList
        data={q.data!.hotels}
        keyExtractor={(h) => h.id}
        contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
        renderItem={({ item: h }) => (
          <ListingCard
            imageUrl={h.coverImageUrl}
            title={h.name}
            subtitle={h.starRating ? `${"★".repeat(h.starRating)} · ${h.destination}` : h.destination}
            meta={h.address}
            price={`${formatPrice(h.pricePerNightCents, h.currency)} / night`}
            onPress={() => router.push({ pathname: "/hotels/[slug]", params: { slug: h.slug } })}
          />
        )}
        ListEmptyComponent={<Empty icon="bed-outline" title="No hotels listed yet" />}
      />
    </View>
  );
}
