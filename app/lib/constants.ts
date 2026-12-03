export const DESTINATIONS = ["Nepal"] as const;

export const CATEGORIES = [
  { value: "trekking", label: "Trekking", icon: "Mountain" },
  { value: "peak_climbing", label: "Peak Climbing", icon: "MountainFlag" },
  { value: "expedition", label: "Expedition", icon: "Compass" },
  { value: "tours", label: "Tours", icon: "Map" },
  { value: "heli_tour", label: "Heli Tour", icon: "Helicopter" },
  { value: "hiking", label: "Hiking", icon: "Footprints" },
  { value: "vehicles", label: "Vehicles", icon: "Car" },
  { value: "guide_porter", label: "Guide & Porter Hiring", icon: "Users" },
] as const;

const TREK_REGIONS = [
  "Everest Region Trek",
  "Annapurna Region Trek",
  "Manaslu Region Trek",
  "Mustang Region Trek",
  "Langtang Region Trek",
  "Off the Beaten Trails",
] as const;

const DAY_TRIP_CITIES = ["Kathmandu", "Pokhara", "Chitwan", "Lumbini", "Others"] as const;

export const SUBCATEGORIES: Record<string, readonly string[]> = {
  trekking: TREK_REGIONS,
  peak_climbing: TREK_REGIONS,
  expedition: TREK_REGIONS,
  tours: DAY_TRIP_CITIES,
  hiking: DAY_TRIP_CITIES,
  vehicles: ["Buses", "Car Rental", "Airport Transfers"],
};

export const TRANSPORT_TABS = [
  { value: "heli_tour", label: "Heli Tour", category: "heli_tour", subcategory: undefined },
  { value: "buses", label: "Buses", category: "vehicles", subcategory: "Buses" },
  { value: "car_rental", label: "Car Rental", category: "vehicles", subcategory: "Car Rental" },
  {
    value: "airport_transfers",
    label: "Airport Transfers",
    category: "vehicles",
    subcategory: "Airport Transfers",
  },
] as const;

export const REGION_HIGHLIGHTS = [
  {
    name: "Everest Region",
    tagline: "Everest Base Camp & Sherpa villages",
    image:
      "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?w=800&q=80&auto=format&fit=crop",
    query: "subcategory=Everest+Region+Trek",
  },
  {
    name: "Annapurna Region",
    tagline: "Poon Hill, ABC & the Annapurna Circuit",
    image:
      "https://images.unsplash.com/photo-1516939884455-1445c8652f83?w=800&q=80&auto=format&fit=crop",
    query: "subcategory=Annapurna+Region+Trek",
  },
  {
    name: "Pokhara",
    tagline: "Phewa Lake & gateway to the Annapurnas",
    image:
      "https://images.unsplash.com/photo-1686650195382-14f66757a69c?w=800&q=80&auto=format&fit=crop",
    query: "subcategory=Pokhara",
  },
  {
    name: "Kathmandu",
    tagline: "Temples, durbar squares & valley culture",
    image:
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80&auto=format&fit=crop",
    query: "subcategory=Kathmandu",
  },
] as const;
