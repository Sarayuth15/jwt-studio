"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { readLocale, useI18n } from "@/hooks/use-i18n";
import { LOCALE_PENDING_ATTRIBUTE } from "@/lib/i18n/locale";
import { PAGE_TITLES } from "@/lib/navigation";

/** Keeps <html lang> and the tab title in step with the selected language. */
export function LocaleSync() {
  const { locale, t } = useI18n();
  const pathname = usePathname();

  useEffect(() => {
    // The hydration pass always renders English; wait for the saved language.
    if (locale !== readLocale()) return;
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (locale !== readLocale()) return;
    const id = PAGE_TITLES[pathname];
    if (!id) return;
    const title = pathname === "/" ? t(id) : `${t(id)} · JWT Studio`;
    const apply = () => {
      if (document.title !== title) document.title = title;
    };
    apply();
    if (locale === "en") return;
    // Next.js writes the prerendered English title after client navigations.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [locale, pathname, t]);

  return null;
}

/**
 * Reveals a page hidden by LOCALE_SCRIPT. Next.js hydrates the page segment after
 * the root layout, so this must be rendered by the page, not by the providers.
 */
export function LocaleReady() {
  const { locale } = useI18n();
  useEffect(() => {
    if (locale === readLocale()) {
      document.documentElement.removeAttribute(LOCALE_PENDING_ATTRIBUTE);
    }
  }, [locale]);
  return null;
}
