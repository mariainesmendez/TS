export function SiteFooter() {
  return (
    <footer className="border-t bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-gray-500">
        <p className="font-semibold text-gray-700 dark:text-gray-300">Tripshor</p>
        <p className="mt-1">
          Discover and book tours, activities, and experiences from local
          operators.
        </p>
        <p className="mt-6">&copy; {new Date().getFullYear()} Tripshor. All rights reserved.</p>
      </div>
    </footer>
  );
}
