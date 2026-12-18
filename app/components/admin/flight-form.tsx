import { useState } from "react";
import { Form } from "react-router";
import { ImageUploadField } from "~/components/image-upload-field";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

type FlightRoute = {
  id: string;
  type: "domestic" | "international";
  airline: string;
  fromCity: string;
  fromCode: string | null;
  toCity: string;
  toCode: string | null;
  toCountry: string | null;
  durationLabel: string | null;
  coverImageKey: string | null;
  priceCents: number;
  currency: string;
  isFromPrice: boolean;
  status: "draft" | "published";
};

export function FlightForm({
  route,
  coverImageUrl,
  error,
  submitLabel,
}: {
  route?: FlightRoute;
  coverImageUrl?: string | null;
  error?: string;
  submitLabel: string;
}) {
  const [type, setType] = useState<"domestic" | "international">(route?.type ?? "domestic");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{submitLabel}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form method="post" className="space-y-4">
          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div>
            <Label htmlFor="type">Route type</Label>
            <select
              id="type"
              name="type"
              value={type}
              onChange={(e) => setType(e.target.value as "domestic" | "international")}
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="domestic">Domestic (within Nepal)</option>
              <option value="international">International</option>
            </select>
          </div>

          <div>
            <Label htmlFor="airline">Airline</Label>
            <Input
              id="airline"
              name="airline"
              required
              defaultValue={route?.airline}
              placeholder={type === "domestic" ? "Buddha Air" : "Qatar Airways"}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fromCity">From city</Label>
              <Input
                id="fromCity"
                name="fromCity"
                required
                defaultValue={route?.fromCity}
                placeholder="Kathmandu"
              />
            </div>
            <div>
              <Label htmlFor="fromCode">From airport code</Label>
              <Input id="fromCode" name="fromCode" defaultValue={route?.fromCode ?? ""} placeholder="KTM" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="toCity">To city</Label>
              <Input
                id="toCity"
                name="toCity"
                required
                defaultValue={route?.toCity}
                placeholder={type === "domestic" ? "Pokhara" : "Delhi"}
              />
            </div>
            <div>
              <Label htmlFor="toCode">To airport code</Label>
              <Input id="toCode" name="toCode" defaultValue={route?.toCode ?? ""} placeholder="PKR" />
            </div>
          </div>

          {type === "international" ? (
            <div>
              <Label htmlFor="toCountry">Destination country</Label>
              <Input
                id="toCountry"
                name="toCountry"
                defaultValue={route?.toCountry ?? ""}
                placeholder="India"
              />
            </div>
          ) : null}

          <div>
            <Label htmlFor="durationLabel">Flight duration</Label>
            <Input
              id="durationLabel"
              name="durationLabel"
              defaultValue={route?.durationLabel ?? ""}
              placeholder={type === "domestic" ? "25 min" : "3h 10m"}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min={0}
                step="0.01"
                required
                defaultValue={route ? route.priceCents / 100 : undefined}
              />
            </div>
            <div>
              <Label htmlFor="currency">Currency</Label>
              <Input id="currency" name="currency" defaultValue={route?.currency ?? "USD"} />
            </div>
          </div>

          {coverImageUrl ? (
            <div>
              <Label className="mb-1 block">Current destination image</Label>
              <img
                src={coverImageUrl}
                alt={route?.toCity}
                className="h-32 w-full rounded-lg object-cover"
              />
            </div>
          ) : null}

          <ImageUploadField
            name="coverImageKey"
            label={coverImageUrl ? "Replace destination image" : "Destination image (optional)"}
            folder="flights"
            shape="rect"
            defaultKey={route?.coverImageKey ?? undefined}
          />

          <div>
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              defaultValue={route?.status ?? "published"}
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
