"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

/** Cycles light → dark → system. */
export function ThemeToggle() {
  const { t, tData } = useI18n();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const current = mounted ? (theme ?? "system") : "system";
  const next = current === "light" ? "dark" : current === "dark" ? "system" : "light";
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => setTheme(next)}
      aria-label={t("Theme: {current}. Switch to {next}.", {
        current: tData(current),
        next: tData(next),
      })}
      title={t("Theme: {current}", { current: tData(current) })}
    >
      <Icon />
    </Button>
  );
}
