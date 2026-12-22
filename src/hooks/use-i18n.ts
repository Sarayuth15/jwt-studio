"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_EVENT,
  LOCALE_KEY,
  resolveLocale,
  type Locale,
} from "@/lib/i18n/locale";
import type { MessageId } from "@/lib/i18n/km";
import { msg, type Message } from "@/lib/i18n/message";
import {
  formatLocalTime,
  formatMessage,
  formatRelative,
  localizeDuration,
  lookup,
} from "@/lib/i18n/translate";

/** Used when localStorage is unavailable, so switching still works for the tab. */
let sessionLocale: Locale | null = null;

export function readLocale(): Locale {
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(LOCALE_KEY);
  } catch {
    saved = sessionLocale;
  }
  return resolveLocale(saved, navigator.language);
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === LOCALE_KEY) listener();
  };
  window.addEventListener(LOCALE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(LOCALE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function setLocale(locale: Locale) {
  sessionLocale = locale;
  try {
    window.localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* storage blocked: keep the choice in memory only */
  }
  window.dispatchEvent(new Event(LOCALE_EVENT));
}

/** Prerendered HTML is always English; the saved language applies on hydration. */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, readLocale, () => DEFAULT_LOCALE);
}

export function useI18n() {
  const locale = useLocale();
  return useMemo(
    () => ({
      locale,
      /** Translate a source string known at compile time. */
      t: (id: MessageId, params?: Message["params"]) => formatMessage(locale, msg(id, params)),
      /** Translate a message produced by a service in `src/lib`. */
      tm: (message: Message) => formatMessage(locale, message),
      /** Translate a data value (e.g. a sample title); unknown text is unchanged. */
      tData: (text: string) => lookup(locale, text),
      formatDuration: (seconds: number) => localizeDuration(locale, seconds),
      formatRelative: (target: number, now: number) => formatRelative(target, now, locale),
      formatLocal: (seconds: number) => formatLocalTime(locale, seconds),
    }),
    [locale],
  );
}
