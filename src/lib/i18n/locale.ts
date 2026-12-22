/** Supported UI languages and the (non-sensitive) preference in localStorage. */

export const LOCALES = ["en", "km"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
/** Each language is always shown in its own script. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", km: "ខ្មែរ" };

export const LOCALE_KEY = "jwt-studio:locale:v1";
export const LOCALE_EVENT = "jwt-studio:locale-changed";
/** Set on <html> while a non-default language is waiting for hydration. */
export const LOCALE_PENDING_ATTRIBUTE = "data-locale-pending";

export function isLocale(value: unknown): value is Locale {
  return (LOCALES as readonly unknown[]).includes(value);
}

/** Saved choice first, then the browser's preferred language, then English. */
export function resolveLocale(saved: string | null, browserLanguage: string | undefined): Locale {
  if (isLocale(saved)) return saved;
  return /^km\b/i.test(browserLanguage ?? "") ? "km" : DEFAULT_LOCALE;
}

/**
 * Runs before first paint. Pages are prerendered in English, so for Khmer users
 * the page is kept hidden until hydration has swapped the text. The timeout
 * guarantees the page is shown even if hydration never happens.
 * Mirrors `resolveLocale`; covered by tests/unit/i18n.test.ts.
 */
export const LOCALE_SCRIPT = `(function(){var s=null;try{s=localStorage.getItem("${LOCALE_KEY}")}catch(e){}if(s!=="en"&&s!=="km")s=/^km\\b/i.test(navigator.language||"")?"km":"en";if(s==="km"){var d=document.documentElement;d.lang="km";d.setAttribute("${LOCALE_PENDING_ATTRIBUTE}","");setTimeout(function(){d.removeAttribute("${LOCALE_PENDING_ATTRIBUTE}")},3000)}})()`;
