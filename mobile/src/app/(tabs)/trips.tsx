import { FlatList, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type BookingSummary } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";
import { SignInPrompt } from "@/components/SignInPrompt";
import { Button, Card, Empty, ErrorView, Loading, StatusBadge, styles } from "@/components/ui";
import { colors, space } from "@/lib/theme";

export default function TripsScreen() {
  const { me, loading } = useAuth();
  const q = useQuery({
    queryKey: ["my-bookings"],
    queryFn: () => api.get<{ bookings: BookingSummary[] }>("/api/v1/me/bookings"),
    enabled: !!me,
    staleTime: 0,
  });

  if (loading) return <Loading />;
  if (!me) return <SignInPrompt icon="ticket-outline" title="Your trips live here" body="Sign in to see your bookings and vouchers." />;
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={q.data!.bookings}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
        ItemSeparatorComponent={() => <View style={{ height: space(3) }} />}
        refreshing={q.isRefetching}
        onRefresh={q.refetch}
        renderItem={({ item: b }) => (
          <Pressable onPress={() => router.push({ pathname: "/booking/[voucher]", params: { voucher: b.voucherCode } })} accessibilityRole="button">
            <Card>
              <View style={[styles.row, { justifyContent: "space-between", alignItems: "flex-start" }]}>
                <Text style={[styles.h3, { flex: 1, marginRight: 8 }]} numberOfLines={2}>{b.packageTitle}</Text>
                <StatusBadge status={b.status} />
              </View>
              <Text style={[styles.muted, { marginTop: 6 }]}>
                <Ionicons name="calendar-outline" size={14} /> {formatDate(b.travelDate)} · {b.pax} {b.pax === 1 ? "traveller" : "travellers"}
              </Text>
              <View style={[styles.row, { justifyContent: "space-between", marginTop: 8 }]}>
                <Text style={{ fontWeight: "800", fontSize: 16, color: colors.text }}>{formatPrice(b.totalCents, b.currency)}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </View>
            </Card>
          </Pressable>
        )}
        ListEmptyComponent={
          <Empty icon="ticket-outline" title="No trips booked yet" body="When you book a trip, your voucher shows up here." action={<Button title="Find a trip" onPress={() => router.push("/explore")} />} />
        }
      />
    </View>
  );
}
