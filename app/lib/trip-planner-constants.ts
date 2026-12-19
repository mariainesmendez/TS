// Shared between the wizard UI and the server-side generation prompt/validation,
// so "what the user can pick" and "what the AI is told it can recommend" never drift apart.

export const SUGGESTED_DESTINATIONS = [
  "Kathmandu",
  "Pokhara",
  "Chitwan",
  "Mustang",
  "Everest Region",
  "Annapurna Region",
  "Langtang",
  "Ilam",
  "Lumbini",
  "Bandipur",
] as const;

// Real, stable coordinates for the map — never invented, only used for places
// we can name with confidence. Destinations outside this list still show in
// the itinerary text; they just won't get a map marker.
export const DESTINATION_COORDINATES: Record<string, [number, number]> = {
  Kathmandu: [27.7172, 85.324],
  Pokhara: [28.2096, 83.9856],
  Chitwan: [27.5291, 84.3542],
  Mustang: [29.1899, 83.9711],
  "Everest Region": [27.9881, 86.925],
  "Annapurna Region": [28.5967, 83.8203],
  Langtang: [28.2108, 85.5677],
  Ilam: [26.9088, 87.9281],
  Lumbini: [27.4833, 83.2767],
  Bandipur: [27.9342, 84.4091],
  Nagarkot: [27.7172, 85.52],
  Dhulikhel: [27.6211, 85.5444],
  Gorkha: [28.0, 84.6333],
  Janakpur: [26.7288, 85.9266],
  Bhaktapur: [27.671, 85.4298],
  Patan: [27.6726, 85.3247],
};

export const TRAVELER_TYPE_OPTIONS = [
  { value: "solo", label: "Solo" },
  { value: "couple", label: "Couple" },
  { value: "family", label: "Family" },
  { value: "friends", label: "Friends" },
] as const;

export const BUDGET_TIER_OPTIONS = [
  { value: "budget", label: "Budget" },
  { value: "standard", label: "Standard" },
  { value: "premium", label: "Premium" },
  { value: "luxury", label: "Luxury" },
  { value: "custom", label: "Custom amount" },
] as const;

export const INTEREST_OPTIONS = [
  "Trekking",
  "Hiking",
  "Adventure",
  "Nature",
  "Wildlife",
  "Culture",
  "History",
  "Photography",
  "Food",
  "Relaxation",
  "Spiritual experiences",
  "Shopping",
  "Nightlife",
  "Road trips",
  "Camping",
  "Mountain experiences",
] as const;

export const TRANSPORT_OPTIONS = [
  "Tourist bus",
  "Public bus",
  "Private car",
  "Jeep",
  "Flight",
  "Motorcycle",
  "Rental vehicle",
  "Walking",
  "AI recommended",
] as const;

export const ACCOMMODATION_OPTIONS = [
  "Budget hotel",
  "Standard hotel",
  "Luxury hotel",
  "Resort",
  "Homestay",
  "Teahouse",
  "Camping",
  "No preference",
] as const;

// The wizard defaults to NPR (the primary market) but accepts any currency
// the site already supports; everything is still stored as USD cents
// (see ~/lib/currency), matching every other price in the database.
export const WIZARD_DEFAULT_CURRENCY = "NPR";
