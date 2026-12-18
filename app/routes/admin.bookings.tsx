import { Form, data } from "react-router";
import type { Route } from "./+types/admin.bookings";
import {
  listAllBookings,
  adminSetBookingStatus,
  listVehicleInquiries,
  adminSetVehicleInquiryStatus,
  listGuideInquiries,
  adminSetGuideInquiryStatus,
  listHotelInquiries,
  adminSetHotelInquiryStatus,
  listFlightInquiries,
  adminSetFlightInquiryStatus,
  requireAdmin,
} from "~/lib/admin.server";
import { formatPrice } from "~/components/package-card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

export function meta() {
  return [{ title: "Bookings — Tripshor Admin" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const [bookings, vehicleInquiries, guideInquiries, hotelInquiries, flightInquiries] =
    await Promise.all([
      listAllBookings(),
      listVehicleInquiries(),
      listGuideInquiries(),
      listHotelInquiries(),
      listFlightInquiries(),
    ]);
  return { bookings, vehicleInquiries, guideInquiries, hotelInquiries, flightInquiries };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const kind = String(form.get("kind") ?? "");
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!id || !status) {
    return data({ error: "Invalid request." }, { status: 400 });
  }

  if (kind === "package") {
    const valid = ["pending", "confirmed", "cancelled", "completed", "refunded"];
    if (!valid.includes(status)) return data({ error: "Invalid status." }, { status: 400 });
    await adminSetBookingStatus(id, status as "pending" | "confirmed" | "cancelled" | "completed" | "refunded");
    return null;
  }

  const inquiryValid = ["pending", "contacted", "closed"];
  if (!inquiryValid.includes(status)) return data({ error: "Invalid status." }, { status: 400 });
  const inquiryStatus = status as "pending" | "contacted" | "closed";

  if (kind === "vehicle") {
    await adminSetVehicleInquiryStatus(id, inquiryStatus);
  } else if (kind === "guide") {
    await adminSetGuideInquiryStatus(id, inquiryStatus);
  } else if (kind === "hotel") {
    await adminSetHotelInquiryStatus(id, inquiryStatus);
  } else if (kind === "flight") {
    await adminSetFlightInquiryStatus(id, inquiryStatus);
  } else {
    return data({ error: "Invalid request." }, { status: 400 });
  }
  return null;
}

function InquiryStatusActions({ kind, id, status }: { kind: string; id: string; status: string }) {
  if (status === "closed") return null;
  return (
    <div className="flex justify-end gap-1">
      {status !== "contacted" ? (
        <Form method="post">
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value="contacted" />
          <Button type="submit" size="sm" variant="outline">
            Mark contacted
          </Button>
        </Form>
      ) : null}
      <Form method="post">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="closed" />
        <Button type="submit" size="sm" variant="outline">
          Close
        </Button>
      </Form>
    </div>
  );
}

export default function AdminBookings({ loaderData }: Route.ComponentProps) {
  const { bookings, vehicleInquiries, guideInquiries, hotelInquiries, flightInquiries } = loaderData;

  return (
    <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
      <h1 className="mb-4 text-lg font-semibold">Bookings</h1>
      <Tabs defaultValue="packages">
        <TabsList>
          <TabsTrigger value="packages">Packages & Spas ({bookings.length})</TabsTrigger>
          <TabsTrigger value="transport">Transport ({vehicleInquiries.length})</TabsTrigger>
          <TabsTrigger value="guides">Guide & Porter ({guideInquiries.length})</TabsTrigger>
          <TabsTrigger value="hotels">Hotels ({hotelInquiries.length})</TabsTrigger>
          <TabsTrigger value="flights">Flights ({flightInquiries.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="packages">
          {bookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No package bookings yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Voucher</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Traveler</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono text-xs">{b.voucherCode}</TableCell>
                    <TableCell>{b.packageTitle}</TableCell>
                    <TableCell className="text-sm text-gray-500">{b.vendorName}</TableCell>
                    <TableCell>{b.customerName}</TableCell>
                    <TableCell className="text-sm text-gray-500">{b.customerEmail}</TableCell>
                    <TableCell>{formatPrice(b.totalCents, b.currency)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{b.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {b.status !== "cancelled" && b.status !== "refunded" ? (
                          <>
                            <Form method="post">
                              <input type="hidden" name="kind" value="package" />
                              <input type="hidden" name="id" value={b.id} />
                              <input type="hidden" name="status" value="confirmed" />
                              <Button type="submit" size="sm" variant="outline">
                                Confirm
                              </Button>
                            </Form>
                            <Form method="post">
                              <input type="hidden" name="kind" value="package" />
                              <input type="hidden" name="id" value={b.id} />
                              <input type="hidden" name="status" value="refunded" />
                              <Button type="submit" size="sm" variant="outline">
                                Refund
                              </Button>
                            </Form>
                          </>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>

        <TabsContent value="transport">
          {vehicleInquiries.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No transport booking requests yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle / Route</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Travel date</TableHead>
                  <TableHead>Pax</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicleInquiries.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell>{v.vehicleTitle}</TableCell>
                    <TableCell>{v.customerName}</TableCell>
                    <TableCell className="text-sm text-gray-500">{v.customerEmail}</TableCell>
                    <TableCell className="text-sm text-gray-500">{v.customerPhone ?? "—"}</TableCell>
                    <TableCell>{v.travelDate ?? "—"}</TableCell>
                    <TableCell>{v.pax ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{v.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <InquiryStatusActions kind="vehicle" id={v.id} status={v.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>

        <TabsContent value="guides">
          {guideInquiries.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No guide/porter booking requests yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guide</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Trip date</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {guideInquiries.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell>{g.guideName}</TableCell>
                    <TableCell>{g.customerName}</TableCell>
                    <TableCell className="text-sm text-gray-500">{g.customerEmail}</TableCell>
                    <TableCell className="text-sm text-gray-500">{g.customerPhone ?? "—"}</TableCell>
                    <TableCell>{g.tripDate ?? "—"}</TableCell>
                    <TableCell className="max-w-56 truncate text-sm text-gray-500">{g.message}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{g.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <InquiryStatusActions kind="guide" id={g.id} status={g.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>

        <TabsContent value="hotels">
          {hotelInquiries.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No hotel booking requests yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hotel</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Guests</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {hotelInquiries.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell>{h.hotelName}</TableCell>
                    <TableCell>{h.customerName}</TableCell>
                    <TableCell className="text-sm text-gray-500">{h.customerEmail}</TableCell>
                    <TableCell className="text-sm text-gray-500">{h.customerPhone ?? "—"}</TableCell>
                    <TableCell>{h.checkIn ?? "—"}</TableCell>
                    <TableCell>{h.checkOut ?? "—"}</TableCell>
                    <TableCell>{h.guests ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{h.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <InquiryStatusActions kind="hotel" id={h.id} status={h.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>

        <TabsContent value="flights">
          {flightInquiries.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No flight booking requests yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Route</TableHead>
                  <TableHead>Trip</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Departure</TableHead>
                  <TableHead>Return</TableHead>
                  <TableHead>Pax</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {flightInquiries.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell>
                      {f.fromCity} → {f.toCity}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {f.tripType === "round_trip" ? "Round trip" : "One way"}
                    </TableCell>
                    <TableCell>{f.customerName}</TableCell>
                    <TableCell className="text-sm text-gray-500">{f.customerEmail}</TableCell>
                    <TableCell>{f.departureDate ?? "—"}</TableCell>
                    <TableCell>{f.returnDate ?? "—"}</TableCell>
                    <TableCell>{f.passengers ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{f.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <InquiryStatusActions kind="flight" id={f.id} status={f.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
