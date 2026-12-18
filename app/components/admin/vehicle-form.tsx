import { Form } from "react-router";
import { ImageUploadField } from "~/components/image-upload-field";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

type VehicleCategory = { id: string; name: string };
type Vehicle = {
  id: string;
  slug: string | null;
  categoryId: string | null;
  vehicleTypeLabel: string;
  title: string;
  tripType: "transfer" | "day_tour" | "tour_package";
  fromLocation: string | null;
  toLocation: string | null;
  distanceLabel: string | null;
  coverImageKey: string | null;
  description: string | null;
  priceCents: number;
  priceUnit: "vehicle" | "person";
  isFromPrice: boolean;
  status: "draft" | "published";
};

export function VehicleForm({
  categories,
  vehicle,
  coverImageUrl,
  error,
  submitLabel,
}: {
  categories: VehicleCategory[];
  vehicle?: Vehicle;
  coverImageUrl?: string | null;
  error?: string;
  submitLabel: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{submitLabel}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form method="post" className="space-y-4">
          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              required
              defaultValue={vehicle?.title}
              placeholder="Kathmandu → Pokhara"
            />
          </div>

          {vehicle ? (
            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" required defaultValue={vehicle.slug ?? ""} />
              <p className="mt-1 text-xs text-gray-500">Public URL: /transport/{vehicle.slug}</p>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fromLocation">From</Label>
              <Input id="fromLocation" name="fromLocation" defaultValue={vehicle?.fromLocation ?? ""} />
            </div>
            <div>
              <Label htmlFor="toLocation">To</Label>
              <Input id="toLocation" name="toLocation" defaultValue={vehicle?.toLocation ?? ""} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="categoryId">Category</Label>
              <select
                id="categoryId"
                name="categoryId"
                defaultValue={vehicle?.categoryId ?? ""}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="vehicleTypeLabel">Vehicle type label</Label>
              <Input
                id="vehicleTypeLabel"
                name="vehicleTypeLabel"
                required
                defaultValue={vehicle?.vehicleTypeLabel}
                placeholder="Jeep, or Car, Jeep or Hiace"
                list="vehicle-type-suggestions"
              />
              <datalist id="vehicle-type-suggestions">
                <option value="Car" />
                <option value="Jeep" />
                <option value="Hiace" />
                <option value="Bus" />
                <option value="Sofa bus" />
                <option value="Scooter" />
                <option value="Bike" />
              </datalist>
            </div>
          </div>

          <div>
            <Label htmlFor="tripType">Trip type</Label>
            <select
              id="tripType"
              name="tripType"
              defaultValue={vehicle?.tripType ?? "transfer"}
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="transfer">Transfer</option>
              <option value="day_tour">Day tour / city hire</option>
              <option value="tour_package">Tour package</option>
            </select>
          </div>

          <div>
            <Label htmlFor="distanceLabel">Distance / duration</Label>
            <Input
              id="distanceLabel"
              name="distanceLabel"
              defaultValue={vehicle?.distanceLabel ?? ""}
              placeholder="200 km · 6-8 hours"
            />
          </div>

          {coverImageUrl ? (
            <div>
              <Label className="mb-1 block">Current cover image</Label>
              <img src={coverImageUrl} alt={vehicle?.title} className="h-32 w-full rounded-lg object-cover" />
            </div>
          ) : null}

          <ImageUploadField
            name="coverImageKey"
            label={coverImageUrl ? "Replace cover image" : "Cover image"}
            folder="vehicles"
            shape="rect"
            defaultKey={vehicle?.coverImageKey ?? undefined}
          />

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={4} defaultValue={vehicle?.description ?? ""} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="price">Price (USD)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min={0}
                step="0.01"
                required
                defaultValue={vehicle ? vehicle.priceCents / 100 : undefined}
              />
            </div>
            <div>
              <Label htmlFor="priceUnit">Price unit</Label>
              <select
                id="priceUnit"
                name="priceUnit"
                defaultValue={vehicle?.priceUnit ?? "vehicle"}
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="vehicle">Per vehicle</option>
                <option value="person">Per person</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isFromPrice"
                  value="1"
                  defaultChecked={vehicle?.isFromPrice}
                />
                "From" price
              </label>
            </div>
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              defaultValue={vehicle?.status ?? "published"}
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <Button type="submit" className="w-full">
            {submitLabel}
          </Button>
        </Form>
      </CardContent>
    </Card>
  );
}
