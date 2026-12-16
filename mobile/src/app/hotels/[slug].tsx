import { Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type Hotel } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { DetailScreen } from "@/components/DetailScreen";
import { InquiryForm } from "@/components/InquiryForm";
import { Bullets, ErrorView, Loading, styles } from "@/components/ui";
import { space } from "@/lib/theme";

export default function HotelScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const q = useQuery({ queryKey: ["hotel", slug], queryFn: () => api.get<{ hotel: Hotel }>(`/api/v1/hotels/${encodeURIComponent(slug)}`) });
  if (q.isLoading) return <Loading />;
  if (q.error || !q.data) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;
  const h = q.data.hotel;
  const amenities = (h.amenities ?? "").split(",").map((a) => a.trim()).filter(Boolean);
  return (
    <DetailScreen
      imageUrl={h.coverImageUrl}
      eyebrow={h.starRating ? "★".repeat(h.starRating) : null}
      title={h.name}
      meta={[h.address ?? h.destination]}
      price={`${formatPrice(h.pricePerNightCents, h.currency)} / night`}
    >
      {h.description ? <Text style={[styles.body, { marginBottom: space(5) }]}>{h.description}</Text> : null}
      {amenities.length > 0 && (
        <>
          <Text style={[styles.h2, { marginBottom: space(3) }]}>Amenities</Text>
          <Bullets items={amenities} />
        </>
      )}
      <InquiryForm
        endpoint={`/api/v1/hotels/${encodeURIComponent(slug)}/inquiry`}
        title="Check availability"
        extras={[
          { key: "checkIn", label: "Check-in (optional)", placeholder: "YYYY-MM-DD" },
          { key: "checkOut", label: "Check-out (optional)", placeholder: "YYYY-MM-DD" },
          { key: "guests", label: "Guests (optional)", numeric: true },
        ]}
      />
    </DetailScreen>
  );
}
