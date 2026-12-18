import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { toYmd } from "@/lib/format";
import { colors, radius } from "@/lib/theme";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

/**
 * Month calendar for picking a travel date. `isDisabled` lets the caller
 * grey out sold-out days; past days are always disabled.
 */
export function Calendar({
  value,
  onChange,
  isDisabled,
}: {
  value: string | null;
  onChange: (ymd: string) => void;
  isDisabled?: (ymd: string) => boolean;
}) {
  const today = toYmd(new Date());
  const [cursor, setCursor] = useState(() => {
    const d = value ? new Date(value + "T00:00:00") : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const cells = useMemo(() => {
    const first = cursor.getDay();
    const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const out: (string | null)[] = Array(first).fill(null);
    for (let d = 1; d <= days; d++) out.push(toYmd(new Date(cursor.getFullYear(), cursor.getMonth(), d)));
    while (out.length % 7) out.push(null);
    return out;
  }, [cursor]);

  const atCurrentMonth = cursor.getFullYear() === new Date().getFullYear() && cursor.getMonth() === new Date().getMonth();
  const label = cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <View>
      <View style={s.header}>
        <Pressable
          accessibilityLabel="Previous month"
          disabled={atCurrentMonth}
          onPress={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          style={[s.nav, atCurrentMonth && { opacity: 0.3 }]}
        >
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={s.month}>{label}</Text>
        <Pressable accessibilityLabel="Next month" onPress={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} style={s.nav}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </Pressable>
      </View>
      <View style={s.grid}>
        {WEEKDAYS.map((w, i) => (
          <Text key={i} style={s.weekday}>{w}</Text>
        ))}
        {cells.map((ymd, i) => {
          if (!ymd) return <View key={i} style={s.cell} />;
          const disabled = ymd < today || !!isDisabled?.(ymd);
          const selected = ymd === value;
          return (
            <Pressable
              key={i}
              disabled={disabled}
              onPress={() => onChange(ymd)}
              style={s.cell}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={ymd}
            >
              <View style={[s.day, selected && { backgroundColor: colors.brand }]}>
                <Text style={[s.dayText, disabled && { color: "#D1D5DB", textDecorationLine: ymd >= today ? "line-through" : "none" }, selected && { color: "#fff", fontWeight: "700" }]}>
                  {Number(ymd.slice(8))}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  nav: { padding: 8 },
  month: { fontSize: 16, fontWeight: "700", color: colors.text },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: { width: `${100 / 7}%`, textAlign: "center", fontSize: 12, fontWeight: "600", color: colors.muted, paddingVertical: 6 },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: "center", justifyContent: "center" },
  day: { width: 38, height: 38, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  dayText: { fontSize: 15, color: colors.text },
});
