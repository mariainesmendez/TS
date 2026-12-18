import { useState } from "react";
import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import { DatePicker } from "~/components/date-picker";
import { MapPinIcon, SearchIcon } from "~/components/icons";
import { cn } from "~/lib/utils";

const FARE_TYPES = [
  { value: "regular", label: "Regular" },
  { value: "student", label: "Student" },
  { value: "labor", label: "Labor" },
] as const;

export type FlightOption = { value: string; label: string };

export function FlightSearchForm({
  namePrefix = "",
  fromOptions,
  toOptions,
  fromPlaceholder = "Select city",
  toPlaceholder = "Select city",
  allowSwap = true,
  from,
  to,
  tripType: initialTripType,
  fareType: initialFareType,
  departureDate,
  returnDate,
  passengers,
}: {
  namePrefix?: string;
  fromOptions: FlightOption[];
  toOptions: FlightOption[];
  fromPlaceholder?: string;
  toPlaceholder?: string;
  allowSwap?: boolean;
  from?: string;
  to?: string;
  tripType?: string;
  fareType?: string;
  departureDate?: string;
  returnDate?: string;
  passengers?: string;
}) {
  const [tripType, setTripType] = useState<"one_way" | "round_trip">(
    initialTripType === "round_trip" ? "round_trip" : "one_way",
  );
  const [fareType, setFareType] = useState(initialFareType ?? "regular");
  const [fromCity, setFromCity] = useState(from ?? "");
  const [toCity, setToCity] = useState(to ?? "");

  const field = (name: string) =>
    namePrefix ? `${namePrefix}${name.charAt(0).toUpperCase()}${name.slice(1)}` : name;

  function swapCities() {
    setFromCity(toCity);
    setToCity(fromCity);
  }

  const fromId = field("from");
  const toId = field("to");
  const departureId = field("departureDate");
  const returnId = field("returnDate");
  const passengersId = field("passengers");

  return (
    <Form
      method="get"
      action="/flights"
      className="rounded-2xl bg-white p-4 text-left shadow-xl dark:bg-gray-900"
    >
      <input type="hidden" name={field("tripType")} value={tripType} />
      <input type="hidden" name={field("fareType")} value={fareType} />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["one_way", "round_trip"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTripType(t)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
                tripType === t
                  ? "bg-orange-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300",
              )}
            >
              {t === "one_way" ? "One Way" : "Round Trip"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
          Fare Type:
          <div className="flex gap-1.5">
            {FARE_TYPES.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFareType(f.value)}
                className={cn(
                  "rounded-full px-3 py-1 transition-colors",
                  fareType === f.value
                    ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:items-end",
          tripType === "round_trip" ? "lg:grid-cols-6" : "lg:grid-cols-5",
        )}
      >
        <div className="relative lg:col-span-2">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 rounded-lg border bg-white dark:bg-gray-900">
            <div className="px-3 py-2">
              <label htmlFor={fromId} className="block text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                From
              </label>
              <select
                id={fromId}
                name={fromId}
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                className="w-full appearance-none bg-transparent text-sm font-semibold text-gray-900 focus:outline-none dark:text-gray-100"
              >
                <option value="">{fromPlaceholder}</option>
                {fromOptions.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            {allowSwap ? (
              <button
                type="button"
                onClick={swapCities}
                aria-label="Swap cities"
                className="mb-2 flex h-8 w-8 items-center justify-center rounded-full border text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                ⇄
              </button>
            ) : (
              <span className="mb-2 flex h-8 w-8 items-center justify-center text-gray-300">→</span>
            )}
            <div className="px-3 py-2">
              <label htmlFor={toId} className="block text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                To
              </label>
              <select
                id={toId}
                name={toId}
                value={toCity}
                onChange={(e) => setToCity(e.target.value)}
                className="w-full appearance-none bg-transparent text-sm font-semibold text-gray-900 focus:outline-none dark:text-gray-100"
              >
                <option value="">{toPlaceholder}</option>
                {toOptions.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor={departureId} className="mb-1 block text-xs font-semibold text-gray-500">
            Departure
          </label>
          <DatePicker id={departureId} name={departureId} defaultValue={departureDate} />
        </div>

        {tripType === "round_trip" ? (
          <div>
            <label htmlFor={returnId} className="mb-1 block text-xs font-semibold text-gray-500">
              Return
            </label>
            <DatePicker id={returnId} name={returnId} defaultValue={returnDate} />
          </div>
        ) : null}

        <div>
          <label htmlFor={passengersId} className="mb-1 block text-xs font-semibold text-gray-500">
            Travellers
          </label>
          <div className="relative">
            <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 hidden h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              id={passengersId}
              name={passengersId}
              defaultValue={passengers ?? "1"}
              className="h-11 w-full appearance-none rounded-lg border bg-white px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-900 dark:text-gray-100"
            >
              {Array.from({ length: 9 }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} {i === 0 ? "Adult" : "Adults"}
                </option>
              ))}
            </select>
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
