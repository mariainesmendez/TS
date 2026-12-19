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
  { value: "spa_massages", label: "Wellness Spa & Massages", icon: "Spa" },
  { value: "activities", label: "Activities", icon: "Sparkles" },
] as const;

const TREK_REGIONS = [
  "Everest Region",
  "Annapurna Region",
  "Manaslu Region",
  "Mustang Region",
  "Langtang Region",
  "Off the Beaten Trails",
] as const;

const DAY_TRIP_CITIES = ["Kathmandu", "Pokhara", "Chitwan", "Lumbini", "Others"] as const;

export const ACTIVITY_TYPES = [
  "Paragliding",
  "Rafting",
  "Bungee Jumping",
  "Jungle Safaris",
  "Kayaking",
  "Cooking Class",
  "Horseback Riding",
  "Cable Car",
  "Wall Climbing",
  "Zipline",
  "ATV Tour",
  "Sky Cycling",
  "Canyoning",
  "Ultralight Flight",
  "Archery",
  "Camping Tour",
  "Water Park",
  "Skating",
] as const;

export const SUBCATEGORIES: Record<string, readonly string[]> = {
  trekking: TREK_REGIONS,
  peak_climbing: TREK_REGIONS,
  expedition: TREK_REGIONS,
  tours: DAY_TRIP_CITIES,
  hiking: DAY_TRIP_CITIES,
  vehicles: ["Buses", "Car Rental", "Airport Transfers"],
  spa_massages: DAY_TRIP_CITIES,
  activities: ACTIVITY_TYPES,
};

export const HELI_TOUR_LOCATIONS = [
  "Kathmandu",
  "Pokhara",
  "Everest",
  "Lukla",
  "Annapurna",
  "Langtang",
  "Muktinath",
  "Manaslu",
  "Mardi Himal",
  "Gosaikunda",
  "Kailash",
  "Rara Lake",
  "Gorakshep",
  "Kalapatthar",
] as const;

export const AIRPORT_LOCATIONS = ["Kathmandu Airport", "Pokhara Airport"] as const;

export const TRANSPORT_TABS = [
  { value: "heli_tour", label: "Heli Tour", category: "heli_tour", subcategory: undefined },
  { value: "transfers", label: "Transfers", tripType: "transfer" },
  { value: "day_tours", label: "Day Tours", tripType: "day_tour" },
  { value: "tour_packages", label: "Tour Packages", tripType: "tour_package" },
] as const;

export const REGION_HIGHLIGHTS = [
  {
    name: "Everest Region",
    tagline: "Everest Base Camp & Sherpa villages",
    image:
      "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?w=800&q=80&auto=format&fit=crop",
    query: "subcategory=Everest+Region",
  },
  {
    name: "Annapurna Region",
    tagline: "Poon Hill, ABC & the Annapurna Circuit",
    image:
      "https://images.unsplash.com/photo-1516939884455-1445c8652f83?w=800&q=80&auto=format&fit=crop",
    query: "subcategory=Annapurna+Region",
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
