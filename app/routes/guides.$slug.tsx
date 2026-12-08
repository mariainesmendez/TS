import { Form, Link, data } from "react-router";
import type { Route } from "./+types/guides.$slug";
import { getApprovedGuideBySlug, createGuideInquiry } from "~/lib/guides.server";
import { listApprovedComments } from "~/lib/comments.server";
import { sendInquiryNotification } from "~/lib/email.server";
import { CommentSection } from "~/components/comment-section";
import { r2PublicUrl } from "~/lib/images.server";
import { getSession } from "~/lib/session.server";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { ImagePlaceholder } from "~/components/image-placeholder";
import { DatePicker } from "~/components/date-picker";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    {
      title: loaderData ? `${loaderData.guide.name} — Tripshor Guides` : "Tripshor",
    },
  ];
}

const TYPE_LABELS: Record<string, string> = {
  guide: "Guide",
  porter: "Porter",
  guide_porter: "Guide + Porter",
};

export async function loader({ request, params }: Route.LoaderArgs) {
  const guide = await getApprovedGuideBySlug(params.slug);
  if (!guide) throw new Response("Not found", { status: 404 });
  const session = await getSession(request);
  const comments = await listApprovedComments("guide", guide.id);
  return {
    guide: { ...guide, photoUrl: r2PublicUrl(guide.photoKey) },
    user: session?.user ?? null,
    comments,
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const guide = await getApprovedGuideBySlug(params.slug);
  if (!guide) throw new Response("Not found", { status: 404 });

  const form = await request.formData();
  const customerName = String(form.get("customerName") ?? "").trim();
  const customerEmail = String(form.get("customerEmail") ?? "").trim();
  const customerPhone = String(form.get("customerPhone") ?? "").trim();
  const tripDate = String(form.get("tripDate") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();

  if (!customerName || !customerEmail || !message) {
    return data(
      { error: "Name, email, and a message are required." },
      { status: 400 },
    );
  }

  await createGuideInquiry({
    guideId: guide.id,
    customerName,
    customerEmail,
    customerPhone: customerPhone || undefined,
    tripDate: tripDate || undefined,
    message,
  });

  try {
    await sendInquiryNotification({
      subject: `New guide inquiry — ${guide.name}`,
      fields: {
        Guide: guide.name,
        Name: customerName,
        Email: customerEmail,
        Phone: customerPhone,
        "Trip date": tripDate,
        Message: message,
      },
    });
  } catch (err) {
    console.error("Failed to send guide inquiry notification email", err);
  }

  return data({ success: true });
}

export default function GuideDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { guide, user, comments } = loaderData;
  const result = actionData as { error?: string; success?: boolean } | undefined;

  const languages = guide.languages.split(",").map((s) => s.trim()).filter(Boolean);
  const expertise = guide.expertise.split(",").map((s) => s.trim()).filter(Boolean);
  const photoUrl = guide.photoUrl;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-gray-500">
        <Link to="/guides" className="hover:underline">
          Guide & Porter Hiring
        </Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300">{guide.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="flex items-start gap-4">
            <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={guide.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlaceholder logoClassName="h-5" />
              )}
            </div>
            <div>
              <Badge variant="secondary">{TYPE_LABELS[guide.type]}</Badge>
              <h1 className="mt-1 text-2xl font-bold">{guide.name}</h1>
              {guide.yearsExperience ? (
                <p className="text-sm text-gray-500">
                  {guide.yearsExperience} years of experience
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-lg font-semibold">About</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
              {guide.bio}
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-lg font-semibold">Languages</h2>
            <div className="flex flex-wrap gap-2">
              {languages.map((l) => (
                <Badge key={l} variant="outline">
                  {l}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-lg font-semibold">Expert at</h2>
            <div className="flex flex-wrap gap-2">
              {expertise.map((e) => (
                <Badge key={e} variant="outline">
                  {e}
                </Badge>
              ))}
            </div>
          </div>

          <CommentSection
            entityType="guide"
            entityId={guide.id}
            comments={comments}
            currentUserName={user?.name}
          />
        </div>

        <div>
          <Card className="lg:sticky lg:top-24">
            <CardContent className="space-y-4">
              <h2 className="font-semibold">Book {guide.name}</h2>
              {result?.success ? (
                <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  Message sent — {guide.name.split(" ")[0]} will get back to
                  you by email soon.
                </p>
              ) : (
                <Form method="post" className="space-y-3">
                  {result?.error ? (
                    <p className="text-sm text-red-600">{result.error}</p>
                  ) : null}
                  <div>
                    <Label htmlFor="customerName">Full name</Label>
                    <input
                      id="customerName"
                      name="customerName"
                      defaultValue={user?.name ?? ""}
                      required
                      className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customerEmail">Email</Label>
                    <input
                      id="customerEmail"
                      name="customerEmail"
                      type="email"
                      defaultValue={user?.email ?? ""}
                      required
                      className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customerPhone">Phone (optional)</Label>
                    <input
                      id="customerPhone"
                      name="customerPhone"
                      className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tripDate">Trip date (optional)</Label>
                    <div className="mt-1">
                      <DatePicker id="tripDate" name="tripDate" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      name="message"
                      rows={4}
                      required
                      placeholder={`Tell ${guide.name.split(" ")[0]} about your trip...`}
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Send message
                  </Button>
                  <p className="text-center text-xs text-gray-400">
                    This sends a message to Tripshor — we'll connect you with{" "}
                    {guide.name.split(" ")[0]} directly.
                  </p>
                </Form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
