/**
 * Errors raised by JWT Studio services.
 *
 * Messages are written for humans and NEVER include token contents, secrets or
 * key material, so they are safe to show in the UI and in toasts.
 */
export type JwtStudioErrorCode =
  | "INVALID_TOKEN"
  | "ALG_NONE"
  | "ALG_MISSING"
  | "ALG_UNSUPPORTED"
  | "ALG_NOT_ALLOWED"
  | "ALG_MISMATCH"
  | "NO_ALLOWED_ALGORITHMS"
  | "KEY_MISSING"
  | "KEY_MISMATCH"
  | "KEY_INVALID"
  | "KEY_IS_PRIVATE"
  | "KEY_UNSUPPORTED_FORMAT"
  | "INVALID_HEADER"
  | "INVALID_PAYLOAD"
  | "INVALID_CLAIM"
  | "SIGNING_FAILED"
  | "SIGNATURE_INVALID";

export class JwtStudioError extends Error {
  constructor(
    public readonly code: JwtStudioErrorCode,
    message: string,
    public readonly hint?: string,
  ) {
    super(message);
    this.name = "JwtStudioError";
  }
}

/** Convert any thrown value into a message that is safe to display. */
export function toSafeMessage(error: unknown, fallback = "Unexpected error."): string {
  if (error instanceof JwtStudioError) return error.message;
  if (error && typeof error === "object" && "code" in error) {
    const code = String((error as { code: unknown }).code);
    const mapped = JOSE_ERROR_MESSAGES[code];
    if (mapped) return mapped;
  }
  return fallback;
}

/** Friendly messages for jose error codes (jose messages are not shown verbatim). */
export const JOSE_ERROR_MESSAGES: Record<string, string> = {
  ERR_JWS_SIGNATURE_VERIFICATION_FAILED: "Signature verification failed.",
  ERR_JWS_INVALID: "The token is not a valid compact JWS.",
  ERR_JOSE_ALG_NOT_ALLOWED: "The token's algorithm is not in the allowed list.",
  ERR_JOSE_NOT_SUPPORTED: "This algorithm or key type is not supported by this browser/runtime.",
  ERR_JWKS_NO_MATCHING_KEY: "No key in the JWKS matches the token's kid/alg.",
  ERR_JWKS_MULTIPLE_MATCHING_KEYS:
    "Several keys in the JWKS match this token. Add a 'kid' to the token header or the JWKS.",
  ERR_JWKS_INVALID: "The JWKS is not valid.",
  ERR_JWK_INVALID: "The JWK is not valid.",
};
