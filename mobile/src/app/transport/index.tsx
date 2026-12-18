import { useState } from "react";
import { FlatList, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type Vehicle } from "@/lib/api";
import { vehiclePrice } from "@/lib/format";
import { ListingCard } from "@/components/ListingCard";
import { Chip, Empty, ErrorView, Loading, styles } from "@/components/ui";
import { colors, space } from "@/lib/theme";

const TABS = [
  { value: "transfer", label: "Transfers" },
  { value: "day_tour", label: "Day tours" },
  { value: "tour_package", label: "Tour packages" },
] as const;

export default function TransportScreen() {
  const [tripType, setTripType] = useState<(typeof TABS)[number]["value"]>("transfer");
  const q = useQuery({
    queryKey: ["transport", tripType],
    queryFn: () => api.get<{ vehicles: Vehicle[] }>(`/api/v1/transport?tripType=${tripType}`),
  });

  return (
    <View style={styles.screen}>
      <View style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: space(4) }}>
          {TABS.map((t) => <Chip key={t.value} label={t.label} active={tripType === t.value} onPress={() => setTripType(t.value)} />)}
        </ScrollView>
      </View>
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />
      ) : (
        <FlatList
          data={q.data!.vehicles.filter((v) => v.slug)}
          keyExtractor={(v) => v.id}
          contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
          renderItem={({ item: v }) => (
            <ListingCard
              imageUrl={v.coverImageUrl}
              title={v.title}
              subtitle={v.vehicleTypeLabel}
              meta={v.distanceLabel ?? ([v.fromLocation, v.toLocation].filter(Boolean).join(" → ") || null)}
              price={vehiclePrice(v)}
              onPress={() => router.push({ pathname: "/transport/[slug]", params: { slug: v.slug! } })}
            />
          )}
          ListEmptyComponent={<Empty icon="car-outline" title="Nothing listed here yet" />}
        />
      )}
    </View>
  );
}
