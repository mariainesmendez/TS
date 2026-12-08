import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameDay,
  isSameMonth,
  isBefore,
  parseISO,
  isValid,
} from "date-fns";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "~/components/icons";
import { cn } from "~/lib/utils";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const POPOVER_WIDTH = 288; // w-72
const VIEWPORT_MARGIN = 8;

function computePopoverPosition(trigger: DOMRect, align: "left" | "right") {
  const width = Math.min(POPOVER_WIDTH, window.innerWidth - VIEWPORT_MARGIN * 2);
  let left = align === "right" ? trigger.right - width : trigger.left;
  left = Math.min(left, window.innerWidth - width - VIEWPORT_MARGIN);
  left = Math.max(left, VIEWPORT_MARGIN);
  return { top: trigger.bottom + 8, left, width };
}

function parseDateSafe(value?: string) {
  if (!value) return undefined;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : undefined;
}

export function DatePicker({
  name,
  id,
  defaultValue,
  min,
  required,
  placeholder = "Select date",
  className,
  align = "left",
}: {
  name: string;
  id?: string;
  defaultValue?: string;
  min?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  align?: "left" | "right";
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const selectedDate = parseDateSafe(value);
  const minDate = parseDateSafe(min);
  const [viewMonth, setViewMonth] = useState(() => selectedDate ?? minDate ?? new Date());
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        popoverRef.current &&
        !popoverRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    function update() {
      if (containerRef.current) {
        setCoords(computePopoverPosition(containerRef.current.getBoundingClientRect(), align));
      }
    }
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, align]);

  const gridStart = startOfWeek(startOfMonth(viewMonth));
  const gridEnd = endOfWeek(endOfMonth(viewMonth));
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <input
        type="date"
        id={id}
        name={name}
        value={value}
        min={min}
        required={required}
        onChange={(e) => {
          setValue(e.target.value);
          const d = parseDateSafe(e.target.value);
          if (d) setViewMonth(d);
        }}
        className="sr-only"
      />
      <button
        type="button"
        onClick={() => {
          if (selectedDate) setViewMonth(selectedDate);
          setOpen((o) => !o);
        }}
        className="relative flex h-11 w-full items-center gap-2 rounded-lg border bg-white pr-3 pl-9 text-left text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-900"
      >
        <CalendarIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <span className={selectedDate ? "text-gray-900 dark:text-gray-100" : "text-gray-400"}>
          {selectedDate ? format(selectedDate, "d MMM yyyy") : placeholder}
        </span>
      </button>

      {open && coords
        ? createPortal(
            <div
              ref={popoverRef}
              style={{ position: "fixed", top: coords.top, left: coords.left, width: coords.width }}
              className="z-50 rounded-xl border bg-white p-3 shadow-xl dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setViewMonth((m) => subMonths(m, 1))}
                  className="rounded-md p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                  aria-label="Previous month"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>
                <p className="text-sm font-semibold">{format(viewMonth, "MMMM yyyy")}</p>
                <button
                  type="button"
                  onClick={() => setViewMonth((m) => addMonths(m, 1))}
                  className="rounded-md p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                  aria-label="Next month"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 pb-1 text-center text-[11px] font-medium text-gray-400">
                {WEEKDAYS.map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                  const disabled = minDate ? isBefore(day, minDate) && !isSameDay(day, minDate) : false;
                  const outside = !isSameMonth(day, viewMonth);
                  const selected = selectedDate ? isSameDay(day, selectedDate) : false;
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setValue(format(day, "yyyy-MM-dd"));
                        setOpen(false);
                      }}
                      className={cn(
                        "h-8 w-8 rounded-full text-xs transition-colors",
                        outside && "text-gray-300 dark:text-gray-700",
                        disabled && "cursor-not-allowed text-gray-200 dark:text-gray-800",
                        selected
                          ? "bg-orange-600 font-semibold text-white"
                          : !disabled && "hover:bg-orange-50 dark:hover:bg-orange-950/40",
                      )}
                    >
                      {format(day, "d")}
                    </button>
                  );
                })}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
