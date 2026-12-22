/**
 * Key handling. All operations use the Web Crypto API through `jose` and run
 * locally. Nothing here persists, logs or transmits key material.
 */
import {
  createLocalJWKSet,
  exportJWK,
  exportPKCS8,
  exportSPKI,
  generateKeyPair,
  importJWK,
  importPKCS8,
  importSPKI,
  importX509,
  type CryptoKey,
  type JSONWebKeySet,
  type JWK,
} from "jose";
import { msg, type Message } from "@/lib/i18n/message";
import type { SecretEncoding } from "@/types/jwt";
import {
  ALGORITHM_INFO,
  isHmacAlgorithm,
  type AsymmetricAlgorithm,
  type SupportedAlgorithm,
} from "./algorithms";
import { base64UrlToBytes, bytesToBase64Url } from "./base64url";
import { JwtStudioError } from "./errors";

const PEM_RE = /-----BEGIN ([A-Z0-9 ]+)-----/;

export type PemLabel =
  | "PRIVATE KEY"
  | "PUBLIC KEY"
  | "CERTIFICATE"
  | "RSA PRIVATE KEY"
  | "RSA PUBLIC KEY"
  | "EC PRIVATE KEY"
  | "ENCRYPTED PRIVATE KEY"
  | string;

/** The label of the first PEM block, e.g. "PUBLIC KEY", or null when not PEM. */
export function getPemLabel(input: string): PemLabel | null {
  const match = PEM_RE.exec(input);
  return match ? (match[1] as string) : null;
}

export function looksLikePem(input: string): boolean {
  return getPemLabel(input) !== null;
}

function tryParseJson(input: string): unknown {
  const trimmed = input.trim();
  if (!trimmed.startsWith("{")) return undefined;
  try {
    return JSON.parse(trimmed);
  } catch {
    throw new JwtStudioError(
      "KEY_INVALID",
      msg("The key looks like JSON but could not be parsed."),
    );
  }
}

/** True for material that is clearly an asymmetric key (PEM or RSA/EC/OKP JWK). */
export function looksLikeAsymmetricKey(input: string): boolean {
  if (looksLikePem(input)) return true;
  try {
    const parsed = tryParseJson(input);
    if (parsed && typeof parsed === "object") {
      const kty = (parsed as { kty?: unknown }).kty;
      if (kty === "RSA" || kty === "EC" || kty === "OKP") return true;
      if (Array.isArray((parsed as { keys?: unknown }).keys)) return true;
    }
  } catch {
    return false;
  }
  return false;
}

/** Convert a user-supplied HMAC secret into bytes. */
export function secretToBytes(secret: string, encoding: SecretEncoding = "utf8"): Uint8Array {
  if (!secret) throw new JwtStudioError("KEY_MISSING", msg("Enter an HMAC secret."));
  if (looksLikeAsymmetricKey(secret)) {
    throw new JwtStudioError(
      "KEY_MISMATCH",
      msg(
        "This looks like an RSA/EC/OKP key, not an HMAC secret. JWT Studio refuses to use asymmetric key material as an HMAC secret (that is the classic algorithm-confusion attack).",
      ),
    );
  }
  switch (encoding) {
    case "utf8":
      return new TextEncoder().encode(secret);
    case "hex": {
      const clean = secret.trim();
      if (!/^(?:[0-9a-fA-F]{2})+$/.test(clean)) {
        throw new JwtStudioError("KEY_INVALID", msg("The secret is not valid hexadecimal."));
      }
      const bytes = new Uint8Array(clean.length / 2);
      for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
      return bytes;
    }
    case "base64":
    case "base64url": {
      const clean = secret.trim().replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
      try {
        return base64UrlToBytes(clean);
      } catch {
        throw new JwtStudioError(
          "KEY_INVALID",
          msg("The secret is not valid {encoding}.", { encoding }),
        );
      }
    }
  }
}

/** Warning text when an HMAC secret is shorter than RFC 7518 requires. */
export function hmacSecretWarning(alg: SupportedAlgorithm, bytes: Uint8Array): Message | null {
  const min = ALGORITHM_INFO[alg].minSecretBytes;
  if (min && bytes.length < min) {
    return msg(
      "The secret is {actual} bytes; RFC 7518 requires at least {min} bytes for {alg}. Short secrets can be brute-forced.",
      { actual: bytes.length, min, alg },
    );
  }
  return null;
}

function assertNoUnsupportedPem(label: PemLabel) {
  if (label === "RSA PRIVATE KEY" || label === "RSA PUBLIC KEY" || label === "EC PRIVATE KEY") {
    throw new JwtStudioError(
      "KEY_UNSUPPORTED_FORMAT",
      msg(
        "'{label}' (PKCS#1/SEC1) PEM is not supported. Convert it to PKCS#8 (private) or SPKI (public).",
        { label },
      ),
      label.includes("PRIVATE")
        ? "openssl pkcs8 -topk8 -nocrypt -in key.pem -out key.pk8.pem"
        : "openssl rsa -RSAPublicKey_in -in pub.pem -pubout -out pub.spki.pem",
    );
  }
  if (label === "ENCRYPTED PRIVATE KEY") {
    throw new JwtStudioError(
      "KEY_UNSUPPORTED_FORMAT",
      msg("Encrypted private keys are not supported. Use an unencrypted PKCS#8 test key."),
    );
  }
}

function describeImportFailure(
  alg: SupportedAlgorithm,
  kind: "private" | "public",
): JwtStudioError {
  return new JwtStudioError(
    "KEY_MISMATCH",
    kind === "private"
      ? msg(
          "The private key could not be used with {alg}. {alg} requires a {keyType} key – check that the key type and algorithm match.",
          { alg, keyType: msg(ALGORITHM_INFO[alg].keyType) },
        )
      : msg(
          "The public key could not be used with {alg}. {alg} requires a {keyType} key – check that the key type and algorithm match.",
          { alg, keyType: msg(ALGORITHM_INFO[alg].keyType) },
        ),
  );
}

/** Import a key for SIGNING (HMAC secret or private key). */
export async function importSigningKey(
  alg: SupportedAlgorithm,
  keyInput: string,
  secretEncoding: SecretEncoding = "utf8",
): Promise<CryptoKey | Uint8Array> {
  if (isHmacAlgorithm(alg)) return secretToBytes(keyInput, secretEncoding);

  const input = keyInput.trim();
  if (!input)
    throw new JwtStudioError("KEY_MISSING", msg("Enter a private key for {alg}.", { alg }));

  const json = tryParseJson(input);
  if (json !== undefined) {
    const jwk = json as JWK;
    if (jwk.kty === "oct") {
      throw new JwtStudioError(
        "KEY_MISMATCH",
        msg("A symmetric (oct) JWK cannot be used with {alg}.", { alg }),
      );
    }
    if (!("d" in jwk)) {
      throw new JwtStudioError(
        "KEY_MISMATCH",
        msg("This JWK has no private part ('d'). Signing needs a private key."),
      );
    }
    try {
      return (await importJWK(jwk, alg)) as CryptoKey;
    } catch {
      throw describeImportFailure(alg, "private");
    }
  }

  const label = getPemLabel(input);
  if (!label) {
    throw new JwtStudioError(
      "KEY_UNSUPPORTED_FORMAT",
      msg("Expected a PKCS#8 PEM private key ('-----BEGIN PRIVATE KEY-----') or a private JWK."),
    );
  }
  assertNoUnsupportedPem(label);
  if (label !== "PRIVATE KEY") {
    throw new JwtStudioError(
      "KEY_MISMATCH",
      msg("Signing needs a private key, but a '{label}' was provided.", { label }),
    );
  }
  try {
    return await importPKCS8(input, alg);
  } catch {
    throw describeImportFailure(alg, "private");
  }
}

export type VerificationKey =
  | { kind: "secret"; key: Uint8Array; warning: Message | null }
  | { kind: "public"; key: CryptoKey }
  | { kind: "jwks"; key: ReturnType<typeof createLocalJWKSet>; count: number };

/**
 * Import a key for VERIFICATION. Asymmetric verification only ever accepts PUBLIC
 * key material; private keys are rejected so they are never pasted needlessly.
 */
export async function importVerificationKey(
  alg: SupportedAlgorithm,
  keyInput: string,
  secretEncoding: SecretEncoding = "utf8",
): Promise<VerificationKey> {
  if (isHmacAlgorithm(alg)) {
    const key = secretToBytes(keyInput, secretEncoding);
    return { kind: "secret", key, warning: hmacSecretWarning(alg, key) };
  }

  const input = keyInput.trim();
  if (!input)
    throw new JwtStudioError("KEY_MISSING", msg("Enter a public key for {alg}.", { alg }));

  const json = tryParseJson(input);
  if (json !== undefined) {
    if (json && typeof json === "object" && Array.isArray((json as { keys?: unknown }).keys)) {
      const keys = (json as JSONWebKeySet).keys;
      if (keys.some((k) => k.kty === "oct")) {
        throw new JwtStudioError(
          "KEY_MISMATCH",
          msg("The JWKS contains symmetric (oct) keys, which cannot verify asymmetric tokens."),
        );
      }
      if (keys.some((k) => "d" in k)) {
        throw new JwtStudioError(
          "KEY_IS_PRIVATE",
          msg("The JWKS contains private key material. Provide public keys only."),
        );
      }
      try {
        return { kind: "jwks", key: createLocalJWKSet({ keys }), count: keys.length };
      } catch {
        throw new JwtStudioError("KEY_INVALID", msg("The JWKS is not valid."));
      }
    }
    const jwk = json as JWK;
    if (jwk.kty === "oct") {
      throw new JwtStudioError(
        "KEY_MISMATCH",
        msg("A symmetric (oct) JWK cannot verify {alg}.", { alg }),
      );
    }
    if ("d" in jwk) {
      throw new JwtStudioError(
        "KEY_IS_PRIVATE",
        msg(
          "This JWK contains a private key ('d'). Verification only needs the public key – remove the private members.",
        ),
      );
    }
    try {
      return { kind: "public", key: (await importJWK(jwk, alg)) as CryptoKey };
    } catch {
      throw describeImportFailure(alg, "public");
    }
  }

  const label = getPemLabel(input);
  if (!label) {
    throw new JwtStudioError(
      "KEY_UNSUPPORTED_FORMAT",
      msg(
        "Expected an SPKI PEM public key ('-----BEGIN PUBLIC KEY-----'), an X.509 certificate, a public JWK or a JWKS.",
      ),
    );
  }
  assertNoUnsupportedPem(label);
  if (label === "PRIVATE KEY") {
    throw new JwtStudioError(
      "KEY_IS_PRIVATE",
      msg(
        "This is a private key. Verification only needs the public key – never share private keys to verify tokens.",
      ),
    );
  }
  try {
    if (label === "PUBLIC KEY") return { kind: "public", key: await importSPKI(input, alg) };
    if (label === "CERTIFICATE") return { kind: "public", key: await importX509(input, alg) };
  } catch {
    throw describeImportFailure(alg, "public");
  }
  throw new JwtStudioError(
    "KEY_UNSUPPORTED_FORMAT",
    msg("'{label}' PEM blocks are not supported.", { label }),
  );
}

export interface TestKeyPair {
  alg: AsymmetricAlgorithm;
  privateKeyPem: string;
  publicKeyPem: string;
  publicJwk: JWK;
}

/** Generate a fresh, in-memory key pair for testing. Never persisted. */
export async function generateTestKeyPair(alg: AsymmetricAlgorithm): Promise<TestKeyPair> {
  const { privateKey, publicKey } = await generateKeyPair(alg, { extractable: true });
  const [privateKeyPem, publicKeyPem, publicJwk] = await Promise.all([
    exportPKCS8(privateKey),
    exportSPKI(publicKey),
    exportJWK(publicKey),
  ]);
  return { alg, privateKeyPem, publicKeyPem, publicJwk: { ...publicJwk, alg, use: "sig" } };
}

/** Random HMAC test secret (Base64URL text, used as UTF-8). */
export function generateTestSecret(byteLength = 48): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}
