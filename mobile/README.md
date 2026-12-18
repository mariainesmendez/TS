# Tripshor mobile (iOS + Android)

Expo (SDK 58) + Expo Router app. One TypeScript codebase builds both store apps.
It talks to the same Cloudflare Worker as the website through the JSON API in
[`workers/api/mobile.ts`](../workers/api/mobile.ts), mounted at `/api/v1`.

## What's in it

| Area | Screens |
| --- | --- |
| Browse & search | Home (categories, carousels), Explore (search, category/region filters, paging), package detail, hotels, transport, guides & porters |
| Account | Sign in / sign up (Better Auth, bearer token in Keychain/Keystore), Saved (wishlist), Trips (bookings + vouchers) |
| Booking | Option, date (respects capacity/sold-out), travellers, lead traveller → pending reservation + voucher. Price-on-request packages, hotels, transport and guides use inquiry forms |
| Vendor | Apply, dashboard stats, confirm/decline/complete bookings, create/edit packages with cover photo upload, publish (approved vendors only) |

**Payments are not in the app yet.** The website doesn't take payments either: bookings are
"reserve now, pay later" (`status: pending`). Adding Stripe/PayPal/Khalti/eSewa needs a server-side
checkout first; the app would then open that checkout.

## Run it locally

```bash
# terminal 1 — the Worker (site + API) at http://localhost:5173
npm run dev

# terminal 2 — the app
cd mobile
npm install
echo "EXPO_PUBLIC_API_URL=http://localhost:5173" > .env.local   # Android emulator: http://10.0.2.2:5173
npx expo start          # press i (iOS simulator), a (Android emulator) or w (web)
```

Without `EXPO_PUBLIC_API_URL` the app uses `https://tripshor.com`. The `/api/v1` endpoints only work
there after `npm run deploy` ships the Worker changes.

iOS Simulator needs Xcode; Android emulator needs Android Studio. Or skip both: build in the cloud
with EAS (below) and install on a real phone.

## Build for the stores (EAS)

```bash
cd mobile
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform ios       # needs an Apple Developer account
npx eas-cli@latest submit --platform android   # needs a Google Play Console account
```

App ids: `com.tripshor.app` (both platforms), URL scheme `tripshor://`.
Icons and splash are generated from the brand logo into `assets/`.

## How auth works

The app posts to `/api/auth/sign-in/email` with `Origin: tripshor://` (trusted in
`app/lib/auth.server.ts`). Better Auth's `bearer()` plugin returns the session token in the
`set-auth-token` header; the app stores it with `expo-secure-store` and sends
`Authorization: Bearer <token>` on every request.

## Checks

```bash
npx tsc --noEmit
npx expo-doctor
```
