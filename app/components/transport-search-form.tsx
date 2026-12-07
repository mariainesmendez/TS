import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import { MapPinIcon, CalendarIcon, SearchIcon } from "~/components/icons";
import { cn } from "~/lib/utils";

export function TransportSearchForm({
  action,
  fromLocations,
  toLocations,
  from,
  to,
  arrivalDate,
  departureDate,
  dateMode = "double",
}: {
  action: string;
  fromLocations: string[];
  toLocations: string[];
  from?: string;
  to?: string;
  arrivalDate?: string;
  departureDate?: string;
  dateMode?: "single" | "double";
}) {
  return (
    <Form
      method="get"
      action={action}
      className={cn(
        "grid grid-cols-1 gap-3 rounded-2xl bg-white p-4 text-left shadow-xl sm:grid-cols-2 lg:items-end dark:bg-gray-900",
        dateMode === "double" ? "lg:grid-cols-5" : "lg:grid-cols-4",
      )}
    >
      <div>
        <label htmlFor="from" className="mb-1 block text-xs font-semibold text-gray-500">
          Pickup location
        </label>
        <div className="relative">
          <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 z-10 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <select
            id="from"
            name="from"
            defaultValue={from ?? ""}
            className="h-11 w-full appearance-none rounded-lg border bg-white pr-3 pl-9 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-900 dark:text-gray-100"
          >
            <option value="">Any pickup location</option>
            {fromLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="to" className="mb-1 block text-xs font-semibold text-gray-500">
          Drop location
        </label>
        <div className="relative">
          <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 z-10 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <select
            id="to"
            name="to"
            defaultValue={to ?? ""}
            className="h-11 w-full appearance-none rounded-lg border bg-white pr-3 pl-9 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-900 dark:text-gray-100"
          >
            <option value="">Any drop location</option>
            {toLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {dateMode === "double" ? (
        <div>
          <label htmlFor="arrivalDate" className="mb-1 block text-xs font-semibold text-gray-500">
            Arrival date
          </label>
          <div className="relative">
            <CalendarIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="arrivalDate"
              name="arrivalDate"
              type="date"
              defaultValue={arrivalDate}
              style={{ colorScheme: "light" }}
              className="h-11 w-full rounded-lg border bg-white pr-3 pl-9 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      ) : null}

      <div>
        <label htmlFor="departureDate" className="mb-1 block text-xs font-semibold text-gray-500">
          Departure date
        </label>
        <div className="relative">
          <CalendarIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            id="departureDate"
            name="departureDate"
            type="date"
            defaultValue={departureDate}
            style={{ colorScheme: "light" }}
            className="h-11 w-full rounded-lg border bg-white pr-3 pl-9 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      <Button type="submit" className="h-11 gap-1.5">
        <SearchIcon className="h-4 w-4" />
        Search
      </Button>
    </Form>
  );
}
