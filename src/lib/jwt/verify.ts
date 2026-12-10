/**
 * Signature verification.
 *
 * Security rules enforced here (see README "Security"):
 * - The token's `alg` is NEVER trusted on its own: it must be in an explicit,
 *   caller-supplied allow-list, and jose re-enforces that list.
 * - `alg: none` is always rejected.
 * - The key mode (HMAC secret vs public key) must match the algorithm family, so
 *   a public key can never be used as an HMAC secret.
 * - Successful decoding is never reported as successful verification.
 */
import { compactVerify, errors as joseErrors } from "jose";
import type { ClaimsReport, KeyMode, SecretEncoding } from "@/types/jwt";
import {
  isHmacAlgorithm,
  isNoneAlgorithm,
  isSupportedAlgorithm,
  type SupportedAlgorithm,
} from "./algorithms";
import { validateClaims, type ClaimsValidationOptions } from "./claims";
import { JOSE_ERROR_MESSAGES, JwtStudioError, type JwtStudioErrorCode } from "./errors";
import { importVerificationKey } from "./keys";
import { decodeJwt, truncate } from "./parse";

export interface VerifyJwtInput {
  token: string;
  keyMode: KeyMode;
  key: string;
  secretEncoding?: SecretEncoding;
  /** Explicit allow-list. Must not be empty. `none` is ignored. */
  allowedAlgorithms: readonly string[];
  claims: Omit<ClaimsValidationOptions, "now"> & { now: number };
}

export type SignatureStatus = "valid" | "invalid" | "error" | "skipped";

export interface VerifyJwtReport {
  structure: { ok: boolean; message: string };
  algorithm: string | null;
  signature: { status: SignatureStatus; message: string; code?: JwtStudioErrorCode | string };
  claims: ClaimsReport | null;
  warnings: string[];
  /** True only when the signature is valid AND all configured claim checks pass. */
  valid: boolean;
}

function report(
  partial: Partial<VerifyJwtReport> & Pick<VerifyJwtReport, "signature">,
): VerifyJwtReport {
  return {
    structure: { ok: true, message: "The token is a well-formed compact JWS." },
    algorithm: null,
    claims: null,
    warnings: [],
    valid: false,
    ...partial,
  };
}

/** Decide which algorithm may be used, or throw a precise, safe error. */
export function resolveAlgorithm(
  tokenAlg: unknown,
  allowedAlgorithms: readonly string[],
  keyMode: KeyMode,
): SupportedAlgorithm {
  if (tokenAlg === undefined || tokenAlg === null || tokenAlg === "") {
    throw new JwtStudioError("ALG_MISSING", "The token header has no 'alg'.");
  }
  if (isNoneAlgorithm(tokenAlg)) {
    throw new JwtStudioError(
      "ALG_NONE",
      "The token uses alg 'none' (unsecured). Unsigned tokens are always rejected.",
    );
  }
  if (!isSupportedAlgorithm(tokenAlg)) {
    throw new JwtStudioError(
      "ALG_UNSUPPORTED",
      `The token's algorithm '${truncate(String(tokenAlg), 24)}' is not supported or not safe to verify here.`,
    );
  }
  // Key-type mismatch first: it explains algorithm-confusion attempts precisely.
  if (keyMode === "public" && isHmacAlgorithm(tokenAlg)) {
    throw new JwtStudioError(
      "KEY_MISMATCH",
      `Algorithm/key mismatch: the token uses ${tokenAlg} (HMAC) but a public key was supplied. A public key must never be used as an HMAC secret – that is the classic algorithm-confusion attack.`,
    );
  }
  if (keyMode === "secret" && !isHmacAlgorithm(tokenAlg)) {
    throw new JwtStudioError(
      "KEY_MISMATCH",
      `Algorithm/key mismatch: the token uses ${tokenAlg} (asymmetric) but an HMAC secret was supplied. Provide the issuer's public key instead.`,
    );
  }
  const allowed = allowedAlgorithms.filter(isSupportedAlgorithm);
  if (allowed.length === 0) {
    throw new JwtStudioError(
      "NO_ALLOWED_ALGORITHMS",
      "Select at least one allowed algorithm. The token's own 'alg' is never trusted by itself.",
    );
  }
  if (!allowed.includes(tokenAlg)) {
    throw new JwtStudioError(
      "ALG_NOT_ALLOWED",
      `The token uses ${tokenAlg}, which is not in your allowed algorithms (${allowed.join(", ")}).`,
    );
  }
  return tokenAlg;
}

export async function verifyJwt(input: VerifyJwtInput): Promise<VerifyJwtReport> {
  const parsed = decodeJwt(input.token);
  if (!parsed.ok) {
    return report({
      structure: { ok: false, message: parsed.error.message },
      signature: { status: "skipped", message: "Skipped because the token could not be decoded." },
    });
  }
  const { token } = parsed;
  const tokenAlg = token.header.alg;
  const algorithm = typeof tokenAlg === "string" ? truncate(tokenAlg, 24) : null;
  const warnings = [...token.warnings];

  let alg: SupportedAlgorithm;
  try {
    alg = resolveAlgorithm(tokenAlg, input.allowedAlgorithms, input.keyMode);
  } catch (error) {
    const e = error as JwtStudioError;
    return report({
      algorithm,
      warnings,
      signature: { status: "error", message: e.message, code: e.code },
    });
  }

  const allowed = input.allowedAlgorithms.filter(isSupportedAlgorithm);

  try {
    const imported = await importVerificationKey(alg, input.key, input.secretEncoding);
    if (imported.kind === "secret" && imported.warning) warnings.push(imported.warning);
    if (imported.kind === "jwks") {
      await compactVerify(token.raw, imported.key, { algorithms: allowed });
    } else {
      await compactVerify(token.raw, imported.key, { algorithms: allowed });
    }
  } catch (error) {
    if (error instanceof JwtStudioError) {
      return report({
        algorithm,
        warnings,
        signature: { status: "error", message: error.message, code: error.code },
      });
    }
    if (error instanceof joseErrors.JWSSignatureVerificationFailed) {
      return report({
        algorithm,
        warnings,
        signature: {
          status: "invalid",
          message: `Invalid signature: the token was not signed with this ${input.keyMode === "secret" ? "secret" : "key"}, or it was modified after signing.`,
          code: "SIGNATURE_INVALID",
        },
      });
    }
    const code = (error as { code?: string })?.code;
    return report({
      algorithm,
      warnings,
      signature: {
        status: "error",
        message:
          (code && JOSE_ERROR_MESSAGES[code]) ||
          "Verification could not be completed with this key.",
        code,
      },
    });
  }

  const claims = validateClaims(token.payload, input.claims);
  return report({
    algorithm,
    warnings,
    signature: { status: "valid", message: `Signature verified with ${alg}.` },
    claims,
    valid: claims.ok,
  });
}
