import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { api } from "./api";
import { useAuth } from "./auth";

/** Returns a copy of `data` with `wishlisted` set on every object whose id matches. */
function patchWishlisted(data: unknown, id: string, value: boolean): unknown {
  if (Array.isArray(data)) return data.map((d) => patchWishlisted(d, id, value));
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const k in obj) out[k] = patchWishlisted(obj[k], id, value);
    if (obj.id === id && "wishlisted" in obj) out.wishlisted = value;
    return out;
  }
  return data;
}

/**
 * Toggles a package in the wishlist; anonymous users are sent to sign in.
 * Hearts show on home, explore and detail screens, so the change is patched
 * into every cached response rather than refetching them all.
 */
export function useToggleWishlist() {
  const { me } = useAuth();
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: (packageId: string) => api.post<{ wishlisted: boolean }>(`/api/v1/me/wishlist/${packageId}`),
    onSuccess: ({ wishlisted }, packageId) => {
      qc.setQueriesData({ predicate: (q) => q.queryKey[0] !== "wishlist" }, (old: unknown) =>
        patchWishlisted(old, packageId, wishlisted),
      );
      qc.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });

  return (packageId: string) => {
    if (!me) {
      router.push("/login");
      return;
    }
    if (Platform.OS !== "web") Haptics.selectionAsync();
    mutation.mutate(packageId);
  };
}
