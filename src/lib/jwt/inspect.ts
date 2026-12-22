/** Token inspection: a structured, read-only view over a DECODED token. */
import type { MessageId } from "@/lib/i18n/km";
import type { DecodedJwt, JsonValue, RegisteredClaim, TimeWindow } from "@/types/jwt";
import {
  ALGORITHM_INFO,
  isNoneAlgorithm,
  isSupportedAlgorithm,
  type AlgorithmInfo,
} from "./algorithms";
import { CLAIM_LABELS, getMissingImportantClaims, getTimeWindow } from "./claims";
import { formatUtc, isNumericDate, nowInSeconds } from "./time";

export interface InspectedField {
  key: string;
  label: MessageId;
  value: JsonValue | undefined;
  present: boolean;
}

export interface InspectedTime {
  claim: "iat" | "nbf" | "exp";
  label: MessageId;
  present: boolean;
  valid: boolean;
  unix?: number;
  utc?: string;
  /** Seconds relative to now (positive = future). */
  relativeSec?: number;
}

export interface TokenInspection {
  header: InspectedField[];
  identity: InspectedField[];
  times: InspectedTime[];
  algorithm: { value: string | null; info: AlgorithmInfo | null; isNone: boolean };
  timeWindow: TimeWindow;
  secondsUntilExpiry: number | null;
  lifetimeSec: number | null;
  missingImportant: RegisteredClaim[];
  customClaims: string[];
}

const REGISTERED = new Set(["iss", "sub", "aud", "exp", "nbf", "iat", "jti"]);

export function inspectToken(
  token: DecodedJwt,
  nowMs: number,
  clockToleranceSec = 0,
): TokenInspection {
  const now = nowInSeconds(nowMs);
  const { header, payload } = token;

  const field = (source: typeof header, key: string, label: MessageId): InspectedField => ({
    key,
    label,
    value: source[key],
    present: source[key] !== undefined,
  });

  const times: InspectedTime[] = (["iat", "nbf", "exp"] as const).map((claim) => {
    const value = payload[claim];
    const present = value !== undefined;
    if (!isNumericDate(value)) {
      return { claim, label: CLAIM_LABELS[claim], present, valid: false };
    }
    return {
      claim,
      label: CLAIM_LABELS[claim],
      present,
      valid: true,
      unix: value,
      utc: formatUtc(value),
      relativeSec: Math.floor(value - now),
    };
  });

  const alg = typeof header.alg === "string" ? header.alg : null;
  const exp = payload.exp;
  const iat = payload.iat;

  return {
    header: [
      field(header, "alg", "Algorithm"),
      field(header, "typ", "Token Type"),
      field(header, "kid", "Key ID"),
      field(header, "cty", "Content Type"),
    ],
    identity: [
      field(payload, "iss", CLAIM_LABELS.iss),
      field(payload, "sub", CLAIM_LABELS.sub),
      field(payload, "aud", CLAIM_LABELS.aud),
      field(payload, "jti", CLAIM_LABELS.jti),
    ],
    times,
    algorithm: {
      value: alg,
      info: isSupportedAlgorithm(alg) ? ALGORITHM_INFO[alg] : null,
      isNone: isNoneAlgorithm(alg),
    },
    timeWindow: getTimeWindow(payload, nowMs, clockToleranceSec),
    secondsUntilExpiry: isNumericDate(exp) ? Math.floor(exp - now) : null,
    lifetimeSec: isNumericDate(exp) && isNumericDate(iat) ? Math.floor(exp - iat) : null,
    missingImportant: getMissingImportantClaims(payload),
    customClaims: Object.keys(payload).filter((k) => !REGISTERED.has(k)),
  };
}
