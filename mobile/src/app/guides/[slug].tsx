import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage, type Guide } from "@/lib/api";
import { GUIDE_TYPE } from "@/lib/format";
import { DetailScreen } from "@/components/DetailScreen";
import { InquiryForm } from "@/components/InquiryForm";
import { Chip, ErrorView, Loading, styles } from "@/components/ui";
import { space } from "@/lib/theme";

export default function GuideScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const q = useQuery({ queryKey: ["guide", slug], queryFn: () => api.get<{ guide: Guide }>(`/api/v1/guides/${encodeURIComponent(slug)}`) });
  if (q.isLoading) return <Loading />;
  if (q.error || !q.data) return <ErrorView message={errorMessage(q.error)} onRetry={q.refetch} />;
  const g = q.data.guide;
  const tags = (s: string) => s.split(",").map((t) => t.trim()).filter(Boolean);
  return (
    <DetailScreen
      imageUrl={g.photoUrl}
      eyebrow={GUIDE_TYPE[g.type]}
      title={g.name}
      meta={[g.yearsExperience ? `${g.yearsExperience} years of experience` : null]}
    >
      <Text style={[styles.body, { marginBottom: space(4) }]}>{g.bio}</Text>
      <Text style={[styles.h3, { marginBottom: space(2) }]}>Languages</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: space(4) }}>{tags(g.languages).map((t) => <Chip key={t} label={t} />)}</View>
      <Text style={[styles.h3, { marginBottom: space(2) }]}>Expertise</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: space(5) }}>{tags(g.expertise).map((t) => <Chip key={t} label={t} />)}</View>
      <InquiryForm
        endpoint={`/api/v1/guides/${encodeURIComponent(slug)}/inquiry`}
        title={`Hire ${g.name.split(" ")[0]}`}
        messageRequired
        extras={[{ key: "tripDate", label: "Trip start date (optional)", placeholder: "YYYY-MM-DD" }]}
      />
    </DetailScreen>
  );
}
