import { CalendarDays, CircleUser, Flame, MessageCircle, Orbit } from "lucide-react";

/** The five sections, shared by the header and the phone's tab bar. */
export const sections = [
  { href: "/", key: "panchanga", match: /^\/($|patro|day|converter)/, icon: CalendarDays },
  { href: "/kundali", key: "jyotish", match: /^\/kundali/, icon: Orbit },
  { href: "/festivals", key: "religious", match: /^\/festivals/, icon: Flame },
  { href: "/connect", key: "communication", match: /^\/connect/, icon: MessageCircle },
  { href: "/account", key: "account", match: /^\/(account|official)/, icon: CircleUser },
] as const;
