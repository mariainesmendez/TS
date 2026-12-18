import { useState } from "react";
import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import { DatePicker } from "~/components/date-picker";
import { MapPinIcon, PlaneIcon, SearchIcon } from "~/components/icons";
import { cn } from "~/lib/utils";

const FARE_TYPES = [
  { value: "regular", label: "Regular" },
  { value: "student", label: "Student" },
  { value: "labor", label: "Labor" },
] as const;

export type FlightOption = { value: string; label: string };

export function FlightSearchForm({
  domesticCities,
  intlFromOptions,
  intlToOptions,
  category: initialCategory,
  from,
  to,
  tripType: initialTripType,
  fareType: initialFareType,
  departureDate,
  returnDate,
  passengers,
}: {
  domesticCities: string[];
  intlFromOptions: FlightOption[];
  intlToOptions: FlightOption[];
  category?: string;
  from?: string;
  to?: string;
  tripType?: string;
  fareType?: string;
  departureDate?: string;
  returnDate?: string;
  passengers?: string;
}) {
  const [category, setCategory] = useState<"domestic" | "international">(
    initialCategory === "international" ? "international" : "domestic",
  );
  const [tripType, setTripType] = useState<"one_way" | "round_trip">(
    initialTripType === "round_trip" ? "round_trip" : "one_way",
  );
  const [fareType, setFareType] = useState(initialFareType ?? "regular");
  const [fromCity, setFromCity] = useState(from ?? "");
  const [toCity, setToCity] = useState(to ?? "");

  const domesticOptions: FlightOption[] = domesticCities.map((c) => ({ value: c, label: c }));
  const fromOptions = category === "domestic" ? domesticOptions : intlFromOptions;
  const toOptions = category === "domestic" ? domesticOptions : intlToOptions;
  const allowSwap = category === "domestic";

  function selectCategory(next: "domestic" | "international") {
    if (next === category) return;
    setCategory(next);
    setFromCity("");
    setToCity("");
    if (next === "domestic") setFareType("regular");
  }

  function swapCities() {
    setFromCity(toCity);
    setToCity(fromCity);
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white text-left shadow-xl dark:bg-gray-900">
      <div className="flex">
        {(
          [
            { value: "domestic", label: "Domestic Flights", icon: PlaneIcon },
            { value: "international", label: "International Flights", icon: MapPinIcon },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => selectCategory(tab.value)}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-semibold transition-colors",
              category === tab.value
                ? "bg-orange-600 text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400",
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <Form method="get" action="/flights" className="p-4">
        <input type="hidden" name="category" value={category} />
        <input type="hidden" name="tripType" value={tripType} />
        <input type="hidden" name="fareType" value={fareType} />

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

          {category === "international" ? (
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
          ) : null}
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
                <label htmlFor="from" className="block text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                  From
                </label>
                <select
                  id="from"
                  name="from"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  className="w-full appearance-none bg-transparent text-sm font-semibold text-gray-900 focus:outline-none dark:text-gray-100"
                >
                  <option value="">Select city</option>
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
                <label htmlFor="to" className="block text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                  To
                </label>
                <select
                  id="to"
                  name="to"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  className="w-full appearance-none bg-transparent text-sm font-semibold text-gray-900 focus:outline-none dark:text-gray-100"
                >
                  <option value="">Select city</option>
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
            <label htmlFor="departureDate" className="mb-1 block text-xs font-semibold text-gray-500">
              Departure
            </label>
            <DatePicker id="departureDate" name="departureDate" defaultValue={departureDate} />
          </div>

          {tripType === "round_trip" ? (
            <div>
              <label htmlFor="returnDate" className="mb-1 block text-xs font-semibold text-gray-500">
                Return
              </label>
              <DatePicker id="returnDate" name="returnDate" defaultValue={returnDate} />
            </div>
          ) : null}

          <div>
            <label htmlFor="passengers" className="mb-1 block text-xs font-semibold text-gray-500">
              Travellers
            </label>
            <div className="relative">
              <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 hidden h-4 w-4 -translate-y-1/2 text-gray-400" />
              <select
                id="passengers"
                name="passengers"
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
    </div>
  );
}
