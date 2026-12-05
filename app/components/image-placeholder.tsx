import { Logo } from "~/components/logo";

export function ImagePlaceholder({
  logoClassName = "h-8",
}: {
  logoClassName?: string;
}) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <Logo className={`${logoClassName} w-auto opacity-60`} />
    </div>
  );
}
