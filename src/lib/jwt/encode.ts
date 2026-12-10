/**
 * JWT encoding / signing with `jose` (Web Crypto). Runs entirely in the browser.
 * Keys are used for the single signing operation and are never stored.
 */
import { CompactSign } from "jose";
import type { JsonObject, SecretEncoding } from "@/types/jwt";
import { isHmacAlgorithm, isNoneAlgorithm, type SupportedAlgorithm } from "./algorithms";
import { JwtStudioError } from "./errors";
import { hmacSecretWarning, importSigningKey } from "./keys";
import { formatZodIssues, registeredClaimsSchema, signingHeaderSchema } from "./schemas";

export interface SignJwtInput {
  alg: SupportedAlgorithm;
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  /** HMAC secret, or a private key (PKCS#8 PEM / private JWK). */
  key: string;
  secretEncoding?: SecretEncoding;
}

export interface SignJwtResult {
  token: string;
  header: JsonObject;
  payload: JsonObject;
  warnings: string[];
}

/** Validate a header/payload pair before signing. Throws `JwtStudioError`. */
export function validateForSigning(
  alg: SupportedAlgorithm,
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
): { header: JsonObject; payload: JsonObject } {
  if (isNoneAlgorithm(header.alg) || isNoneAlgorithm(alg)) {
    throw new JwtStudioError(
      "ALG_NONE",
      "alg 'none' is not allowed. JWT Studio only creates signed tokens.",
    );
  }
  const finalHeader = { ...header, alg } as Record<string, unknown>;
  if (header.alg !== undefined && header.alg !== alg) {
    throw new JwtStudioError(
      "ALG_MISMATCH",
      `The header 'alg' (${String(header.alg).slice(0, 16)}) does not match the selected algorithm ${alg}.`,
    );
  }
  const headerResult = signingHeaderSchema.safeParse(finalHeader);
  if (!headerResult.success) {
    throw new JwtStudioError(
      "INVALID_HEADER",
      formatZodIssues(headerResult.error, "Header ").join(" "),
    );
  }
  const payloadResult = registeredClaimsSchema.safeParse(payload);
  if (!payloadResult.success) {
    throw new JwtStudioError(
      "INVALID_CLAIM",
      formatZodIssues(payloadResult.error, "Claim ").join(" "),
    );
  }
  // Round-trip through JSON so only JSON-safe values are signed.
  return {
    header: JSON.parse(JSON.stringify(finalHeader)) as JsonObject,
    payload: JSON.parse(JSON.stringify(payload)) as JsonObject,
  };
}

/** Create a signed compact JWT. */
export async function signJwt(input: SignJwtInput): Promise<SignJwtResult> {
  const { header, payload } = validateForSigning(input.alg, input.header, input.payload);
  const warnings: string[] = [];

  const key = await importSigningKey(input.alg, input.key, input.secretEncoding);
  if (isHmacAlgorithm(input.alg) && key instanceof Uint8Array) {
    const warning = hmacSecretWarning(input.alg, key);
    if (warning) warnings.push(warning);
  }
  if (payload.exp === undefined) {
    warnings.push("No 'exp' claim: this token never expires.");
  }

  try {
    const token = await new CompactSign(new TextEncoder().encode(JSON.stringify(payload)))
      // validated above; jose re-checks alg against the key
      .setProtectedHeader(header as Parameters<CompactSign["setProtectedHeader"]>[0])
      .sign(key);
    return { token, header, payload, warnings };
  } catch {
    throw new JwtStudioError(
      "SIGNING_FAILED",
      `Signing with ${input.alg} failed. Check that the key matches the algorithm and that this browser supports ${input.alg}.`,
    );
  }
}

/** Build a payload from common claim fields. Empty fields are omitted. */
export interface ClaimFields {
  iss?: string;
  sub?: string;
  /** Comma-separated audiences. */
  aud?: string;
  jti?: string;
  /** Lifetime in seconds from `now` (exp). */
  expiresInSec?: number | null;
  /** Delay in seconds from `now` (nbf). */
  notBeforeInSec?: number | null;
  includeIat?: boolean;
}

export function buildClaims(fields: ClaimFields, nowMs: number): JsonObject {
  const now = Math.floor(nowMs / 1000);
  const claims: JsonObject = {};
  if (fields.iss?.trim()) claims.iss = fields.iss.trim();
  if (fields.sub?.trim()) claims.sub = fields.sub.trim();
  const audiences = (fields.aud ?? "")
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);
  if (audiences.length === 1) claims.aud = audiences[0] as string;
  else if (audiences.length > 1) claims.aud = audiences;
  if (fields.includeIat) claims.iat = now;
  if (typeof fields.notBeforeInSec === "number")
    claims.nbf = now + Math.floor(fields.notBeforeInSec);
  if (typeof fields.expiresInSec === "number") claims.exp = now + Math.floor(fields.expiresInSec);
  if (fields.jti?.trim()) claims.jti = fields.jti.trim();
  return claims;
}

/**
 * Parse a custom-claim value typed by a user: valid JSON (numbers, booleans,
 * arrays, objects, quoted strings) is used as-is, anything else becomes a string.
 */
export function parseClaimValue(raw: string): JsonObject[string] {
  const trimmed = raw.trim();
  if (trimmed === "") return "";
  try {
    return JSON.parse(trimmed) as JsonObject[string];
  } catch {
    return raw;
  }
}
