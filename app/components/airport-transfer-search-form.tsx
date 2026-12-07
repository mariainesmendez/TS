import { useState } from "react";
import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import { MapPinIcon, PlaneIcon, SearchIcon } from "~/components/icons";
import { AIRPORT_LOCATIONS } from "~/lib/constants";

export function AirportTransferSearchForm({
  action,
  destinationLocations,
  from,
  to,
  direction,
  flightTime,
}: {
  action: string;
  destinationLocations: string[];
  from?: string;
  to?: string;
  direction?: "pickup" | "dropoff";
  flightTime?: string;
}) {
  const [dir, setDir] = useState<"pickup" | "dropoff">(direction ?? "pickup");
  const airportValue = dir === "pickup" ? from : to;
  const destinationValue = dir === "pickup" ? to : from;

  return (
    <Form
      method="get"
      action={action}
      className="space-y-3 rounded-2xl bg-white p-4 text-left shadow-xl dark:bg-gray-900"
    >
      <div className="flex gap-5 text-sm text-gray-700 dark:text-gray-300">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="direction"
            value="pickup"
            checked={dir === "pickup"}
            onChange={() => setDir("pickup")}
            className="h-4 w-4 accent-orange-600"
          />
          Airport pick-up
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="direction"
            value="dropoff"
            checked={dir === "dropoff"}
            onChange={() => setDir("dropoff")}
            className="h-4 w-4 accent-orange-600"
          />
          Airport drop-off
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
        <div>
          <label htmlFor="airport" className="mb-1 block text-xs font-semibold text-gray-500">
            {dir === "pickup" ? "Pickup airport" : "Drop-off airport"}
          </label>
          <div className="relative">
            <PlaneIcon className="pointer-events-none absolute top-1/2 left-3 z-10 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              id="airport"
              name={dir === "pickup" ? "from" : "to"}
              defaultValue={airportValue ?? ""}
              className="h-11 w-full appearance-none rounded-lg border bg-white pr-3 pl-9 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value="">Any airport</option>
              {AIRPORT_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="destination" className="mb-1 block text-xs font-semibold text-gray-500">
            {dir === "pickup" ? "Drop address" : "Pickup address"}
          </label>
          <div className="relative">
            <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 z-10 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              id="destination"
              name={dir === "pickup" ? "to" : "from"}
              defaultValue={destinationValue ?? ""}
              className="h-11 w-full appearance-none rounded-lg border bg-white pr-3 pl-9 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value="">Any location</option>
              {destinationLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="flightTime" className="mb-1 block text-xs font-semibold text-gray-500">
            Flight arrival time
          </label>
          <div className="relative">
            <PlaneIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="flightTime"
              name="flightTime"
              type="datetime-local"
              defaultValue={flightTime}
              style={{ colorScheme: "light" }}
              className="h-11 w-full rounded-lg border bg-white pr-3 pl-9 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <Button type="submit" className="h-11 gap-1.5">
          <SearchIcon className="h-4 w-4" />
          Search
        </Button>
      </div>
    </Form>
  );
}
