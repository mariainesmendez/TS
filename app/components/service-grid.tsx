import type { SVGProps } from "react";

export type ServiceGridItem = {
  icon: (props: SVGProps<SVGSVGElement>) => React.ReactNode;
  title: string;
  description: string;
};

export function ServiceGrid({ items }: { items: ServiceGridItem[] }) {
  return (
    <section className="border-t bg-gray-50 dark:border-gray-800 dark:bg-gray-900/40">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((item) => (
          <div key={item.title} className="flex flex-col items-start gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
              <item.icon className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
