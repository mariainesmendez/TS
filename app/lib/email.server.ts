import { env } from "cloudflare:workers";

const FROM_ADDRESS = "bookings@tripshor.com";
const TO_ADDRESS = "contact@tripshor.com";

/**
 * Emails a booking/inquiry notification to the inbox. Sending goes through
 * Cloudflare Email Routing (the SEND_EMAIL binding), which requires Email
 * Routing to be enabled for the zone and the destination address to be
 * verified — until then this fails, so callers treat it as best-effort and
 * never let it block the booking/inquiry itself from being saved.
 */
export async function sendInquiryNotification(input: {
  subject: string;
  fields: Record<string, string | number | null | undefined>;
}): Promise<void> {
  const text = Object.entries(input.fields)
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");

  await env.SEND_EMAIL.send({
    from: { name: "Tripshor", email: FROM_ADDRESS },
    to: TO_ADDRESS,
    subject: input.subject,
    text,
  });
}
