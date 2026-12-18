import { useState } from "react";
import { useSearchParams, Link } from "react-router";
import { authClient } from "~/lib/auth-client";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { EyeIcon, EyeOffIcon, GoogleIcon, FacebookIcon } from "~/components/icons";

export function meta() {
  return [
    { title: "Sign in — Tripshor" },
    { name: "robots", content: "noindex, follow" },
  ];
}

/**
 * Only follow `?next=` to a path on this site. Anything else — another origin
 * (`https://evil.com`, protocol-relative `//evil.com`, `/\evil.com`) or a
 * `javascript:` URL — would turn the login page into an open redirect or an
 * XSS sink, so it falls back to the home page.
 */
function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return "/";
  }
  try {
    const url = new URL(next, window.location.origin);
    if (url.origin !== window.location.origin) return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}

export default function Login() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [comingSoon, setComingSoon] = useState<string | null>(null);

  async function handleGoogle() {
    setGoogleLoading(true);
    setError(null);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: safeNextPath(searchParams.get("next")),
    });
    if (error) {
      setGoogleLoading(false);
      setError(
        error.message === "Provider not found"
          ? "Google sign-in isn't set up yet — please use email instead."
          : (error.message ?? "Could not sign in with Google."),
      );
    }
    // On success, better-auth redirects the browser to Google — nothing more to do here.
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await authClient.signIn.email({ email, password });
    setLoading(false);

    if (error) {
      setError(error.message ?? "Could not sign in.");
      return;
    }
    // Full navigation (not client-side) so the header picks up the new session cookie.
    window.location.href = safeNextPath(searchParams.get("next"));
  }

  const fieldClass =
    "h-12 rounded-xl border-0 bg-gray-100 px-4 text-base placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-orange-500 dark:bg-gray-800";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <div className="grid overflow-hidden rounded-2xl border shadow-sm md:grid-cols-2">
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
          <p className="mt-2 text-sm text-gray-500">
            Welcome back — sign in to manage your bookings.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-3">
            {error ? <p className="text-sm text-red-600">{error}</p> : null}

            <div>
              <Label htmlFor="email" className="sr-only">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass}
              />
            </div>

            <div className="relative">
              <Label htmlFor="password" className="sr-only">
                Password
              </Label>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${fieldClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <EyeOffIcon className="h-5 w-5" />
                ) : (
                  <EyeIcon className="h-5 w-5" />
                )}
              </button>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-xl text-base"
            >
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
            <span className="text-xs text-gray-400">or continue with</span>
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogle}
              disabled={googleLoading}
              className="h-11 gap-2 rounded-xl"
            >
              <GoogleIcon className="h-4 w-4" />
              {googleLoading ? "Redirecting..." : "Google"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setComingSoon("Facebook sign-in")}
              className="h-11 gap-2 rounded-xl"
            >
              <FacebookIcon className="h-4 w-4 text-[#1877F2]" />
              Facebook
            </Button>
          </div>
          {comingSoon ? (
            <p className="mt-2 text-center text-xs text-gray-500">
              {comingSoon} is coming soon.
            </p>
          ) : null}

          <p className="mt-4 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="font-medium text-orange-600 underline">
              Sign up
            </Link>
          </p>
        </div>

        <div className="relative hidden md:block">
          <img
            src="/auth-hero.jpg"
            alt="Trekker overlooking the Annapurna range"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
