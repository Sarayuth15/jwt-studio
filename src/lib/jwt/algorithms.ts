/** Algorithm catalogue. JWT Studio only signs/verifies with these JWS algorithms. */
import type { MessageId } from "@/lib/i18n/km";

export const HMAC_ALGORITHMS = ["HS256", "HS384", "HS512"] as const;
export const RSA_ALGORITHMS = ["RS256", "RS384", "RS512"] as const;
export const RSA_PSS_ALGORITHMS = ["PS256", "PS384", "PS512"] as const;
export const ECDSA_ALGORITHMS = ["ES256", "ES384", "ES512"] as const;
export const EDDSA_ALGORITHMS = ["EdDSA"] as const;

export const SUPPORTED_ALGORITHMS = [
  ...HMAC_ALGORITHMS,
  ...RSA_ALGORITHMS,
  ...RSA_PSS_ALGORITHMS,
  ...ECDSA_ALGORITHMS,
  ...EDDSA_ALGORITHMS,
] as const;

export type SupportedAlgorithm = (typeof SUPPORTED_ALGORITHMS)[number];
export type HmacAlgorithm = (typeof HMAC_ALGORITHMS)[number];
export type AsymmetricAlgorithm = Exclude<SupportedAlgorithm, HmacAlgorithm>;
export type AlgorithmFamily = "HMAC" | "RSA" | "RSA-PSS" | "ECDSA" | "EdDSA";

export interface AlgorithmInfo {
  alg: SupportedAlgorithm;
  family: AlgorithmFamily;
  symmetric: boolean;
  hash: string;
  keyType: MessageId;
  description: MessageId;
  /** Exact signature size in bytes when it is fixed by the algorithm. */
  signatureBytes: number | null;
  /** RFC 7518 minimum key size for HMAC secrets, in bytes. */
  minSecretBytes?: number;
}

export const ALGORITHM_INFO: Record<SupportedAlgorithm, AlgorithmInfo> = {
  HS256: info("HS256", "HMAC", "SHA-256", "Shared secret", "HMAC using SHA-256", 32, 32),
  HS384: info("HS384", "HMAC", "SHA-384", "Shared secret", "HMAC using SHA-384", 48, 48),
  HS512: info("HS512", "HMAC", "SHA-512", "Shared secret", "HMAC using SHA-512", 64, 64),
  RS256: info("RS256", "RSA", "SHA-256", "RSA ≥ 2048-bit", "RSASSA-PKCS1-v1_5 using SHA-256", null),
  RS384: info("RS384", "RSA", "SHA-384", "RSA ≥ 2048-bit", "RSASSA-PKCS1-v1_5 using SHA-384", null),
  RS512: info("RS512", "RSA", "SHA-512", "RSA ≥ 2048-bit", "RSASSA-PKCS1-v1_5 using SHA-512", null),
  PS256: info("PS256", "RSA-PSS", "SHA-256", "RSA ≥ 2048-bit", "RSASSA-PSS using SHA-256", null),
  PS384: info("PS384", "RSA-PSS", "SHA-384", "RSA ≥ 2048-bit", "RSASSA-PSS using SHA-384", null),
  PS512: info("PS512", "RSA-PSS", "SHA-512", "RSA ≥ 2048-bit", "RSASSA-PSS using SHA-512", null),
  ES256: info("ES256", "ECDSA", "SHA-256", "EC P-256", "ECDSA using P-256 and SHA-256", 64),
  ES384: info("ES384", "ECDSA", "SHA-384", "EC P-384", "ECDSA using P-384 and SHA-384", 96),
  ES512: info("ES512", "ECDSA", "SHA-512", "EC P-521", "ECDSA using P-521 and SHA-512", 132),
  EdDSA: info(
    "EdDSA",
    "EdDSA",
    "SHA-512 (internal)",
    "Ed25519",
    "Edwards-curve signature (Ed25519)",
    64,
  ),
};

function info(
  alg: SupportedAlgorithm,
  family: AlgorithmFamily,
  hash: string,
  keyType: MessageId,
  description: MessageId,
  signatureBytes: number | null,
  minSecretBytes?: number,
): AlgorithmInfo {
  return {
    alg,
    family,
    symmetric: family === "HMAC",
    hash,
    keyType,
    description,
    signatureBytes,
    minSecretBytes,
  };
}

export function isSupportedAlgorithm(value: unknown): value is SupportedAlgorithm {
  return typeof value === "string" && (SUPPORTED_ALGORITHMS as readonly string[]).includes(value);
}

export function isHmacAlgorithm(value: unknown): value is HmacAlgorithm {
  return typeof value === "string" && (HMAC_ALGORITHMS as readonly string[]).includes(value);
}

/** `alg: none` (any casing) – an unsecured JWT. Never acceptable for verification. */
export function isNoneAlgorithm(value: unknown): boolean {
  return typeof value === "string" && value.trim().toLowerCase() === "none";
}

export function algorithmFamily(alg: SupportedAlgorithm): AlgorithmFamily {
  return ALGORITHM_INFO[alg].family;
}

export const ALGORITHM_GROUPS: { label: MessageId; algorithms: readonly SupportedAlgorithm[] }[] = [
  { label: "HMAC (symmetric)", algorithms: HMAC_ALGORITHMS },
  { label: "RSA PKCS#1 v1.5", algorithms: RSA_ALGORITHMS },
  { label: "RSA-PSS", algorithms: RSA_PSS_ALGORITHMS },
  { label: "ECDSA", algorithms: ECDSA_ALGORITHMS },
  { label: "EdDSA", algorithms: EDDSA_ALGORITHMS },
];
