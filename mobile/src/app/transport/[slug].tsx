import { Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type Vehicle } from "@/lib/api";
import { vehiclePrice } from "@/lib/format";
import { DetailScreen } from "@/components/DetailScreen";
import { InquiryForm } from "@/components/InquiryForm";
import { ErrorView, Loading, styles } from "@/components/ui";
import { space } from "@/lib/theme";

export default function VehicleScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const q = useQuery({ queryKey: ["vehicle", slug], queryFn: () => api.get<{ vehicle: Vehicle }>(`/api/v1/transport/${encodeURIComponent(slug)}`) });
  if (q.isLoading) return <Loading />;
  if (q.error || !q.data) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;
  const v = q.data.vehicle;
  return (
    <DetailScreen
      imageUrl={v.coverImageUrl}
      eyebrow={v.vehicleTypeLabel}
      title={v.title}
      meta={[[v.fromLocation, v.toLocation].filter(Boolean).join(" → "), v.distanceLabel]}
      price={vehiclePrice(v)}
    >
      {v.description ? <Text style={[styles.body, { marginBottom: space(5) }]}>{v.description}</Text> : null}
      <InquiryForm
        endpoint={`/api/v1/transport/${encodeURIComponent(slug)}/inquiry`}
        title="Request this ride"
        extras={[
          { key: "travelDate", label: "Travel date (optional)", placeholder: "YYYY-MM-DD" },
          { key: "pax", label: "Passengers (optional)", numeric: true },
        ]}
      />
    </DetailScreen>
  );
}
