import type { ReactNode } from "react";

const paths = {
  journey: (
    <>
      <path d="M5 19v-8a2 2 0 0 1 2-2h3" />
      <path d="M10 13h4a2 2 0 0 0 2-2V5" />
      <path d="m12 8 4-4 4 4" />
      <path d="M5 19h5" />
    </>
  ),
  jobs: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12h18m-11 0v2h4v-2" />
    </>
  ),
  tracker: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M8 4v16m4-11h5m-5 5h5" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5m0-8h.01" />
    </>
  ),
  documents: (
    <>
      <rect x="8" y="4" width="12" height="16" rx="2" />
      <path d="M4 8v10a2 2 0 0 0 2 2m6-11h4m-4 4h4" />
    </>
  ),
  activity: <path d="M3 12h4l3-6 4 12 3-6h4" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="5.5" />
      <path d="m15 15 4 4" />
    </>
  ),
  filter: <path d="M4 7h16M7 12h10m-7 5h4" />,
  chevron: <path d="m7 10 5 5 5-5" />,
  arrowRight: <path d="M4 12h15m-6-6 6 6-6 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12 4 4L19 6" />,
  pin: (
    <>
      <path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2" />
    </>
  ),
  bookmark: <path d="M6 4h12v16l-6-4-6 4z" />,
  interview: (
    <>
      <path d="M20 11a7 7 0 0 1-7 7H8l-4 3V8a4 4 0 0 1 4-4h5a7 7 0 0 1 7 7Z" />
      <path d="M8 10h8m-8 4h5" />
    </>
  ),
  edit: (
    <>
      <path d="m14 5 5 5M4 20l5-1L20 8a2 2 0 0 0-4-4L5 15l-1 5Z" />
    </>
  ),
  offer: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M4 8l8 5 8-5" />
    </>
  ),
  sort: <path d="M8 5v14m-4-4 4 4 4-4m4-10h4m-4 4h3m-3 4h2" />,
} satisfies Record<string, ReactNode>;

export function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof paths;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
