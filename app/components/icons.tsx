import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function base(children: React.ReactNode, props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export function CompassIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </>,
    props,
  );
}

export function MountainIcon(props: IconProps) {
  return base(
    <path d="m8 3 4 8 5-5 5 15H2L8 3z" />,
    props,
  );
}

export function BusIcon(props: IconProps) {
  return base(
    <>
      <path d="M8 6v6" />
      <path d="M15 6v6" />
      <path d="M2 12h19.6" />
      <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3" />
      <circle cx="7" cy="18" r="2" />
      <path d="M9 18h5" />
      <circle cx="16" cy="18" r="2" />
    </>,
    props,
  );
}

export function HomeIcon(props: IconProps) {
  return base(
    <>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </>,
    props,
  );
}

export function ShieldCheckIcon(props: IconProps) {
  return base(
    <>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </>,
    props,
  );
}

export function BadgePercentIcon(props: IconProps) {
  return base(
    <>
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
      <path d="m15 9-6 6" />
      <path d="M9 9h.01" />
      <path d="M15 15h.01" />
    </>,
    props,
  );
}

export function CalendarIcon(props: IconProps) {
  return base(
    <>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </>,
    props,
  );
}

export function CalendarCheckIcon(props: IconProps) {
  return base(
    <>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
      <path d="m9 16 2 2 4-4" />
    </>,
    props,
  );
}

export function ClockIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </>,
    props,
  );
}

export function MapPinIcon(props: IconProps) {
  return base(
    <>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </>,
    props,
  );
}

export function StarIcon(props: IconProps) {
  return base(
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
    props,
  );
}

export function UsersIcon(props: IconProps) {
  return base(
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>,
    props,
  );
}

export function XCircleIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </>,
    props,
  );
}

export function CheckIcon(props: IconProps) {
  return base(<path d="M20 6 9 17l-5-5" />, props);
}

export function CheckCircleIcon(props: IconProps) {
  return base(
    <>
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </>,
    props,
  );
}

export function ShareIcon(props: IconProps) {
  return base(
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
      <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
    </>,
    props,
  );
}

export function CopyIcon(props: IconProps) {
  return base(
    <>
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </>,
    props,
  );
}

export function TrashIcon(props: IconProps) {
  return base(
    <>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </>,
    props,
  );
}

export function RefreshIcon(props: IconProps) {
  return base(
    <>
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M8 16H3v5" />
    </>,
    props,
  );
}

export function SparklesIcon(props: IconProps) {
  return base(
    <>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
      <path d="M4 17v2" />
      <path d="M5 18H3" />
    </>,
    props,
  );
}

export function ChevronDownIcon(props: IconProps) {
  return base(<path d="m6 9 6 6 6-6" />, props);
}

export function MenuIcon(props: IconProps) {
  return base(
    <>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </>,
    props,
  );
}

export function EyeIcon(props: IconProps) {
  return base(
    <>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </>,
    props,
  );
}

export function EyeOffIcon(props: IconProps) {
  return base(
    <>
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </>,
    props,
  );
}

export function ArrowUpIcon(props: IconProps) {
  return base(
    <>
      <path d="M12 19V5" />
      <path d="m5 12 7-7 7 7" />
    </>,
    props,
  );
}

export function MountainFlagIcon(props: IconProps) {
  return base(
    <>
      <path d="M3 20h18L12 4 3 20Z" />
      <path d="M12 4v6" />
      <path d="M12 4 16 6 12 8" />
    </>,
    props,
  );
}

export function MapIcon(props: IconProps) {
  return base(
    <>
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
      <path d="M9 3v15" />
      <path d="M15 6v15" />
    </>,
    props,
  );
}

export function FootprintsIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M12 6.5v5" />
      <path d="m12 11.5-4.5 8.5" />
      <path d="m12 11.5 4.5 8.5" />
      <path d="m12 8.5-5 2" />
      <path d="m12 8.5 5 2" />
    </>,
    props,
  );
}

export function CarIcon(props: IconProps) {
  return base(
    <>
      <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L19 11l-2-3.4a1 1 0 0 0-.86-.5H6.76a2 2 0 0 0-1.79 1.11L4 10.5 2.26 11.9a1 1 0 0 0-.26.68V16h2" />
      <circle cx="6.5" cy="16.5" r="2.5" />
      <circle cx="16.5" cy="16.5" r="2.5" />
    </>,
    props,
  );
}

export function HelicopterIcon(props: IconProps) {
  return base(
    <>
      <path d="M2 11h10" />
      <path d="M7 5v6" />
      <path d="M12 11c0-1.5-1-5-4-5" />
      <path d="M9 17h5.5a2.5 2.5 0 0 0 0-5h-7A2.5 2.5 0 0 1 5 9.5" />
      <path d="M13 17v3" />
      <path d="M8 20h10" />
      <path d="M18.5 12.5 22 11" />
    </>,
    props,
  );
}

export function HeadsetIcon(props: IconProps) {
  return base(
    <>
      <path d="M3 11a9 9 0 0 1 18 0" />
      <path d="M21 12v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h3Z" />
      <path d="M3 12v7a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2H3Z" />
    </>,
    props,
  );
}

export function HeartIcon(props: IconProps) {
  return base(
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
    props,
  );
}

export function FacebookIcon(props: IconProps) {
  return base(
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
    props,
  );
}

export function GoogleIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.07 5.07 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.69-2.26 1.1-3.71 1.1-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A10.99 10.99 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.14A6.6 6.6 0 0 1 5.5 12c0-.74.13-1.46.34-2.14V7.02H2.18A10.99 10.99 0 0 0 1 12c0 1.77.42 3.45 1.18 4.98l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a10.99 10.99 0 0 0-9.82 6.02l3.66 2.84c.87-2.6 3.3-4.48 6.16-4.48z"
      />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return base(
    <>
      <rect width="20" height="20" x="2" y="2" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </>,
    props,
  );
}

export function TiktokIcon(props: IconProps) {
  return base(
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />,
    props,
  );
}

export function LayoutDashboardIcon(props: IconProps) {
  return base(
    <>
      <rect width="7" height="9" x="3" y="3" rx="1" />
      <rect width="7" height="5" x="14" y="3" rx="1" />
      <rect width="7" height="9" x="14" y="12" rx="1" />
      <rect width="7" height="5" x="3" y="16" rx="1" />
    </>,
    props,
  );
}

export function StoreIcon(props: IconProps) {
  return base(
    <>
      <path d="M2 7l1.5-4h17L22 7" />
      <path d="M2 7h20v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z" />
      <path d="M9 12a2 2 0 1 1-4 0" />
      <path d="M19 12a2 2 0 1 1-4 0" />
      <path d="M13 12a2 2 0 1 1-4 0" />
    </>,
    props,
  );
}

export function TicketIcon(props: IconProps) {
  return base(
    <>
      <path d="M2 9a3 3 0 1 0 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
      <path d="M9 5v14" strokeDasharray="2 2" />
    </>,
    props,
  );
}

export function DollarSignIcon(props: IconProps) {
  return base(
    <>
      <path d="M12 2v20" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </>,
    props,
  );
}

export function TrendingUpIcon(props: IconProps) {
  return base(
    <>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </>,
    props,
  );
}

export function SearchIcon(props: IconProps) {
  return base(
    <>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </>,
    props,
  );
}

export function LogOutIcon(props: IconProps) {
  return base(
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <path d="M21 12H9" />
    </>,
    props,
  );
}

export function SettingsIcon(props: IconProps) {
  return base(
    <>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </>,
    props,
  );
}

export function PencilIcon(props: IconProps) {
  return base(
    <>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </>,
    props,
  );
}

export function PlusIcon(props: IconProps) {
  return base(
    <>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </>,
    props,
  );
}

export function CameraIcon(props: IconProps) {
  return base(
    <>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>,
    props,
  );
}

export function UploadIcon(props: IconProps) {
  return base(
    <>
      <path d="M12 3v12" />
      <path d="m7 8 5-5 5 5" />
      <path d="M5 21h14" />
    </>,
    props,
  );
}

export function PackageBoxIcon(props: IconProps) {
  return base(
    <>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="M3.3 7 12 12l8.7-5" />
      <path d="M12 22V12" />
    </>,
    props,
  );
}

export function FileTextIcon(props: IconProps) {
  return base(
    <>
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2Z" />
      <path d="M14 2v6h6" />
      <path d="M10 13h4" />
      <path d="M10 17h4" />
    </>,
    props,
  );
}

export function SlidersIcon(props: IconProps) {
  return base(
    <>
      <line x1="4" x2="4" y1="21" y2="14" />
      <line x1="4" x2="4" y1="10" y2="3" />
      <line x1="12" x2="12" y1="21" y2="12" />
      <line x1="12" x2="12" y1="8" y2="3" />
      <line x1="20" x2="20" y1="21" y2="16" />
      <line x1="20" x2="20" y1="12" y2="3" />
      <line x1="2" x2="6" y1="14" y2="14" />
      <line x1="10" x2="14" y1="8" y2="8" />
      <line x1="18" x2="22" y1="16" y2="16" />
    </>,
    props,
  );
}

export function SpaIcon(props: IconProps) {
  return base(
    <>
      <path d="M12 2c2 2.5 3 5 3 7.5A3 3 0 0 1 9 9.5C9 7 10 4.5 12 2Z" />
      <path d="M5 13c2.5-1 5-1 7 0s4.5 1 7 0" />
      <path d="M4 18c2.5 1.5 5.5 2 8 2s5.5-.5 8-2" />
    </>,
    props,
  );
}

export function BikeIcon(props: IconProps) {
  return base(
    <>
      <circle cx="5.5" cy="17.5" r="3.5" />
      <circle cx="18.5" cy="17.5" r="3.5" />
      <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" fill="currentColor" stroke="none" />
      <path d="M12 17.5V14l-3-3 4-3 2 3h3" />
      <path d="M9 11 5.5 17.5" />
    </>,
    props,
  );
}

export function GridIcon(props: IconProps) {
  return base(
    <>
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </>,
    props,
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return base(<path d="m15 18-6-6 6-6" />, props);
}

export function ChevronRightIcon(props: IconProps) {
  return base(<path d="m9 18 6-6-6-6" />, props);
}

export function PlaneIcon(props: IconProps) {
  return base(
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-1 0-1.3.4l-.7.7a1 1 0 0 0 .3 1.6l5.9 2.5-2 2.9H3.5a1 1 0 0 0-.7.3l-.5.5a1 1 0 0 0 .2 1.6l3.4 1.6 1.6 3.4a1 1 0 0 0 1.6.2l.5-.5a1 1 0 0 0 .3-.7v-3.5l2.9-2 2.5 5.9a1 1 0 0 0 1.6.3l.7-.7c.4-.3.5-.8.4-1.3Z" />,
    props,
  );
}

export function MessageSquareIcon(props: IconProps) {
  return base(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />, props);
}

export function PhoneIcon(props: IconProps) {
  return base(
    <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />,
    props,
  );
}

export function MailIcon(props: IconProps) {
  return base(
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>,
    props,
  );
}

export function AppleIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

export function GooglePlayIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z" />
    </svg>
  );
}

// ---- Activity icons (one per Activities subcategory) ----

export function ParaglidingIcon(props: IconProps) {
  return base(
    <>
      <path d="M2 9c2.5-4 6-6 10-6s7.5 2 10 6" />
      <path d="M2 9h20" />
      <path d="M2 9l10 8 10-8" />
      <path d="M12 9v8" />
      <circle cx="12" cy="19.5" r="1.5" />
    </>,
    props,
  );
}

export function RaftingIcon(props: IconProps) {
  return base(
    <>
      <path d="M3 13h18l-2 4H5z" />
      <path d="M16 3l-5 10" />
      <path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2c1.3 0 1.9.5 2.5 1" />
    </>,
    props,
  );
}

export function BungeeIcon(props: IconProps) {
  return base(
    <>
      <path d="M3 3h18" />
      <path d="M12 3v3l-3 2 6 2-3 2v2" />
      <path d="M12 14v4" />
      <path d="M9 15l3 2 3-2" />
      <circle cx="12" cy="20.5" r="1.5" />
    </>,
    props,
  );
}

export function BinocularsIcon(props: IconProps) {
  return base(
    <>
      <path d="M10 10h4" />
      <path d="M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3" />
      <path d="M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2z" />
      <path d="M22 16H2" />
      <path d="M4 21a2 2 0 0 1-2-2v-3.851c0-1.39 2-2.962 2-4.829V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2z" />
      <path d="M9 7V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3" />
    </>,
    props,
  );
}

export function KayakIcon(props: IconProps) {
  return base(
    <>
      <path d="M2 15c3-2 17-2 20 0-3 2-17 2-20 0z" />
      <path d="M6 21L18 5" />
      <path d="M16.5 3.5l3 2.5" />
      <path d="M4.5 19.5l3 2.5" />
    </>,
    props,
  );
}

export function ChefHatIcon(props: IconProps) {
  return base(
    <>
      <path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z" />
      <path d="M6 17h12" />
    </>,
    props,
  );
}

export function HorseshoeIcon(props: IconProps) {
  return base(
    <>
      <path d="M6 21 4.5 12a7.5 7.5 0 0 1 15 0L18 21h-3l1-8.5a4 4 0 0 0-8 0L9 21z" />
    </>,
    props,
  );
}

export function CableCarIcon(props: IconProps) {
  return base(
    <>
      <path d="m2 9 20-5" />
      <path d="M12 12V6.5" />
      <rect x="4" y="12" width="16" height="10" rx="3" />
      <path d="M9 12v5" />
      <path d="M15 12v5" />
      <path d="M4 17h16" />
    </>,
    props,
  );
}

export function BrickWallIcon(props: IconProps) {
  return base(
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M3 15h18" />
      <path d="M8 3v6" />
      <path d="M16 3v6" />
      <path d="M12 9v6" />
      <path d="M8 15v6" />
      <path d="M16 15v6" />
    </>,
    props,
  );
}

export function ZiplineIcon(props: IconProps) {
  return base(
    <>
      <path d="M2 4l20 8" />
      <path d="M13 8.4V11" />
      <circle cx="13" cy="12.5" r="1.5" />
      <path d="M13 14v4" />
      <path d="M10.5 15.5h5" />
      <path d="M13 18l-2 3" />
      <path d="M13 18l2 3" />
    </>,
    props,
  );
}

export function AtvIcon(props: IconProps) {
  return base(
    <>
      <circle cx="6" cy="17" r="3" />
      <circle cx="18" cy="17" r="3" />
      <path d="M9 17h6" />
      <path d="M3.5 14.5 5 10h10l3.5 4.5" />
      <path d="M14 10l1.5-4H19" />
    </>,
    props,
  );
}

export function DropletsIcon(props: IconProps) {
  return base(
    <>
      <path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z" />
      <path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97" />
    </>,
    props,
  );
}

export function PlaneTakeoffIcon(props: IconProps) {
  return base(
    <>
      <path d="M2 22h20" />
      <path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z" />
    </>,
    props,
  );
}

export function TargetIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </>,
    props,
  );
}

export function TentIcon(props: IconProps) {
  return base(
    <>
      <path d="M3.5 21 14 3" />
      <path d="M20.5 21 10 3" />
      <path d="M15.5 21 12 15l-3.5 6" />
      <path d="M2 21h20" />
    </>,
    props,
  );
}

export function WavesIcon(props: IconProps) {
  return base(
    <>
      <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
      <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
      <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
    </>,
    props,
  );
}

export function SkateIcon(props: IconProps) {
  return base(
    <>
      <path d="M6 3h6v7h4a4 4 0 0 1 4 4v2H6z" />
      <path d="M3 20h18" />
      <path d="M9 16v4" />
      <path d="M17 16v4" />
    </>,
    props,
  );
}
