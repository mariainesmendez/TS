import { Form, redirect, data } from "react-router";
import type { Route } from "./+types/guides.apply";
import { createGuideApplication } from "~/lib/guides.server";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";
import { ImageUploadField } from "~/components/image-upload-field";

export function meta() {
  return [{ title: "Become a Guide or Porter — Tripshor" }];
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const type = String(form.get("type") ?? "").trim();
  const category = String(form.get("category") ?? "").trim();
  const gender = String(form.get("gender") ?? "").trim();
  const bio = String(form.get("bio") ?? "").trim();
  const languages = String(form.get("languages") ?? "").trim();
  const expertise = String(form.get("expertise") ?? "").trim();
  const yearsExperience = Number(form.get("yearsExperience") ?? 0) || undefined;
  const photoKey = String(form.get("photoKey") ?? "").trim();
  const contactEmail = String(form.get("contactEmail") ?? "").trim();
  const contactPhone = String(form.get("contactPhone") ?? "").trim();

  if (
    !name ||
    !["guide", "porter", "guide_porter"].includes(type) ||
    !["tour_guide", "trekking_guide", "climbing_guide"].includes(category) ||
    !["male", "female"].includes(gender) ||
    !bio ||
    !languages ||
    !expertise ||
    !contactEmail
  ) {
    return data(
      { error: "Please fill in all required fields." },
      { status: 400 },
    );
  }

  await createGuideApplication({
    name,
    type: type as "guide" | "porter" | "guide_porter",
    category: category as "tour_guide" | "trekking_guide" | "climbing_guide",
    gender: gender as "male" | "female",
    bio,
    languages,
    expertise,
    yearsExperience,
    photoKey: photoKey || undefined,
    contactEmail,
    contactPhone: contactPhone || undefined,
  });

  return redirect("/guides/apply/thanks");
}

export default function GuidesApply({ actionData }: Route.ComponentProps) {
  const error = (actionData as { error?: string } | undefined)?.error;

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Become a Guide or Porter</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-gray-500">
            List yourself in the Tripshor Guide & Porter directory. Every
            application is reviewed before your profile goes live.
          </p>
          <Form method="post" className="space-y-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <ImageUploadField name="photoKey" label="Profile photo (optional)" />

            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" required />
            </div>

            <div>
              <Label htmlFor="type">I am a</Label>
              <select
                id="type"
                name="type"
                required
                defaultValue="guide"
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="guide">Guide</option>
                <option value="porter">Porter</option>
                <option value="guide_porter">Guide + Porter</option>
              </select>
            </div>

            <div>
              <Label htmlFor="category">Guide category</Label>
              <select
                id="category"
                name="category"
                required
                defaultValue="trekking_guide"
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="tour_guide">Tour Guide</option>
                <option value="trekking_guide">Trekking Guide</option>
                <option value="climbing_guide">Climbing Guide</option>
              </select>
            </div>

            <div>
              <Label htmlFor="gender">Gender</Label>
              <select
                id="gender"
                name="gender"
                required
                defaultValue="male"
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <div>
              <Label htmlFor="languages">Languages spoken</Label>
              <Input
                id="languages"
                name="languages"
                placeholder="English, Nepali, Hindi"
                required
              />
            </div>

            <div>
              <Label htmlFor="expertise">Expert at</Label>
              <Input
                id="expertise"
                name="expertise"
                placeholder="Everest Region, High altitude trekking"
                required
              />
            </div>

            <div>
              <Label htmlFor="yearsExperience">Years of experience</Label>
              <Input id="yearsExperience" name="yearsExperience" type="number" min={0} />
            </div>

            <div>
              <Label htmlFor="bio">About you</Label>
              <Textarea id="bio" name="bio" rows={4} required />
            </div>

            <div>
              <Label htmlFor="contactEmail">Contact email</Label>
              <Input id="contactEmail" name="contactEmail" type="email" required />
            </div>

            <div>
              <Label htmlFor="contactPhone">Contact phone</Label>
              <Input id="contactPhone" name="contactPhone" />
            </div>

            <Button type="submit" className="w-full">
              Submit application
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
