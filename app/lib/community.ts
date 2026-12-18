// Mirrors the `category` enum in app/db/schema/community.ts — kept here
// (not imported from the schema) so client components can use the labels
// without pulling drizzle into the browser bundle.
export const COMMUNITY_CATEGORIES = [
  { value: "trekking", label: "Trekking & Hiking" },
  { value: "visa-permits", label: "Visa & Permits" },
  { value: "transport", label: "Transport & Flights" },
  { value: "accommodation", label: "Hotels & Stays" },
  { value: "food-culture", label: "Food & Culture" },
  { value: "safety", label: "Safety & Health" },
  { value: "general", label: "General Discussion" },
] as const;

export type CommunityCategory = (typeof COMMUNITY_CATEGORIES)[number]["value"];

export function communityCategoryLabel(value: string): string {
  return COMMUNITY_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export function isCommunityCategory(value: string | null | undefined): value is CommunityCategory {
  return !!value && COMMUNITY_CATEGORIES.some((c) => c.value === value);
}
