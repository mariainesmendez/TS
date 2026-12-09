import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import { Logo } from "~/components/logo";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "icon", href: "/favicon.ico", sizes: "any" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#FC0F0D" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let status: number | string = 500;
  let heading = "Something went wrong";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    status = error.status;
    if (error.status === 404) {
      heading = "Oops, This Page Not Found!";
      details = "The link might be corrupted, or the page may have been removed.";
    } else {
      heading = error.statusText || heading;
    }
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    heading = "Dev error";
    details = error.message;
    stack = error.stack;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center dark:bg-gray-950">
      <Logo className="mb-10 h-8" />
      <p className="text-7xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100 sm:text-8xl">
        {status}
      </p>
      <h1 className="mt-6 text-2xl font-semibold text-gray-500 sm:text-3xl dark:text-gray-400">
        {heading}
      </h1>
      <p className="mt-3 max-w-md text-sm text-gray-400 dark:text-gray-500">
        {details}
      </p>
      <a
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-full bg-orange-600 px-6 text-sm font-semibold text-white hover:bg-orange-700"
      >
        Go back home
      </a>
      {stack ? (
        <pre className="mt-8 w-full max-w-2xl overflow-x-auto rounded-lg bg-gray-900 p-4 text-left text-xs text-gray-100">
          <code>{stack}</code>
        </pre>
      ) : null}
    </div>
  );
}
