import { ArrowLeftRight, CalendarDays, Orbit, Sparkles, Stamp } from "lucide-react";

/** The sections, shared by the header and the phone's tab bar. `official` is for administrators. */
export const sections = [
  { href: "/", key: "calendar", match: /^\/($|patro|day)/, icon: CalendarDays },
  { href: "/festivals", key: "festivals", match: /^\/festivals/, icon: Sparkles },
  { href: "/kundali", key: "kundali", match: /^\/kundali/, icon: Orbit },
  { href: "/converter", key: "converter", match: /^\/converter/, icon: ArrowLeftRight },
  { href: "/official", key: "official", match: /^\/official/, icon: Stamp },
] as const;
