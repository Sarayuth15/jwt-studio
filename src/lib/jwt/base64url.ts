/**
 * Base64URL helpers (RFC 4648 §5) that work identically in the browser and Node.
 * They throw `Base64UrlError` on malformed input instead of silently
 * producing garbage, which is what `atob` alone would do for some inputs.
 */

import { msg, type Message } from "@/lib/i18n/message";
import { formatMessage } from "@/lib/i18n/translate";

export class Base64UrlError extends Error {
  constructor(
    public readonly code: "INVALID_BASE64URL" | "INVALID_UTF8",
    public readonly detail: Message,
  ) {
    super(formatMessage("en", detail));
    this.name = "Base64UrlError";
  }
}

const BASE64URL_RE = /^[A-Za-z0-9_-]*$/;

/** True if `value` only contains the Base64URL alphabet and has a possible length. */
export function isBase64Url(value: string): boolean {
  return BASE64URL_RE.test(value) && value.length % 4 !== 1;
}

/** Decode a Base64URL string (without padding) into bytes. */
export function base64UrlToBytes(value: string): Uint8Array {
  if (value.includes("=")) {
    throw new Base64UrlError(
      "INVALID_BASE64URL",
      msg("Contains '=' padding, which is not allowed in JWT Base64URL segments."),
    );
  }
  if (!BASE64URL_RE.test(value)) {
    throw new Base64UrlError(
      "INVALID_BASE64URL",
      msg("Contains characters outside the Base64URL alphabet (A–Z, a–z, 0–9, '-', '_')."),
    );
  }
  if (value.length % 4 === 1) {
    throw new Base64UrlError("INVALID_BASE64URL", msg("Has an impossible Base64URL length."));
  }
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Base64UrlError("INVALID_BASE64URL", msg("Is not valid Base64URL."));
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Encode bytes as Base64URL without padding. */
export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Encode a UTF-8 string as Base64URL. */
export function encodeBase64UrlUtf8(text: string): string {
  return bytesToBase64Url(new TextEncoder().encode(text));
}

/** Decode Base64URL into a UTF-8 string, rejecting invalid UTF-8 sequences. */
export function decodeBase64UrlUtf8(value: string): string {
  const bytes = base64UrlToBytes(value);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Base64UrlError("INVALID_UTF8", msg("Does not decode to valid UTF-8 text."));
  }
}
