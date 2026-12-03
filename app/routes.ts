import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  layout("routes/layout.tsx", [
    index("routes/home.tsx"),
    route("about", "routes/about.tsx"),
    route("search", "routes/search.tsx"),
    route("transport", "routes/transport.tsx"),
    route("guides", "routes/guides.tsx"),
    route("guides/apply", "routes/guides.apply.tsx"),
    route("guides/apply/thanks", "routes/guides.apply.thanks.tsx"),
    route("guides/:id", "routes/guides.$id.tsx"),
    route("packages/:slug", "routes/packages.$slug.tsx"),
    route("bookings/:voucherCode", "routes/bookings.$voucherCode.tsx"),
    route("login", "routes/login.tsx"),
    route("signup", "routes/signup.tsx"),
    route("vendor", "routes/vendor.tsx"),
  ]),
  // Dashboard routes render their own sidebar shell (DashboardShell), not
  // the public SiteHeader/SiteFooter, so they live outside routes/layout.tsx.
  layout("routes/vendor.layout.tsx", [
    route("vendor/dashboard", "routes/vendor.dashboard.tsx"),
    route("vendor/bookings", "routes/vendor.bookings.tsx"),
    route("vendor/packages/new", "routes/vendor.packages.new.tsx"),
    route("vendor/packages/:id/edit", "routes/vendor.packages.$id.edit.tsx"),
  ]),
  route("admin", "routes/admin.tsx", [
    index("routes/admin._index.tsx"),
    route("vendors", "routes/admin.vendors.tsx"),
    route("vendors/:id/edit", "routes/admin.vendors.$id.edit.tsx"),
    route("packages", "routes/admin.packages.tsx"),
    route("packages/:id/edit", "routes/admin.packages.$id.edit.tsx"),
    route("bookings", "routes/admin.bookings.tsx"),
    route("guides", "routes/admin.guides.tsx"),
    route("guides/:id/edit", "routes/admin.guides.$id.edit.tsx"),
  ]),
] satisfies RouteConfig;
