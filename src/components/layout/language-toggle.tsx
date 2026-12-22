"use client";

import { Button } from "@/components/ui/button";
import { setLocale, useI18n } from "@/hooks/use-i18n";
import { LOCALE_NAMES } from "@/lib/i18n/locale";

/** Switches between English and Khmer. Shows the language it switches to. */
export function LanguageToggle() {
  const { locale, t } = useI18n();
  const next = locale === "km" ? "en" : "km";
  const label = t("Switch language to {language}", { language: LOCALE_NAMES[next] });
  return (
    <Button
      variant="ghost"
      size="sm"
      className="px-2"
      onClick={() => setLocale(next)}
      aria-label={label}
      title={label}
      data-testid="language-toggle"
    >
      <span lang={next}>{next === "km" ? LOCALE_NAMES.km : "EN"}</span>
    </Button>
  );
}
