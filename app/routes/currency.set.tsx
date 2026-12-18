import type { Route } from "./+types/currency.set";
import { data } from "react-router";
import { CURRENCY_COOKIE, isCurrencyCode } from "~/lib/currency";

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const requested = String(form.get("currency") ?? "");
  const currency = isCurrencyCode(requested) ? requested : "USD";

  return data(
    { currency },
    {
      headers: {
        "Set-Cookie": `${CURRENCY_COOKIE}=${currency}; Path=/; Max-Age=31536000; SameSite=Lax`,
      },
    },
  );
}
