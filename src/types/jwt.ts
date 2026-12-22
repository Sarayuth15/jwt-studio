/** Shared type definitions for JWT Studio. */
import type { MessageId } from "@/lib/i18n/km";
import type { Message } from "@/lib/i18n/message";

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

/** A successfully decoded (NOT verified) compact JWS. */
export interface DecodedJwt {
  /** Normalised token (trimmed, `Bearer ` prefix removed). */
  raw: string;
  header: JsonObject;
  payload: JsonObject;
  /** Raw Base64URL segments as they appeared in the token. */
  segments: { header: string; payload: string; signature: string };
  /** Pretty-printed JSON for display. */
  headerJson: string;
  payloadJson: string;
  /** Length of the decoded signature in bytes (0 for unsecured tokens). */
  signatureBytes: number;
  /** Non-fatal notes produced while decoding (e.g. a stripped `Bearer ` prefix). */
  warnings: Message[];
}

export type ParseErrorCode =
  | "EMPTY"
  | "TOO_LARGE"
  | "CONTAINS_WHITESPACE"
  | "JWE_NOT_SUPPORTED"
  | "WRONG_SEGMENT_COUNT"
  | "EMPTY_SEGMENT"
  | "INVALID_BASE64URL"
  | "INVALID_UTF8"
  | "INVALID_JSON"
  | "NOT_A_JSON_OBJECT";

export type JwtSection = "header" | "payload" | "signature";

export type ParseResult =
  | { ok: true; token: DecodedJwt }
  | { ok: false; error: { code: ParseErrorCode; message: Message; section?: JwtSection } };

export type CheckStatus = "pass" | "warn" | "fail" | "info";

export interface StructureCheck {
  id: string;
  label: Message;
  status: CheckStatus;
  detail: Message;
}

export type ClaimStatus = "valid" | "invalid" | "missing" | "not-checked" | "warning";

export interface ClaimResult {
  claim: RegisteredClaim;
  label: MessageId;
  status: ClaimStatus;
  value: JsonValue | undefined;
  message: Message;
  required: boolean;
}

export type RegisteredClaim = "exp" | "nbf" | "iat" | "iss" | "aud" | "sub" | "jti";

export type TimeWindow = "expired" | "not-yet-valid" | "active" | "no-expiry" | "unknown";

export interface ClaimsReport {
  ok: boolean;
  results: ClaimResult[];
  timeWindow: TimeWindow;
  /** Seconds until `exp` (negative once expired). Undefined if `exp` is absent/invalid. */
  secondsUntilExpiry?: number;
  /** Seconds until `nbf` (positive while not yet valid). */
  secondsUntilNotBefore?: number;
  counts: Record<ClaimStatus, number>;
}

export type SecretEncoding = "utf8" | "base64" | "base64url" | "hex";

export type KeyMode = "secret" | "public";

export type DiffStatus = "added" | "removed" | "changed" | "unchanged";

export interface DiffEntry {
  key: string;
  status: DiffStatus;
  a?: JsonValue;
  b?: JsonValue;
}
