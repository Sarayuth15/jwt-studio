/**
 * Token parsing / decoding.
 *
 * IMPORTANT: decoding only reads the Base64URL-encoded JSON. It does NOT verify
 * the signature and therefore proves nothing about who created the token.
 */
import { msg, type Message } from "@/lib/i18n/message";
import type {
  DecodedJwt,
  JsonObject,
  JwtSection,
  ParseErrorCode,
  ParseResult,
  StructureCheck,
} from "@/types/jwt";
import { ALGORITHM_INFO, isNoneAlgorithm, isSupportedAlgorithm } from "./algorithms";
import { Base64UrlError, base64UrlToBytes, decodeBase64UrlUtf8 } from "./base64url";

/** Hard upper bound to keep the UI responsive on pathological input. */
export const MAX_TOKEN_LENGTH = 100_000;

const SECTION_LABEL = {
  header: "Header",
  payload: "Payload",
  signature: "Signature",
} as const satisfies Record<JwtSection, string>;

const NOT_BASE64URL = msg("Is not valid Base64URL.");

function fail(code: ParseErrorCode, message: Message, section?: JwtSection): ParseResult {
  return { ok: false, error: { code, message, section } };
}

/** Trim whitespace and strip an optional `Bearer ` prefix copied from an HTTP header. */
export function normalizeTokenInput(input: string): { token: string; strippedBearer: boolean } {
  let token = input.trim();
  let strippedBearer = false;
  const match = /^bearer\s+/i.exec(token);
  if (match) {
    token = token.slice(match[0].length).trim();
    strippedBearer = true;
  }
  return { token, strippedBearer };
}

function decodeJsonSection(segment: string, section: "header" | "payload"): JsonObject {
  const label = msg(SECTION_LABEL[section]);
  let text: string;
  try {
    text = decodeBase64UrlUtf8(segment);
  } catch (error) {
    const code = error instanceof Base64UrlError ? error.code : "INVALID_BASE64URL";
    const reason = error instanceof Base64UrlError ? error.detail : NOT_BASE64URL;
    throw new SectionError(
      code,
      msg("{section} segment: {reason}", { section: label, reason }),
      section,
    );
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new SectionError(
      "INVALID_JSON",
      msg("{section} segment does not contain valid JSON.", { section: label }),
      section,
    );
  }
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new SectionError(
      "NOT_A_JSON_OBJECT",
      msg("{section} must be a JSON object, not {type}.", {
        section: label,
        type: {
          id: Array.isArray(value) ? "an array" : value === null ? "null" : `a ${typeof value}`,
        },
      }),
      section,
    );
  }
  return value as JsonObject;
}

class SectionError extends Error {
  constructor(
    public readonly code: ParseErrorCode,
    public readonly detail: Message,
    public readonly section: JwtSection,
  ) {
    super(detail.id);
  }
}

/**
 * Decode a compact JWT (JWS) WITHOUT verifying it.
 * Never throws: malformed input yields `{ ok: false, error }` with a safe message
 * that never echoes the token contents.
 */
export function decodeJwt(input: string): ParseResult {
  if (typeof input !== "string") return fail("EMPTY", msg("Enter a JWT to decode."));
  if (input.length > MAX_TOKEN_LENGTH) {
    return fail(
      "TOO_LARGE",
      msg("Input is larger than {max} characters.", {
        max: MAX_TOKEN_LENGTH.toLocaleString("en-US"),
      }),
    );
  }

  const { token, strippedBearer } = normalizeTokenInput(input);
  if (!token) return fail("EMPTY", msg("Enter a JWT to decode."));
  if (/\s/.test(token)) {
    return fail(
      "CONTAINS_WHITESPACE",
      msg("The token contains spaces or line breaks. A compact JWT is a single line."),
    );
  }

  const parts = token.split(".");
  if (parts.length === 5) {
    return fail(
      "JWE_NOT_SUPPORTED",
      msg(
        "This looks like an encrypted JWT (JWE, 5 segments). JWT Studio decodes signed JWTs (JWS) only; a JWE payload cannot be read without the decryption key.",
      ),
    );
  }
  if (parts.length !== 3) {
    return fail(
      "WRONG_SEGMENT_COUNT",
      msg(
        "A JWT must have 3 segments separated by dots (header.payload.signature); found {count}.",
        { count: parts.length },
      ),
    );
  }

  const [headerSegment, payloadSegment, signatureSegment] = parts as [string, string, string];
  if (!headerSegment) return fail("EMPTY_SEGMENT", msg("The header segment is empty."), "header");
  if (!payloadSegment)
    return fail("EMPTY_SEGMENT", msg("The payload segment is empty."), "payload");

  let header: JsonObject;
  let payload: JsonObject;
  try {
    header = decodeJsonSection(headerSegment, "header");
    payload = decodeJsonSection(payloadSegment, "payload");
  } catch (error) {
    if (error instanceof SectionError) return fail(error.code, error.detail, error.section);
    return fail("INVALID_JSON", msg("The token could not be decoded."));
  }

  let signatureBytes = 0;
  if (signatureSegment) {
    try {
      signatureBytes = base64UrlToBytes(signatureSegment).length;
    } catch (error) {
      const reason = error instanceof Base64UrlError ? error.detail : NOT_BASE64URL;
      return fail(
        "INVALID_BASE64URL",
        msg("{section} segment: {reason}", { section: msg(SECTION_LABEL.signature), reason }),
        "signature",
      );
    }
  }

  const warnings: Message[] = [];
  if (strippedBearer) warnings.push(msg("Removed the 'Bearer ' prefix before decoding."));

  return {
    ok: true,
    token: {
      raw: token,
      header,
      payload,
      segments: { header: headerSegment, payload: payloadSegment, signature: signatureSegment },
      headerJson: JSON.stringify(header, null, 2),
      payloadJson: JSON.stringify(payload, null, 2),
      signatureBytes,
      warnings,
    },
  };
}

/** Structural checks shown in the Decoder/Validator. These are NOT signature checks. */
export function getStructureChecks(token: DecodedJwt): StructureCheck[] {
  const checks: StructureCheck[] = [
    {
      id: "segments",
      label: msg("Three Base64URL segments"),
      status: "pass",
      detail: msg("header.payload.signature decoded successfully."),
    },
    {
      id: "json",
      label: msg("Header and payload are JSON objects"),
      status: "pass",
      detail: msg("Both sections parsed as JSON objects."),
    },
  ];

  const alg = token.header.alg;
  if (typeof alg !== "string" || alg.length === 0) {
    checks.push({
      id: "alg",
      label: msg("Algorithm (alg) header"),
      status: "fail",
      detail: msg("The required 'alg' header parameter is missing or not a string."),
    });
  } else if (isNoneAlgorithm(alg)) {
    checks.push({
      id: "alg",
      label: msg("Algorithm (alg) header"),
      status: "fail",
      detail: msg("alg is 'none' (unsecured JWT). Such tokens must never be accepted."),
    });
  } else if (!isSupportedAlgorithm(alg)) {
    checks.push({
      id: "alg",
      label: msg("Algorithm (alg) header"),
      status: "warn",
      detail: msg("alg '{alg}' is not supported by JWT Studio for signing or verification.", {
        alg: truncate(alg, 24),
      }),
    });
  } else {
    checks.push({
      id: "alg",
      label: msg("Algorithm (alg) header"),
      status: "pass",
      detail: msg("{alg} – {description}.", {
        alg,
        description: msg(ALGORITHM_INFO[alg].description),
      }),
    });
  }

  const typ = token.header.typ;
  checks.push(
    typ === undefined
      ? {
          id: "typ",
          label: msg("Type (typ) header"),
          status: "info",
          detail: msg("No 'typ' header. It is optional, but 'JWT' is commonly used."),
        }
      : typeof typ === "string"
        ? {
            id: "typ",
            label: msg("Type (typ) header"),
            status: "pass",
            detail: msg("typ is '{typ}'.", { typ: truncate(typ, 32) }),
          }
        : {
            id: "typ",
            label: msg("Type (typ) header"),
            status: "warn",
            detail: msg("'typ' should be a string."),
          },
  );

  if (!token.segments.signature) {
    checks.push({
      id: "signature",
      label: msg("Signature present"),
      status: "fail",
      detail: msg("The signature segment is empty, so the token is unsigned."),
    });
  } else if (isSupportedAlgorithm(alg) && ALGORITHM_INFO[alg].signatureBytes !== null) {
    const expected = ALGORITHM_INFO[alg].signatureBytes;
    checks.push({
      id: "signature",
      label: msg("Signature length"),
      status: expected === token.signatureBytes ? "pass" : "warn",
      detail:
        expected === token.signatureBytes
          ? msg("{bytes} bytes, as expected for {alg}.", { bytes: token.signatureBytes, alg })
          : msg("{bytes} bytes, but {alg} signatures are {expected} bytes.", {
              bytes: token.signatureBytes,
              alg,
              expected,
            }),
    });
  } else {
    checks.push({
      id: "signature",
      label: msg("Signature present"),
      status: "pass",
      detail: msg("{bytes} bytes (not verified).", { bytes: token.signatureBytes }),
    });
  }

  if (token.header.crit !== undefined) {
    checks.push({
      id: "crit",
      label: msg("Critical (crit) header"),
      status: "warn",
      detail: msg("The token declares critical header extensions that verifiers must understand."),
    });
  }

  for (const param of ["jku", "x5u"] as const) {
    if (token.header[param] !== undefined) {
      checks.push({
        id: param,
        label: msg("Remote key URL ({param})", { param }),
        status: "warn",
        detail: msg(
          "The header points to a remote key URL. JWT Studio never fetches it; verifiers must not trust key URLs taken from the token itself.",
        ),
      });
    }
  }
  if (token.header.jwk !== undefined) {
    checks.push({
      id: "jwk",
      label: msg("Embedded key (jwk)"),
      status: "warn",
      detail: msg(
        "The header embeds its own key. Never verify a token with a key supplied by the token.",
      ),
    });
  }

  return checks;
}

/** Shorten user-controlled strings that appear in messages. */
export function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

/** Quick boolean helper. */
export function looksLikeJwt(input: string): boolean {
  return decodeJwt(input).ok;
}
