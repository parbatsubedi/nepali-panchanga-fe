"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const themes = ["system", "light", "dark"] as const;
type Theme = (typeof themes)[number];
const icons = { system: Monitor, light: Sun, dark: Moon };
const labels = { system: "themeSystem", light: "themeLight", dark: "themeDark" } as const;
const changed = "themechange";

/** Runs before the first paint, so that a saved theme does not flash. */
export const themeScript =
  '(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()';

const read = () => (document.documentElement.dataset.theme ?? "system") as Theme;

function subscribe(notify: () => void) {
  addEventListener(changed, notify);
  return () => removeEventListener(changed, notify);
}

function save(theme: Theme) {
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  try {
    if (theme === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", theme);
  } catch {
    // Storage may be blocked; the choice then lasts until the page is left.
  }
  dispatchEvent(new Event(changed));
}

/** Goes round system, light and dark. */
export function ThemeSwitch() {
  const t = useTranslations("app");
  const theme = useSyncExternalStore(subscribe, read, () => "system" as const);
  const Icon = icons[theme];
  const label = t("theme", { mode: t(labels[theme]) });
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-11"
      aria-label={label}
      title={label}
      onClick={() => save(themes[(themes.indexOf(theme) + 1) % themes.length])}
    >
      <Icon />
    </Button>
  );
}
