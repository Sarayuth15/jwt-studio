/**
 * Registered-claims validation (RFC 7519 §4.1).
 *
 * This is CLAIM validation only. It says nothing about the signature: a token
 * with perfect claims can still be forged. Missing optional claims are reported
 * as "missing", not as failures, unless the caller marks them as required.
 */
import type {
  ClaimResult,
  ClaimStatus,
  ClaimsReport,
  JsonObject,
  JsonValue,
  RegisteredClaim,
  TimeWindow,
} from "@/types/jwt";
import type { MessageId } from "@/lib/i18n/km";
import { duration, msg, type Message } from "@/lib/i18n/message";
import { formatUtc, isNumericDate, nowInSeconds } from "./time";

export const REGISTERED_CLAIMS: {
  claim: RegisteredClaim;
  label: MessageId;
  description: string;
}[] = [
  { claim: "iss", label: "Issuer", description: "Who issued the token." },
  { claim: "sub", label: "Subject", description: "Who the token is about (usually a user id)." },
  { claim: "aud", label: "Audience", description: "Who the token is intended for." },
  { claim: "exp", label: "Expiration Time", description: "Must not be accepted after this time." },
  { claim: "nbf", label: "Not Before", description: "Must not be accepted before this time." },
  { claim: "iat", label: "Issued At", description: "When the token was issued." },
  { claim: "jti", label: "JWT ID", description: "Unique identifier, useful against replay." },
];

export const CLAIM_LABELS = Object.fromEntries(
  REGISTERED_CLAIMS.map((c) => [c.claim, c.label]),
) as Record<RegisteredClaim, MessageId>;

export interface ClaimsValidationOptions {
  /** Current time in milliseconds. Passed in explicitly so results are deterministic. */
  now: number;
  /** Allowed clock skew in seconds for exp/nbf/iat. */
  clockToleranceSec?: number;
  /** Accept the token only if `iss` equals one of these values. */
  expectedIssuer?: string[];
  /** Accept the token only if `aud` contains at least one of these values. */
  expectedAudience?: string[];
  /** Expected subject, if any. */
  expectedSubject?: string;
  /** Claims that must be present. Others are optional. */
  requiredClaims?: RegisteredClaim[];
  /** Reject tokens older than this many seconds (based on iat). */
  maxTokenAgeSec?: number;
}

/** Split a comma/newline separated list from a text input. */
export function parseList(value: string | undefined | null): string[] {
  if (!value) return [];
  return value
    .split(/[\n,]/)
    .map((v) => v.trim())
    .filter(Boolean);
}

function result(
  claim: RegisteredClaim,
  status: ClaimStatus,
  value: JsonValue | undefined,
  message: Message,
  required: boolean,
): ClaimResult {
  return { claim, label: CLAIM_LABELS[claim], status, value, message, required };
}

export function validateClaims(
  payload: JsonObject,
  options: ClaimsValidationOptions,
): ClaimsReport {
  const now = nowInSeconds(options.now);
  const tolerance = Math.max(0, options.clockToleranceSec ?? 0);
  const required = new Set(options.requiredClaims ?? []);
  const expectedIssuer = (options.expectedIssuer ?? []).filter(Boolean);
  const expectedAudience = (options.expectedAudience ?? []).filter(Boolean);
  const results: ClaimResult[] = [];

  const missing = (claim: RegisteredClaim, optionalMessage: Message) => {
    const isRequired = required.has(claim);
    return result(
      claim,
      isRequired ? "invalid" : "missing",
      undefined,
      isRequired ? msg("'{claim}' is required but missing.", { claim }) : optionalMessage,
      isRequired,
    );
  };

  // --- exp ---------------------------------------------------------------
  let secondsUntilExpiry: number | undefined;
  const exp = payload.exp;
  if (exp === undefined) {
    results.push(
      missing(
        "exp",
        msg("No expiration. The token never expires on its own – risky for access tokens."),
      ),
    );
  } else if (!isNumericDate(exp)) {
    results.push(
      result(
        "exp",
        "invalid",
        exp,
        msg("'{claim}' must be a NumericDate (seconds since epoch).", { claim: "exp" }),
        required.has("exp"),
      ),
    );
  } else {
    secondsUntilExpiry = Math.floor(exp - now);
    if (now >= exp + tolerance) {
      results.push(
        result(
          "exp",
          "invalid",
          exp,
          msg("Expired {duration} ago ({time}).", {
            duration: duration(now - exp),
            time: formatUtc(exp),
          }),
          required.has("exp"),
        ),
      );
    } else {
      results.push(
        result(
          "exp",
          "valid",
          exp,
          msg("Expires in {duration} ({time}).", {
            duration: duration(exp - now),
            time: formatUtc(exp),
          }),
          required.has("exp"),
        ),
      );
    }
  }

  // --- nbf ---------------------------------------------------------------
  let secondsUntilNotBefore: number | undefined;
  const nbf = payload.nbf;
  if (nbf === undefined) {
    results.push(missing("nbf", msg("No 'not before' time. The token is usable immediately.")));
  } else if (!isNumericDate(nbf)) {
    results.push(
      result(
        "nbf",
        "invalid",
        nbf,
        msg("'{claim}' must be a NumericDate (seconds since epoch).", { claim: "nbf" }),
        required.has("nbf"),
      ),
    );
  } else {
    secondsUntilNotBefore = Math.floor(nbf - now);
    if (nbf > now + tolerance) {
      results.push(
        result(
          "nbf",
          "invalid",
          nbf,
          msg("Not valid yet – becomes valid in {duration} ({time}).", {
            duration: duration(nbf - now),
            time: formatUtc(nbf),
          }),
          required.has("nbf"),
        ),
      );
    } else {
      results.push(
        result(
          "nbf",
          "valid",
          nbf,
          msg("Valid since {time}.", { time: formatUtc(nbf) }),
          required.has("nbf"),
        ),
      );
    }
  }

  // --- iat ---------------------------------------------------------------
  const iat = payload.iat;
  if (iat === undefined) {
    results.push(missing("iat", msg("No 'issued at' time. Token age cannot be determined.")));
  } else if (!isNumericDate(iat)) {
    results.push(
      result(
        "iat",
        "invalid",
        iat,
        msg("'{claim}' must be a NumericDate (seconds since epoch).", { claim: "iat" }),
        required.has("iat"),
      ),
    );
  } else if (iat > now + tolerance) {
    results.push(
      result(
        "iat",
        "warning",
        iat,
        msg("Issued in the future ({time}). Check the issuer's clock.", { time: formatUtc(iat) }),
        required.has("iat"),
      ),
    );
  } else if (
    options.maxTokenAgeSec !== undefined &&
    now - iat > options.maxTokenAgeSec + tolerance
  ) {
    results.push(
      result(
        "iat",
        "invalid",
        iat,
        msg("Token is {duration} old, older than the allowed maximum.", {
          duration: duration(now - iat),
        }),
        required.has("iat"),
      ),
    );
  } else if (isNumericDate(exp) && iat > exp) {
    results.push(
      result(
        "iat",
        "warning",
        iat,
        msg("'iat' is after 'exp', which is inconsistent."),
        required.has("iat"),
      ),
    );
  } else {
    results.push(
      result(
        "iat",
        "valid",
        iat,
        msg("Issued {duration} ago ({time}).", {
          duration: duration(now - iat),
          time: formatUtc(iat),
        }),
        required.has("iat"),
      ),
    );
  }

  // --- iss ---------------------------------------------------------------
  const iss = payload.iss;
  if (iss === undefined) {
    results.push(
      expectedIssuer.length
        ? result(
            "iss",
            "invalid",
            undefined,
            msg("An issuer is expected but 'iss' is missing."),
            true,
          )
        : missing(
            "iss",
            msg("No issuer. Consider including 'iss' so verifiers can check who issued the token."),
          ),
    );
  } else if (typeof iss !== "string") {
    results.push(
      result(
        "iss",
        "invalid",
        iss,
        msg("'{claim}' must be a string.", { claim: "iss" }),
        required.has("iss"),
      ),
    );
  } else if (expectedIssuer.length === 0) {
    results.push(
      result(
        "iss",
        "not-checked",
        iss,
        msg("Present. No expected issuer configured, so it was not compared."),
        required.has("iss"),
      ),
    );
  } else if (expectedIssuer.includes(iss)) {
    results.push(result("iss", "valid", iss, msg("Matches the expected issuer."), true));
  } else {
    results.push(result("iss", "invalid", iss, msg("Does not match the expected issuer."), true));
  }

  // --- aud ---------------------------------------------------------------
  const aud = payload.aud;
  if (aud === undefined) {
    results.push(
      expectedAudience.length
        ? result(
            "aud",
            "invalid",
            undefined,
            msg("An audience is expected but 'aud' is missing."),
            true,
          )
        : missing(
            "aud",
            msg(
              "No audience. Without 'aud', a token for one service could be replayed against another.",
            ),
          ),
    );
  } else if (!(
    typeof aud === "string" ||
    (Array.isArray(aud) && aud.every((a) => typeof a === "string"))
  )) {
    results.push(
      result(
        "aud",
        "invalid",
        aud,
        msg("'aud' must be a string or an array of strings."),
        required.has("aud"),
      ),
    );
  } else {
    const audiences = typeof aud === "string" ? [aud] : (aud as string[]);
    if (expectedAudience.length === 0) {
      results.push(
        result(
          "aud",
          "not-checked",
          aud,
          msg("Present. No expected audience configured, so it was not compared."),
          required.has("aud"),
        ),
      );
    } else if (audiences.some((a) => expectedAudience.includes(a))) {
      results.push(result("aud", "valid", aud, msg("Contains an expected audience."), true));
    } else {
      results.push(
        result(
          "aud",
          "invalid",
          aud,
          msg("None of the token audiences match the expected audience."),
          true,
        ),
      );
    }
  }

  // --- sub ---------------------------------------------------------------
  const sub = payload.sub;
  if (sub === undefined) {
    results.push(
      options.expectedSubject
        ? result(
            "sub",
            "invalid",
            undefined,
            msg("A subject is expected but 'sub' is missing."),
            true,
          )
        : missing("sub", msg("No subject.")),
    );
  } else if (typeof sub !== "string") {
    results.push(
      result(
        "sub",
        "invalid",
        sub,
        msg("'{claim}' must be a string.", { claim: "sub" }),
        required.has("sub"),
      ),
    );
  } else if (options.expectedSubject && sub !== options.expectedSubject) {
    results.push(result("sub", "invalid", sub, msg("Does not match the expected subject."), true));
  } else {
    results.push(
      result(
        "sub",
        "valid",
        sub,
        options.expectedSubject
          ? msg("Matches the expected subject.")
          : msg("Present and a string."),
        required.has("sub"),
      ),
    );
  }

  // --- jti ---------------------------------------------------------------
  const jti = payload.jti;
  if (jti === undefined) {
    results.push(missing("jti", msg("No JWT ID. Replay detection by id is not possible.")));
  } else if (typeof jti !== "string") {
    results.push(
      result(
        "jti",
        "invalid",
        jti,
        msg("'{claim}' must be a string.", { claim: "jti" }),
        required.has("jti"),
      ),
    );
  } else {
    results.push(
      result(
        "jti",
        "valid",
        jti,
        msg("Present. Replay protection requires the server to track used ids."),
        required.has("jti"),
      ),
    );
  }

  const counts: Record<ClaimStatus, number> = {
    valid: 0,
    invalid: 0,
    missing: 0,
    "not-checked": 0,
    warning: 0,
  };
  for (const r of results) counts[r.status] += 1;

  return {
    ok: counts.invalid === 0,
    results,
    timeWindow: getTimeWindow(payload, options.now, tolerance),
    secondsUntilExpiry,
    secondsUntilNotBefore,
    counts,
  };
}

/** Where `now` falls relative to the token's nbf/exp window. */
export function getTimeWindow(payload: JsonObject, nowMs: number, toleranceSec = 0): TimeWindow {
  const now = nowInSeconds(nowMs);
  const { exp, nbf } = payload;
  if ((exp !== undefined && !isNumericDate(exp)) || (nbf !== undefined && !isNumericDate(nbf))) {
    return "unknown";
  }
  if (isNumericDate(exp) && now >= exp + toleranceSec) return "expired";
  if (isNumericDate(nbf) && nbf > now + toleranceSec) return "not-yet-valid";
  if (exp === undefined) return "no-expiry";
  return "active";
}

/** Important claims that are absent (informational, not a failure). */
export function getMissingImportantClaims(payload: JsonObject): RegisteredClaim[] {
  return (["exp", "iat", "iss", "aud", "sub"] as RegisteredClaim[]).filter(
    (claim) => payload[claim] === undefined,
  );
}
