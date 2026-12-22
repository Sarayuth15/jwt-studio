import { describe, expect, it } from "vitest";
import { formatMessage } from "@/lib/i18n/translate";
import { compareTokens, diffObjects, stableStringify } from "@/lib/jwt/compare";
import { getSample } from "@/lib/jwt/samples";

describe("token comparison", () => {
  it("is order-insensitive for object values", () => {
    expect(stableStringify({ b: 1, a: { d: 2, c: [1, { y: 1, x: 2 }] } })).toBe(
      stableStringify({ a: { c: [1, { x: 2, y: 1 }], d: 2 }, b: 1 }),
    );
  });

  it("finds added, removed and changed claims", () => {
    const diff = diffObjects({ a: 1, b: 2, c: [1] }, { a: 1, b: 3, d: true });
    expect(diff).toEqual([
      { key: "a", status: "unchanged", a: 1, b: 1 },
      { key: "b", status: "changed", a: 2, b: 3 },
      { key: "c", status: "removed", a: [1] },
      { key: "d", status: "added", b: true },
    ]);
  });

  it("compares the valid and expired samples", () => {
    const result = compareTokens(getSample("valid").token, getSample("expired").token);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { comparison } = result;
    expect(comparison.algorithm).toEqual({ a: "HS256", b: "HS256", same: true });
    expect(
      comparison.payload
        .filter((d) => d.status === "changed")
        .map((d) => d.key)
        .sort(),
    ).toEqual(["exp", "jti"]);
    expect(comparison.expiration.deltaSec).toBe(1735693200 - 4102444800);
    expect(comparison.signature.identical).toBe(false);
    expect(comparison.contentIdentical).toBe(false);
  });

  it("never treats identical content as equivalent signatures", () => {
    const token = getSample("valid").token;
    const [h, p] = token.split(".");
    const otherSignature = `${h}.${p}.${"A".repeat(43)}`;
    const result = compareTokens(token, otherSignature);
    if (!result.ok) throw new Error("expected ok");
    expect(result.comparison.contentIdentical).toBe(true);
    expect(result.comparison.signature.identical).toBe(false);
    expect(formatMessage("en", result.comparison.signature.note)).toMatch(/does NOT mean/);
  });

  it("reports which side failed to decode", () => {
    const result = compareTokens("not-a-token", getSample("valid").token);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.a).toBeDefined();
    expect(result.errors.b).toBeUndefined();
  });
});
