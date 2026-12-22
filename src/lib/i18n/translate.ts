import { formatDuration, formatLocal, toDate, type DurationUnits } from "@/lib/jwt/time";
import { km, type MessageId } from "./km";
import type { Locale } from "./locale";
import { duration, msg, type Message, type MessageParam } from "./message";

const KHMER_UNITS: DurationUnits = {
  y: " ឆ្នាំ",
  d: " ថ្ងៃ",
  h: " ម៉ោង",
  m: " នាទី",
  s: " វិនាទី",
};

/** Look up a source string. Unknown ids fall back to the English source text. */
export function lookup(locale: Locale, id: string): string {
  if (locale === "km" && Object.hasOwn(km, id)) return km[id as MessageId];
  return id;
}

export function localizeDuration(locale: Locale, seconds: number): string {
  return formatDuration(seconds, locale === "km" ? KHMER_UNITS : undefined);
}

function formatParam(locale: Locale, param: MessageParam): string {
  if (typeof param !== "object") return String(param);
  if ("durationSec" in param) return localizeDuration(locale, param.durationSec);
  return formatMessage(locale, param);
}

/**
 * Translate a message and fill in its `{placeholders}`. Values are inserted in
 * one pass, so user-controlled values containing braces are never re-expanded.
 */
export function formatMessage(locale: Locale, message: Message): string {
  const { params } = message;
  const template = lookup(locale, message.id);
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(params, name) ? formatParam(locale, params[name]!) : placeholder,
  );
}

/** `in 5m 3s` or `2h 1m ago`. */
export function formatRelative(
  targetSeconds: number,
  nowSeconds: number,
  locale: Locale = "en",
): string {
  const delta = targetSeconds - nowSeconds;
  if (delta === 0) return formatMessage(locale, msg("now"));
  const params = { duration: duration(delta) };
  return formatMessage(
    locale,
    delta > 0 ? msg("in {duration}", params) : msg("{duration} ago", params),
  );
}

const KHMER_MONTHS = "មករា កុម្ភៈ មីនា មេសា ឧសភា មិថុនា កក្កដា សីហា កញ្ញា តុលា វិច្ឆិកា ធ្នូ".split(" ");

/**
 * Local date and time. Chrome ships no Khmer date data (it prints "2025 M01 1"),
 * so the Khmer form is assembled here.
 */
export function formatLocalTime(locale: Locale, seconds: number, timeZone?: string): string {
  const date = toDate(seconds);
  if (locale === "en" || !date) return formatLocal(seconds, undefined, timeZone);
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
    timeZone,
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const day = `${Number(get("day"))} ${KHMER_MONTHS[Number(get("month")) - 1]} ${get("year")}`;
  return `${day} ${get("hour")}:${get("minute")}:${get("second")} ${get("timeZoneName")}`;
}
