import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type BookingSummary } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { Button, Card, ErrorView, Loading, SectionTitle, StatusBadge, styles } from "@/components/ui";
import { colors, space } from "@/lib/theme";

type Dashboard = {
  vendor: { id: string; businessName: string; status: string };
  stats: { packageCount: number; publishedCount: number; bookingCount: number; pendingBookingCount: number; totalRevenueCents: number };
  recentBookings: BookingSummary[];
};

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card style={{ width: "48%", marginBottom: space(3) }}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={{ fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 4 }}>{value}</Text>
    </Card>
  );
}

export default function VendorDashboard() {
  const q = useQuery({ queryKey: ["vendor", "dashboard"], queryFn: () => api.get<Dashboard>("/api/v1/vendor/dashboard"), staleTime: 0 });
  if (q.isLoading) return <Loading />;
  if (q.error || !q.data) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;
  const { vendor, stats, recentBookings } = q.data;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad} refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />}>
      <View style={[styles.row, { justifyContent: "space-between", marginBottom: space(4) }]}>
        <Text style={styles.h1}>{vendor.businessName}</Text>
        <StatusBadge status={vendor.status} />
      </View>
      {vendor.status === "pending" && (
        <Card style={{ backgroundColor: "#FFFBEB", borderColor: "#FDE68A", marginBottom: space(4) }}>
          <Text style={[styles.body, { fontSize: 14 }]}>Your account is awaiting approval. You can create draft packages now; publishing unlocks once Tripshor approves you.</Text>
        </Card>
      )}
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
        <Stat label="Revenue (confirmed)" value={formatPrice(stats.totalRevenueCents) === "Price on request" ? "$0" : formatPrice(stats.totalRevenueCents)} />
        <Stat label="Pending bookings" value={stats.pendingBookingCount} />
        <Stat label="Total bookings" value={stats.bookingCount} />
        <Stat label="Live packages" value={`${stats.publishedCount} / ${stats.packageCount}`} />
      </View>

      <View style={{ flexDirection: "row", gap: space(3), marginBottom: space(6) }}>
        <Button title="Packages" icon="albums-outline" variant="secondary" style={{ flex: 1 }} onPress={() => router.push("/vendor/packages")} />
        <Button title="New" icon="add" style={{ flex: 1 }} onPress={() => router.push({ pathname: "/vendor/package/[id]", params: { id: "new" } })} />
      </View>

      <SectionTitle action={<Pressable onPress={() => router.push("/vendor/bookings")}><Text style={{ color: colors.brand, fontWeight: "700" }}>See all</Text></Pressable>}>
        Recent bookings
      </SectionTitle>
      {recentBookings.length === 0 ? (
        <Text style={styles.muted}>No bookings yet.</Text>
      ) : (
        recentBookings.map((b) => (
          <Card key={b.id} style={{ marginBottom: space(3) }}>
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <Text style={[styles.h3, { flex: 1, marginRight: 8 }]} numberOfLines={1}>{b.packageTitle}</Text>
              <StatusBadge status={b.status} />
            </View>
            <Text style={[styles.muted, { marginTop: 4 }]}>
              <Ionicons name="person-outline" size={13} /> {b.customerName} · {formatDate(b.travelDate)} · {b.pax} pax
            </Text>
          </Card>
        ))
      )}
    </ScrollView>
  );
}
