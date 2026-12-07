import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import { MapPinIcon, CalendarIcon, SearchIcon } from "~/components/icons";

export function TransportSearchForm({
  action,
  locations,
  from,
  to,
  arrivalDate,
  departureDate,
}: {
  action: string;
  locations: string[];
  from?: string;
  to?: string;
  arrivalDate?: string;
  departureDate?: string;
}) {
  return (
    <Form
      method="get"
      action={action}
      className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-4 text-left shadow-xl sm:grid-cols-2 lg:grid-cols-5 lg:items-end dark:bg-gray-900"
    >
      <div>
        <label htmlFor="from" className="mb-1 block text-xs font-semibold text-gray-500">
          Pickup location
        </label>
        <div className="relative">
          <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            id="from"
            name="from"
            list="transport-locations"
            defaultValue={from}
            placeholder="e.g. Kathmandu"
            className="h-11 w-full rounded-lg border pr-3 pl-9 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      <div>
        <label htmlFor="to" className="mb-1 block text-xs font-semibold text-gray-500">
          Drop location
        </label>
        <div className="relative">
          <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            id="to"
            name="to"
            list="transport-locations"
            defaultValue={to}
            placeholder="e.g. Chitwan"
            className="h-11 w-full rounded-lg border pr-3 pl-9 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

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
            className="h-11 w-full rounded-lg border pr-3 pl-9 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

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
            className="h-11 w-full rounded-lg border pr-3 pl-9 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      <Button type="submit" className="h-11 gap-1.5">
        <SearchIcon className="h-4 w-4" />
        Search
      </Button>

      <datalist id="transport-locations">
        {locations.map((loc) => (
          <option key={loc} value={loc} />
        ))}
      </datalist>
    </Form>
  );
}
