/**
 * Errors raised by JWT Studio services.
 *
 * Messages are written for humans and NEVER include token contents, secrets or
 * key material, so they are safe to show in the UI and in toasts.
 *
 * `detail` is the translatable message; `message` is its English text.
 */
import { msg, type Message } from "@/lib/i18n/message";
import { formatMessage } from "@/lib/i18n/translate";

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
    public readonly detail: Message,
    public readonly hint?: string,
  ) {
    super(formatMessage("en", detail));
    this.name = "JwtStudioError";
  }
}

/** Convert any thrown value into a message that is safe to display. */
export function toSafeMessage(error: unknown, fallback: Message): Message {
  if (error instanceof JwtStudioError) return error.detail;
  if (error && typeof error === "object" && "code" in error) {
    const code = String((error as { code: unknown }).code);
    const mapped = JOSE_ERROR_MESSAGES[code];
    if (mapped) return mapped;
  }
  return fallback;
}

/** Friendly messages for jose error codes (jose messages are not shown verbatim). */
export const JOSE_ERROR_MESSAGES: Record<string, Message> = {
  ERR_JWS_SIGNATURE_VERIFICATION_FAILED: msg("Signature verification failed."),
  ERR_JWS_INVALID: msg("The token is not a valid compact JWS."),
  ERR_JOSE_ALG_NOT_ALLOWED: msg("The token's algorithm is not in the allowed list."),
  ERR_JOSE_NOT_SUPPORTED: msg(
    "This algorithm or key type is not supported by this browser/runtime.",
  ),
  ERR_JWKS_NO_MATCHING_KEY: msg("No key in the JWKS matches the token's kid/alg."),
  ERR_JWKS_MULTIPLE_MATCHING_KEYS: msg(
    "Several keys in the JWKS match this token. Add a 'kid' to the token header or the JWKS.",
  ),
  ERR_JWKS_INVALID: msg("The JWKS is not valid."),
  ERR_JWK_INVALID: msg("The JWK is not valid."),
};
