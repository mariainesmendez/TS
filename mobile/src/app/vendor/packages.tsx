import { FlatList, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type PackageCard } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { ListingCard } from "@/components/ListingCard";
import { Button, Empty, ErrorView, Loading, styles } from "@/components/ui";
import { space } from "@/lib/theme";

type VendorPkg = PackageCard & { status: string };

export default function VendorPackages() {
  const q = useQuery({ queryKey: ["vendor", "packages"], queryFn: () => api.get<{ packages: VendorPkg[] }>("/api/v1/vendor/packages"), staleTime: 0 });
  const newPkg = () => router.push({ pathname: "/vendor/package/[id]", params: { id: "new" } });

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={q.data!.packages}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
        refreshing={q.isRefetching}
        onRefresh={q.refetch}
        ListHeaderComponent={q.data!.packages.length ? <Button title="New package" icon="add" onPress={newPkg} style={{ marginBottom: space(4) }} /> : undefined}
        renderItem={({ item: p }) => (
          <ListingCard
            imageUrl={p.coverImageUrl}
            title={p.title}
            subtitle={p.status.toUpperCase()}
            meta={p.subcategory ?? p.category}
            price={formatPrice(p.basePriceCents, p.currency)}
            onPress={() => router.push({ pathname: "/vendor/package/[id]", params: { id: p.id } })}
          />
        )}
        ListEmptyComponent={<Empty icon="albums-outline" title="No packages yet" body="Create your first trip — it starts as a draft." action={<Button title="New package" icon="add" onPress={newPkg} />} />}
      />
    </View>
  );
}
