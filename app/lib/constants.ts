export const DESTINATIONS = ["Kathmandu", "Pokhara", "Chitwan"] as const;

export const DESTINATION_HIGHLIGHTS = [
  {
    name: "Kathmandu",
    tagline: "Temples & valley heritage",
    image:
      "https://images.unsplash.com/photo-1529733905113-027ed85d7e33?w=800&q=80&auto=format&fit=crop",
  },
  {
    name: "Pokhara",
    tagline: "Lakeside & mountain views",
    image:
      "https://images.unsplash.com/photo-1686650195382-14f66757a69c?w=800&q=80&auto=format&fit=crop",
  },
  {
    name: "Chitwan",
    tagline: "Jungle safari & wildlife",
    image:
      "https://images.unsplash.com/photo-1534215782964-d58601aa091c?w=800&q=80&auto=format&fit=crop",
  },
] as const;

export const CATEGORIES = [
  { value: "tour", label: "Tours", icon: "Compass" },
  { value: "activity", label: "Activities", icon: "Mountain" },
  { value: "transport", label: "Transport", icon: "Bus" },
  { value: "stay", label: "Stays", icon: "Home" },
] as const;
