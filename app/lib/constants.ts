export const DESTINATIONS = ["Nepal", "Tibet", "Bhutan", "India"] as const;

export const DESTINATION_HIGHLIGHTS = [
  {
    name: "Nepal",
    tagline: "Everest, Annapurna & the Himalaya",
    image:
      "https://images.unsplash.com/photo-1529733905113-027ed85d7e33?w=800&q=80&auto=format&fit=crop",
  },
  {
    name: "Tibet",
    tagline: "Potala Palace & the high plateau",
    image:
      "https://images.unsplash.com/photo-1741257091145-69d62cdf819a?w=800&q=80&auto=format&fit=crop",
  },
  {
    name: "Bhutan",
    tagline: "Tiger's Nest & Himalayan monasteries",
    image:
      "https://images.unsplash.com/photo-1644495949450-9a0fe21b7376?w=800&q=80&auto=format&fit=crop",
  },
  {
    name: "India",
    tagline: "Ladakh & the Indian Himalaya",
    image:
      "https://images.unsplash.com/photo-1643368214091-6af1a029aee0?w=800&q=80&auto=format&fit=crop",
  },
] as const;

export const CATEGORIES = [
  { value: "trekking", label: "Trekking", icon: "Mountain" },
  { value: "peak_climbing", label: "Peak Climbing", icon: "MountainFlag" },
  { value: "expedition", label: "Expedition", icon: "Compass" },
  { value: "tours", label: "Tours", icon: "Map" },
  { value: "hiking", label: "Hiking", icon: "Footprints" },
  { value: "vehicles", label: "Vehicles", icon: "Car" },
  { value: "guide_porter", label: "Guide & Porter Hiring", icon: "Users" },
] as const;
