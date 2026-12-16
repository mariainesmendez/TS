import { Alert, FlatList, Linking, Platform, Text, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage, type BookingSummary } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { Button, Card, Empty, ErrorView, Loading, StatusBadge, styles } from "@/components/ui";
import { colors, space } from "@/lib/theme";

const NEXT: Record<string, { status: string; label: string; variant: "primary" | "secondary" | "danger" }[]> = {
  pending: [
    { status: "confirmed", label: "Confirm", variant: "primary" },
    { status: "cancelled", label: "Decline", variant: "danger" },
  ],
  confirmed: [
    { status: "completed", label: "Mark completed", variant: "secondary" },
    { status: "cancelled", label: "Cancel", variant: "danger" },
  ],
};

function confirmAction(message: string, run: () => void) {
  if (Platform.OS === "web") {
    if (globalThis.confirm?.(message)) run();
    return;
  }
  Alert.alert(message, undefined, [{ text: "Back", style: "cancel" }, { text: "Yes", style: "destructive", onPress: run }]);
}

export default function VendorBookings() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["vendor", "bookings"], queryFn: () => api.get<{ bookings: BookingSummary[] }>("/api/v1/vendor/bookings"), staleTime: 0 });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/api/v1/vendor/bookings/${id}`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vendor"] }),
    onError: (e) => Alert.alert(errorMessage(e)),
  });

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;

  return (
    <FlatList
      style={styles.screen}
      data={q.data!.bookings}
      keyExtractor={(b) => b.id}
      contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
      ItemSeparatorComponent={() => <View style={{ height: space(3) }} />}
      refreshing={q.isRefetching}
      onRefresh={q.refetch}
      renderItem={({ item: b }) => (
        <Card>
          <View style={[styles.row, { justifyContent: "space-between", alignItems: "flex-start" }]}>
            <Text style={[styles.h3, { flex: 1, marginRight: 8 }]}>{b.packageTitle}</Text>
            <StatusBadge status={b.status} />
          </View>
          <Text style={[styles.body, { marginTop: 6 }]}>{formatDate(b.travelDate)} · {b.pax} pax · {formatPrice(b.totalCents, b.currency)}</Text>
          <Text style={[styles.muted, { marginTop: 4 }]}>{b.customerName}</Text>
          {b.customerEmail ? (
            <Text style={{ color: colors.brand, marginTop: 2 }} onPress={() => Linking.openURL(`mailto:${b.customerEmail}`)}>{b.customerEmail}</Text>
          ) : null}
          {NEXT[b.status] && (
            <View style={{ flexDirection: "row", gap: space(2), marginTop: space(3) }}>
              {NEXT[b.status].map((n) => (
                <Button
                  key={n.status}
                  title={n.label}
                  variant={n.variant}
                  style={{ flex: 1, minHeight: 40 }}
                  loading={update.isPending && update.variables?.id === b.id && update.variables.status === n.status}
                  onPress={() =>
                    n.status === "cancelled"
                      ? confirmAction(`Cancel this booking for ${b.customerName}?`, () => update.mutate({ id: b.id, status: n.status }))
                      : update.mutate({ id: b.id, status: n.status })
                  }
                />
              ))}
            </View>
          )}
        </Card>
      )}
      ListEmptyComponent={<Empty icon="receipt-outline" title="No bookings yet" body="Bookings for your packages appear here." />}
    />
  );
}
