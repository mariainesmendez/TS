import { useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/lib/auth";
import { colors } from "@/lib/theme";

export default function RootLayout() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // Catalog data changes rarely; keep D1 reads (and the free-tier
          // daily cap) low by not refetching on every focus.
          queries: { staleTime: 5 * 60_000, retry: 1 },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTintColor: colors.text,
            headerBackButtonDisplayMode: "minimal",
            contentStyle: { backgroundColor: colors.surface },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="package/[slug]" options={{ title: "" , headerTransparent: true }} />
          <Stack.Screen name="book/[slug]" options={{ title: "Book", presentation: "modal" }} />
          <Stack.Screen name="booking/[voucher]" options={{ title: "Booking" }} />
          <Stack.Screen name="login" options={{ title: "Sign in", presentation: "modal" }} />
          <Stack.Screen name="signup" options={{ title: "Create account", presentation: "modal" }} />
          <Stack.Screen name="hotels/index" options={{ title: "Hotels" }} />
          <Stack.Screen name="hotels/[slug]" options={{ title: "" }} />
          <Stack.Screen name="transport/index" options={{ title: "Transport" }} />
          <Stack.Screen name="transport/[slug]" options={{ title: "" }} />
          <Stack.Screen name="guides/index" options={{ title: "Guides & Porters" }} />
          <Stack.Screen name="guides/[slug]" options={{ title: "" }} />
          <Stack.Screen name="vendor/index" options={{ title: "Vendor dashboard" }} />
          <Stack.Screen name="vendor/apply" options={{ title: "Become a vendor", presentation: "modal" }} />
          <Stack.Screen name="vendor/bookings" options={{ title: "Bookings" }} />
          <Stack.Screen name="vendor/packages" options={{ title: "My packages" }} />
          <Stack.Screen name="vendor/package/[id]" options={{ title: "Package" }} />
        </Stack>
      </AuthProvider>
    </QueryClientProvider>
  );
}
