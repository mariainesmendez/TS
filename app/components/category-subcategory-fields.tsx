import { useState } from "react";
import { Label } from "~/components/ui/label";
import { CATEGORIES, SUBCATEGORIES, DESTINATIONS } from "~/lib/constants";

export function CategorySubcategoryFields({
  defaultCategory,
  defaultSubcategory,
}: {
  defaultCategory?: string;
  defaultSubcategory?: string;
}) {
  const [category, setCategory] = useState(defaultCategory ?? CATEGORIES[0].value);
  const options = SUBCATEGORIES[category];

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <Label htmlFor="destination">Destination</Label>
        <select
          id="destination"
          name="destination"
          defaultValue="Nepal"
          required
          className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
        >
          {DESTINATIONS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          name="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
          className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      {options ? (
        <div className="col-span-2">
          <Label htmlFor="subcategory">Subcategory</Label>
          <select
            id="subcategory"
            name="subcategory"
            defaultValue={defaultSubcategory ?? ""}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="">Select a subcategory</option>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {category === "guide_porter" ? (
        <p className="col-span-2 text-xs text-gray-500">
          e.g. trekking guide, porter, or a guide + porter package.
        </p>
      ) : null}
    </div>
  );
}
