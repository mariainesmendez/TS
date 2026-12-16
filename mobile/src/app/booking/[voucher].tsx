import { ScrollView, Share, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { Button, Card, ErrorView, Loading, StatusBadge, styles } from "@/components/ui";
import { colors, radius, space } from "@/lib/theme";

type Voucher = {
  booking: {
    voucherCode: string;
    travelDate: string;
    pax: number;
    totalCents: number;
    currency: string;
    status: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string | null;
    notes: string | null;
  };
  package: { slug: string; title: string; coverImageUrl: string | null; duration: string | null } | null;
  optionName: string | null;
};

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={[styles.row, { justifyContent: "space-between", paddingVertical: 8 }]}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={[styles.body, { fontWeight: "600", color: colors.text, flexShrink: 1, textAlign: "right", marginLeft: 12 }]}>{value}</Text>
    </View>
  );
}

export default function VoucherScreen() {
  const { voucher, fresh } = useLocalSearchParams<{ voucher: string; fresh?: string }>();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["booking", voucher],
    queryFn: () => api.get<Voucher>(`/api/v1/bookings/${encodeURIComponent(voucher)}`),
  });

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorView message={errorMessage(error)} onRetry={refetch} />;
  const { booking: b, package: p } = data;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.pad}>
      {fresh && (
        <View style={{ alignItems: "center", marginBottom: space(5) }}>
          <Ionicons name="checkmark-circle" size={56} color={colors.success} />
          <Text style={[styles.h1, { marginTop: 8 }]}>Booking received</Text>
          <Text style={[styles.muted, { textAlign: "center", marginTop: 4 }]}>Tripshor will confirm with the operator and contact you at {b.customerEmail}. Your voucher is always here under Trips.</Text>
        </View>
      )}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        {p?.coverImageUrl ? <Image source={{ uri: p.coverImageUrl }} style={{ width: "100%", height: 140 }} contentFit="cover" /> : null}
        <View style={{ padding: space(4) }}>
          <View style={[styles.row, { justifyContent: "space-between", alignItems: "flex-start" }]}>
            <Text style={[styles.h2, { flex: 1, marginRight: 8 }]}>{p?.title ?? "Trip"}</Text>
            <StatusBadge status={b.status} />
          </View>
          <View style={{ marginTop: space(3), padding: space(3), borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderStyle: "dashed", borderColor: colors.border }}>
            <Text style={styles.muted}>Voucher code</Text>
            <Text selectable style={{ fontSize: 13, fontWeight: "800", letterSpacing: 0.5, color: colors.text, marginTop: 2, fontFamily: "Courier" }}>{b.voucherCode}</Text>
          </View>
          <View style={{ marginTop: space(2) }}>
            <Line label="Date" value={formatDate(b.travelDate)} />
            {data.optionName ? <Line label="Option" value={data.optionName} /> : null}
            <Line label="Travellers" value={String(b.pax)} />
            <Line label="Lead traveller" value={b.customerName} />
            <Line label="Total" value={formatPrice(b.totalCents, b.currency)} />
          </View>
        </View>
      </Card>
      <Button
        title="Share voucher"
        icon="share-outline"
        variant="secondary"
        style={{ marginTop: space(4) }}
        onPress={() => Share.share({ message: `Tripshor booking ${b.voucherCode} — ${p?.title ?? ""} on ${formatDate(b.travelDate)}` })}
      />
      {p && <Button title="View trip" variant="ghost" onPress={() => router.push({ pathname: "/package/[slug]", params: { slug: p.slug } })} />}
    </ScrollView>
  );
}
