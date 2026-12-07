import { Link } from "react-router";
import { cn } from "~/lib/utils";
import { BusIcon, CarIcon, MapPinIcon, HelicopterIcon, BikeIcon } from "~/components/icons";

const TABS = [
  { to: "/transports", label: "Buses", icon: BusIcon },
  { to: "/car-rentals", label: "Car Rentals", icon: CarIcon },
  { to: "/airport-transfers", label: "Airport Transfers", icon: MapPinIcon },
  { to: "/heli-tour", label: "Heli Tour", icon: HelicopterIcon },
  { to: "/scooter-bikes", label: "Scooter/Bikes", icon: BikeIcon },
] as const;

export function TransportTabs({ active }: { active: (typeof TABS)[number]["to"] }) {
  return (
    <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2 rounded-xl bg-white/10 p-2 backdrop-blur-sm">
      {TABS.map((t) => {
        const Icon = t.icon;
        const isActive = t.to === active;
        return (
          <Link
            key={t.to}
            to={t.to}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive ? "bg-orange-600 text-white" : "bg-white/90 text-gray-700 hover:bg-white",
            )}
          >
            <Icon className="h-4 w-4" />
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
