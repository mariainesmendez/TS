import { useEffect, useRef } from "react";
import { DESTINATION_COORDINATES } from "~/lib/trip-planner-constants";

// Leaflet touches `window`/`document`, so it's only ever imported inside this
// effect (client-only) — safe under SSR without a ClientOnly wrapper.
export function TripRouteMap({ destinations }: { destinations: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;

    const points = destinations
      .map((d) => DESTINATION_COORDINATES[d])
      .filter((p): p is [number, number] => !!p);

    if (points.length === 0 || !ref.current) return;

    import("leaflet").then((L) => {
      if (cancelled || !ref.current) return;

      // Leaflet's default marker icon paths don't survive bundling — point
      // them at the CDN build's own image assets instead.
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      map = L.map(ref.current).setView(points[0], 8);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 17,
      }).addTo(map);

      destinations.forEach((name, i) => {
        const point = DESTINATION_COORDINATES[name];
        if (!point) return;
        L.marker(point)
          .addTo(map!)
          .bindPopup(`Day stop ${i + 1}: ${name}`);
      });

      if (points.length > 1) {
        const polyline = L.polyline(points, { color: "#ea580c", weight: 3 });
        polyline.addTo(map);
        map.fitBounds(polyline.getBounds(), { padding: [30, 30] });
      }
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [destinations.join("|")]);

  const hasPoints = destinations.some((d) => DESTINATION_COORDINATES[d]);

  if (!hasPoints) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl border bg-gray-50 text-sm text-gray-500 dark:bg-gray-900">
        Map data isn't available yet for these destinations.
      </div>
    );
  }

  return <div ref={ref} className="h-80 w-full rounded-xl border" />;
}
