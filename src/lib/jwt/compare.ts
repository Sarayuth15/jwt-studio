/**
 * Token comparison. Compares DECODED content only. Identical headers and
 * payloads do NOT make two tokens equivalent: only a verified signature tells
 * you who created a token.
 */
import { msg, type Message } from "@/lib/i18n/message";
import type { DecodedJwt, DiffEntry, JsonObject, JsonValue } from "@/types/jwt";
import { decodeJwt } from "./parse";
import { isNumericDate } from "./time";

/** JSON stringify with sorted object keys, so key order does not count as a change. */
export function stableStringify(value: JsonValue | undefined): string {
  if (value === undefined) return "undefined";
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => stableStringify(v)).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(",")}}`;
}

export function diffObjects(a: JsonObject, b: JsonObject): DiffEntry[] {
  const keys = Array.from(new Set([...Object.keys(a), ...Object.keys(b)]));
  return keys.map((key): DiffEntry => {
    const inA = Object.prototype.hasOwnProperty.call(a, key);
    const inB = Object.prototype.hasOwnProperty.call(b, key);
    if (inA && !inB) return { key, status: "removed", a: a[key] };
    if (!inA && inB) return { key, status: "added", b: b[key] };
    const same = stableStringify(a[key]) === stableStringify(b[key]);
    return { key, status: same ? "unchanged" : "changed", a: a[key], b: b[key] };
  });
}

export interface JwtComparison {
  header: DiffEntry[];
  payload: DiffEntry[];
  algorithm: { a: string | null; b: string | null; same: boolean };
  expiration: { a: number | null; b: number | null; deltaSec: number | null };
  signature: {
    identical: boolean;
    aBytes: number;
    bBytes: number;
    note: Message;
  };
  summary: { added: number; removed: number; changed: number; unchanged: number };
  identicalTokens: boolean;
  contentIdentical: boolean;
}

export function compareDecoded(a: DecodedJwt, b: DecodedJwt): JwtComparison {
  const header = diffObjects(a.header, b.header);
  const payload = diffObjects(a.payload, b.payload);
  const all = [...header, ...payload];
  const count = (status: DiffEntry["status"]) => all.filter((d) => d.status === status).length;

  const algA = typeof a.header.alg === "string" ? a.header.alg : null;
  const algB = typeof b.header.alg === "string" ? b.header.alg : null;
  const expA = isNumericDate(a.payload.exp) ? a.payload.exp : null;
  const expB = isNumericDate(b.payload.exp) ? b.payload.exp : null;

  const identicalSignature = a.segments.signature === b.segments.signature;
  const contentIdentical = all.every((d) => d.status === "unchanged");

  let note: Message;
  if (identicalSignature && contentIdentical) {
    note = msg(
      "Signature segments are byte-identical. This still says nothing about validity – verify the signature with the issuer's key.",
    );
  } else if (identicalSignature) {
    note = msg(
      "Same signature bytes but different content: at most one of these tokens can carry a valid signature for this signature value. Verify both.",
    );
  } else if (contentIdentical) {
    note = msg(
      "Same header and payload but different signatures. This happens with different keys, or with randomized algorithms (ECDSA, RSA-PSS). Matching content does NOT mean the signatures are equivalent.",
    );
  } else {
    note = msg(
      "Different signatures. Comparing decoded content never proves either token is authentic – verify each one.",
    );
  }

  return {
    header,
    payload,
    algorithm: { a: algA, b: algB, same: algA === algB },
    expiration: { a: expA, b: expB, deltaSec: expA !== null && expB !== null ? expB - expA : null },
    signature: {
      identical: identicalSignature,
      aBytes: a.signatureBytes,
      bBytes: b.signatureBytes,
      note,
    },
    summary: {
      added: count("added"),
      removed: count("removed"),
      changed: count("changed"),
      unchanged: count("unchanged"),
    },
    identicalTokens: a.raw === b.raw,
    contentIdentical,
  };
}

export type CompareResult =
  | { ok: true; comparison: JwtComparison; a: DecodedJwt; b: DecodedJwt }
  | { ok: false; errors: { a?: Message; b?: Message } };

export function compareTokens(tokenA: string, tokenB: string): CompareResult {
  const a = decodeJwt(tokenA);
  const b = decodeJwt(tokenB);
  if (!a.ok || !b.ok) {
    return {
      ok: false,
      errors: { a: a.ok ? undefined : a.error.message, b: b.ok ? undefined : b.error.message },
    };
  }
  return { ok: true, comparison: compareDecoded(a.token, b.token), a: a.token, b: b.token };
}
