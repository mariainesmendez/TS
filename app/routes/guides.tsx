import { Link } from "react-router";
import type { Route } from "./+types/guides";
import { listApprovedGuides } from "~/lib/guides.server";
import { r2PublicUrl } from "~/lib/images.server";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { UsersIcon } from "~/components/icons";

export function meta() {
  return [
    { title: "Guide & Porter Hiring — Tripshor" },
    {
      name: "description",
      content: "Hire verified trekking guides and porters in Nepal.",
    },
  ];
}

export async function loader() {
  const guides = await listApprovedGuides();
  return {
    guides: guides.map((g) => ({ ...g, photoUrl: r2PublicUrl(g.photoKey) })),
  };
}

const TYPE_LABELS: Record<string, string> = {
  guide: "Guide",
  porter: "Porter",
  guide_porter: "Guide + Porter",
};

export default function Guides({ loaderData }: Route.ComponentProps) {
  const { guides } = loaderData;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Guide & Porter Hiring</h1>
          <p className="mt-1 text-sm text-gray-500">
            Hire a verified local guide or porter for your trek in Nepal.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/guides/apply">Become a Guide or Porter</Link>
        </Button>
      </div>

      {guides.length === 0 ? (
        <div className="rounded-xl border bg-gray-50 px-6 py-16 text-center dark:bg-gray-900/40">
          <UsersIcon className="mx-auto h-8 w-8 text-gray-400" />
          <p className="mt-3 text-gray-500">
            No guides or porters are listed yet. Check back soon — or apply to
            be one of the first.
          </p>
          <Button asChild className="mt-4">
            <Link to="/guides/apply">Apply to join</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => (
            <Link key={g.id} to={`/guides/${g.id}`}>
              <Card className="h-full overflow-hidden transition-shadow hover:shadow-lg">
                <div className="aspect-square w-full overflow-hidden bg-gray-100">
                  {g.photoUrl ? (
                    <img
                      src={g.photoUrl}
                      alt={g.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <UsersIcon className="h-10 w-10 text-gray-300" />
                    </div>
                  )}
                </div>
                <CardContent className="space-y-1.5 p-3">
                  <Badge variant="secondary" className="text-xs">
                    {TYPE_LABELS[g.type]}
                  </Badge>
                  <h3 className="font-semibold">{g.name}</h3>
                  <p className="line-clamp-2 text-xs text-gray-500">
                    {g.expertise}
                  </p>
                  <p className="text-xs text-gray-400">{g.languages}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
