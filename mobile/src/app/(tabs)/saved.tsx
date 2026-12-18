import { FlatList, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type PackageCard as Pkg } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PackageCard } from "@/components/PackageCard";
import { SignInPrompt } from "@/components/SignInPrompt";
import { Button, Empty, ErrorView, Loading, styles } from "@/components/ui";
import { space } from "@/lib/theme";

export default function SavedScreen() {
  const { me, loading } = useAuth();
  const q = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.get<{ packages: Pkg[] }>("/api/v1/me/wishlist"),
    enabled: !!me,
    staleTime: 0,
  });

  if (loading) return <Loading />;
  if (!me) return <SignInPrompt icon="heart-outline" title="Save trips you love" body="Sign in to keep a wishlist across your devices." />;
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={q.data!.packages}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <PackageCard pkg={item} />}
        ItemSeparatorComponent={() => <View style={{ height: space(4) }} />}
        contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
        refreshing={q.isRefetching}
        onRefresh={q.refetch}
        ListEmptyComponent={
          <Empty icon="heart-outline" title="No saved trips yet" body="Tap the heart on any trip to save it here." action={<Button title="Explore trips" onPress={() => router.push("/explore")} />} />
        }
      />
    </View>
  );
}
