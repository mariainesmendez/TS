import { useState } from "react";
import { useFetcher } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { DatePicker } from "~/components/date-picker";
import { format } from "date-fns";

export function FlightInquiryDialog({
  routeId,
  fromCity,
  toCity,
  tripType,
  fareType,
  trigger,
}: {
  routeId: string;
  fromCity: string;
  toCity: string;
  tripType?: "one_way" | "round_trip";
  fareType?: string;
  trigger: React.ReactNode;
}) {
  const fetcher = useFetcher<{ success?: boolean; error?: string }>();
  const [open, setOpen] = useState(false);
  const [localTripType, setLocalTripType] = useState<"one_way" | "round_trip">(
    tripType ?? "one_way",
  );
  const submitted = fetcher.data?.success === true;

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {fromCity} → {toCity}
          </DialogTitle>
        </DialogHeader>

        {submitted ? (
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
            Request sent — our team will confirm fares and availability by email soon.
          </p>
        ) : (
          <fetcher.Form method="post" action="/flights" className="space-y-3">
            {fetcher.data?.error ? (
              <p className="text-sm text-red-600">{fetcher.data.error}</p>
            ) : null}
            <input type="hidden" name="intent" value="inquiry" />
            <input type="hidden" name="routeId" value={routeId} />
            <input type="hidden" name="fromCity" value={fromCity} />
            <input type="hidden" name="toCity" value={toCity} />
            <input type="hidden" name="tripType" value={localTripType} />
            <input type="hidden" name="fareType" value={fareType ?? "regular"} />

            <div className="flex gap-2">
              {(["one_way", "round_trip"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setLocalTripType(t)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    localTripType === t
                      ? "bg-orange-600 text-white"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                  }`}
                >
                  {t === "one_way" ? "One Way" : "Round Trip"}
                </button>
              ))}
            </div>

            <div>
              <Label htmlFor="customerName">Full name</Label>
              <Input id="customerName" name="customerName" required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="customerEmail">Email</Label>
              <Input id="customerEmail" name="customerEmail" type="email" required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="customerPhone">Phone</Label>
              <Input id="customerPhone" name="customerPhone" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="departureDate">Departure date</Label>
                <div className="mt-1">
                  <DatePicker
                    id="departureDate"
                    name="departureDate"
                    min={format(new Date(), "yyyy-MM-dd")}
                  />
                </div>
              </div>
              {localTripType === "round_trip" ? (
                <div>
                  <Label htmlFor="returnDate">Return date</Label>
                  <div className="mt-1">
                    <DatePicker
                      id="returnDate"
                      name="returnDate"
                      min={format(new Date(), "yyyy-MM-dd")}
                      align="right"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <Label htmlFor="passengers">Passengers</Label>
                  <Input
                    id="passengers"
                    name="passengers"
                    type="number"
                    min={1}
                    defaultValue={1}
                    className="mt-1"
                  />
                </div>
              )}
            </div>
            {localTripType === "round_trip" ? (
              <div>
                <Label htmlFor="passengers">Passengers</Label>
                <Input
                  id="passengers"
                  name="passengers"
                  type="number"
                  min={1}
                  defaultValue={1}
                  className="mt-1"
                />
              </div>
            ) : null}

            <Button type="submit" className="w-full" disabled={fetcher.state !== "idle"}>
              {fetcher.state !== "idle" ? "Sending..." : "Send request"}
            </Button>
            <p className="text-center text-xs text-gray-400">
              Payment is not collected now — our team confirms fares and availability by email.
            </p>
          </fetcher.Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
