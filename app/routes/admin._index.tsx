import { Link } from "react-router";
import type { Route } from "./+types/admin._index";
import {
  getAdminStats,
  getMonthlyRevenueSeries,
  getBookingStatusBreakdown,
  getPackageCategoryBreakdown,
  listLatestBookings,
  requireAdmin,
} from "~/lib/admin.server";
import { formatPrice } from "~/components/package-card";
import { CATEGORIES } from "~/lib/constants";
import { StatCard } from "~/components/dashboard/stat-card";
import { LineChart } from "~/components/dashboard/line-chart";
import { DonutChart } from "~/components/dashboard/donut-chart";
import { BarList } from "~/components/dashboard/bar-list";
import { Badge } from "~/components/ui/badge";
import {
  DollarSignIcon,
  UsersIcon,
  StoreIcon,
  TicketIcon,
} from "~/components/icons";

export function meta() {
  return [{ title: "Admin overview — Tripshor" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const [stats, revenueSeries, statusBreakdown, categoryBreakdown, latestBookings] =
    await Promise.all([
      getAdminStats(),
      getMonthlyRevenueSeries(),
      getBookingStatusBreakdown(),
      getPackageCategoryBreakdown(),
      listLatestBookings(5),
    ]);
  return { stats, revenueSeries, statusBreakdown, categoryBreakdown, latestBookings };
}

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  completed: "#10b981",
  cancelled: "#ef4444",
  refunded: "#8b5cf6",
};

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
);

export default function AdminOverview({ loaderData }: Route.ComponentProps) {
  const { stats, revenueSeries, statusBreakdown, categoryBreakdown, latestBookings } =
    loaderData;

  const statusSegments = statusBreakdown.map((s) => ({
    label: s.status,
    value: s.count,
    color: STATUS_COLORS[s.status] ?? "#9ca3af",
  }));

  const categoryItems = categoryBreakdown.map((c) => ({
    label: CATEGORY_LABELS[c.category] ?? c.category,
    value: c.count,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total earnings"
          value={formatPrice(stats.totalRevenueCents, "USD")}
          icon={DollarSignIcon}
          color="orange"
        />
        <StatCard
          label="Total users"
          value={stats.userCount.toLocaleString()}
          icon={UsersIcon}
          color="blue"
        />
        <StatCard
          label="Vendors"
          value={stats.vendorCount.toLocaleString()}
          icon={StoreIcon}
          color="purple"
        />
        <StatCard
          label="New bookings this month"
          value={stats.newBookingsThisMonth.toLocaleString()}
          icon={TicketIcon}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Earnings, last 6 months</h2>
            <span className="text-xs text-gray-400">Confirmed & completed bookings</span>
          </div>
          <LineChart data={revenueSeries} />
        </div>

        <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
          <h2 className="mb-4 font-semibold">Bookings by status</h2>
          {statusSegments.length === 0 ? (
            <p className="text-sm text-gray-400">No bookings yet.</p>
          ) : (
            <DonutChart
              segments={statusSegments}
              centerValue={stats.bookingCount.toLocaleString()}
              centerLabel="Bookings"
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Latest bookings</h2>
            <Link to="/admin/bookings" className="text-xs font-medium text-orange-600 hover:underline">
              View all
            </Link>
          </div>
          {latestBookings.length === 0 ? (
            <p className="text-sm text-gray-400">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {latestBookings.map((b) => (
                <div key={b.id} className="flex items-center gap-3">
                  <div className="h-11 w-11 flex-none overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                    {b.coverImageUrl ? (
                      <img
                        src={b.coverImageUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{b.packageTitle}</p>
                    <p className="truncate text-xs text-gray-400">
                      {b.customerName} &middot; {b.travelDate}
                    </p>
                  </div>
                  <div className="flex-none text-right">
                    <p className="text-sm font-medium">{formatPrice(b.totalCents, b.currency)}</p>
                    <Badge variant="secondary" className="text-[10px]">
                      {b.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
          <h2 className="mb-4 font-semibold">Packages by category</h2>
          {categoryItems.length === 0 ? (
            <p className="text-sm text-gray-400">No packages yet.</p>
          ) : (
            <BarList items={categoryItems} />
          )}
        </div>
      </div>
    </div>
  );
}
