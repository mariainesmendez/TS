import { Form } from "react-router";
import { ImageUploadField } from "~/components/image-upload-field";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

type Hotel = {
  id: string;
  name: string;
  slug: string | null;
  destination: string;
  starRating: number | null;
  description: string | null;
  address: string | null;
  amenities: string | null;
  coverImageKey: string | null;
  pricePerNightCents: number;
  status: "draft" | "published";
};

export function HotelForm({
  hotel,
  coverImageUrl,
  error,
  submitLabel,
}: {
  hotel?: Hotel;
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
            <Label htmlFor="name">Hotel name</Label>
            <Input id="name" name="name" required defaultValue={hotel?.name} />
          </div>

          {hotel ? (
            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" required defaultValue={hotel.slug ?? ""} />
              <p className="mt-1 text-xs text-gray-500">Public URL: /hotels/{hotel.slug}</p>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="destination">Destination</Label>
              <Input
                id="destination"
                name="destination"
                required
                defaultValue={hotel?.destination}
                placeholder="Kathmandu"
              />
            </div>
            <div>
              <Label htmlFor="starRating">Star rating</Label>
              <Input
                id="starRating"
                name="starRating"
                type="number"
                min={1}
                max={5}
                defaultValue={hotel?.starRating ?? undefined}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" defaultValue={hotel?.address ?? ""} />
          </div>

          <div>
            <Label htmlFor="pricePerNight">Price per night (USD)</Label>
            <Input
              id="pricePerNight"
              name="pricePerNight"
              type="number"
              min={0}
              step="0.01"
              required
              defaultValue={hotel ? hotel.pricePerNightCents / 100 : undefined}
            />
          </div>

          {coverImageUrl ? (
            <div>
              <Label className="mb-1 block">Current cover image</Label>
              <img src={coverImageUrl} alt={hotel?.name} className="h-32 w-full rounded-lg object-cover" />
            </div>
          ) : null}

          <ImageUploadField
            name="coverImageKey"
            label={coverImageUrl ? "Replace cover image" : "Cover image"}
            folder="hotels"
            shape="rect"
            defaultKey={hotel?.coverImageKey ?? undefined}
          />

          <div>
            <Label htmlFor="amenities">Amenities (comma-separated)</Label>
            <Input
              id="amenities"
              name="amenities"
              defaultValue={hotel?.amenities ?? ""}
              placeholder="Free WiFi, Breakfast included, Airport pickup"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={4} defaultValue={hotel?.description ?? ""} />
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              defaultValue={hotel?.status ?? "draft"}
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
