import { Link } from "react-router";
import { Button } from "~/components/ui/button";

export function meta() {
  return [
    { title: "Application received — Tripshor" },
    { name: "robots", content: "noindex, follow" },
  ];
}

export default function GuidesApplyThanks() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Application received</h1>
      <p className="mt-3 text-gray-500">
        Thanks for applying to join Tripshor's Guide & Porter directory. We'll
        review your application and email you once it's approved.
      </p>
      <Button asChild className="mt-6">
        <Link to="/guides">Back to Guide & Porter Hiring</Link>
      </Button>
    </div>
  );
}
