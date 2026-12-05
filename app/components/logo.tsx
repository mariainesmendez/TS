export function Logo({ className = "h-7" }: { className?: string }) {
  return (
    <>
      <img
        src="/logo-red.webp"
        alt="Tripshor"
        className={`${className} w-auto dark:hidden`}
      />
      <img
        src="/logo-white.webp"
        alt="Tripshor"
        className={`${className} hidden w-auto dark:block`}
      />
    </>
  );
}
