import type { ComponentType, SVGProps } from "react";

const COLOR_MAP = {
  orange: "bg-orange-500",
  blue: "bg-blue-500",
  purple: "bg-violet-500",
  green: "bg-emerald-500",
} as const;

export function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  color: keyof typeof COLOR_MAP;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl ${COLOR_MAP[color]} p-5 text-white shadow-sm`}
    >
      <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-white/20">
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-2xl font-bold leading-tight">{value}</p>
        <p className="text-sm text-white/80">{label}</p>
      </div>
    </div>
  );
}
