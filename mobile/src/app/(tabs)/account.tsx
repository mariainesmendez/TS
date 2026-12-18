import { Alert, Linking, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { router, type Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/lib/auth";
import { API_URL } from "@/lib/api";
import { Button, Card, Loading, StatusBadge, styles } from "@/components/ui";
import { colors, space } from "@/lib/theme";

function Row({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.row, { paddingVertical: space(4), borderBottomWidth: 1, borderBottomColor: colors.border }]} accessibilityRole="button">
      <Ionicons name={icon} size={22} color={colors.text} />
      <Text style={[styles.body, { flex: 1, marginLeft: space(3), color: colors.text }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

export default function AccountScreen() {
  const { me, loading, signOut } = useAuth();
  const go = (href: Href) => () => router.push(href);
  const openWeb = (path: string) => () => Linking.openURL(`${API_URL}${path}`);

  const confirmSignOut = () => {
    if (Platform.OS === "web") return void signOut();
    Alert.alert("Sign out?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => void signOut() },
    ]);
  };

  if (loading) return <Loading />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: space(4) }}>
      {me ? (
        <Card>
          <View style={styles.row}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 22, fontWeight: "800", color: colors.brand }}>{me.user.name.slice(0, 1).toUpperCase()}</Text>
            </View>
            <View style={{ marginLeft: space(3), flex: 1 }}>
              <Text style={styles.h2}>{me.user.name}</Text>
              <Text style={styles.muted}>{me.user.email}</Text>
            </View>
          </View>
        </Card>
      ) : (
        <Card>
          <Text style={styles.h2}>Welcome to Tripshor</Text>
          <Text style={[styles.muted, { marginTop: 4, marginBottom: space(4) }]}>Sign in to book trips, save favourites and see your vouchers.</Text>
          <Button title="Sign in" onPress={go("/login")} />
          <Button title="Create account" variant="secondary" onPress={go("/signup")} style={{ marginTop: space(2) }} />
        </Card>
      )}

      {me && (
        <Card style={{ marginTop: space(4), paddingVertical: 0 }}>
          {me.vendor ? (
            <>
              <View style={[styles.row, { paddingTop: space(4), justifyContent: "space-between" }]}>
                <Text style={styles.h3}>{me.vendor.businessName}</Text>
                <StatusBadge status={me.vendor.status} />
              </View>
              <Row icon="stats-chart-outline" label="Vendor dashboard" onPress={go("/vendor")} />
              <Row icon="albums-outline" label="My packages" onPress={go("/vendor/packages")} />
              <Row icon="receipt-outline" label="Customer bookings" onPress={go("/vendor/bookings")} />
            </>
          ) : (
            <Row icon="storefront-outline" label="Become a vendor" onPress={go("/vendor/apply")} />
          )}
        </Card>
      )}

      <Card style={{ marginTop: space(4), paddingVertical: 0 }}>
        <Row icon="bed-outline" label="Hotels" onPress={go("/hotels")} />
        <Row icon="car-outline" label="Transport" onPress={go("/transport")} />
        <Row icon="people-outline" label="Guides & porters" onPress={go("/guides")} />
        <Row icon="document-text-outline" label="Terms of service" onPress={openWeb("/terms-conditions")} />
        <Row icon="shield-checkmark-outline" label="Privacy policy" onPress={openWeb("/privacy-policy")} />
        <Row icon="mail-outline" label="Contact support" onPress={() => Linking.openURL("mailto:contact@tripshor.com")} />
      </Card>

      {me && <Button title="Sign out" variant="danger" onPress={confirmSignOut} style={{ marginTop: space(6) }} />}
    </ScrollView>
  );
}
