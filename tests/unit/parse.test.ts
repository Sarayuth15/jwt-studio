import { describe, expect, it } from "vitest";
import { formatMessage } from "@/lib/i18n/translate";
import { encodeBase64UrlUtf8 } from "@/lib/jwt/base64url";
import {
  decodeJwt,
  getStructureChecks,
  MAX_TOKEN_LENGTH,
  normalizeTokenInput,
} from "@/lib/jwt/parse";
import { getSample } from "@/lib/jwt/samples";

const seg = (value: unknown) => encodeBase64UrlUtf8(JSON.stringify(value));
const make = (header: unknown, payload: unknown, signature = "c2ln") =>
  `${seg(header)}.${seg(payload)}.${signature}`;

describe("decodeJwt", () => {
  it("decodes header, payload and signature of a valid token", () => {
    const result = decodeJwt(getSample("valid").token);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.token.header).toMatchObject({ alg: "HS256", typ: "JWT" });
    expect(result.token.payload).toMatchObject({ sub: "user_1001", name: "Ada Example" });
    expect(result.token.signatureBytes).toBe(32);
    expect(result.token.payloadJson).toContain('"sub": "user_1001"');
    expect(result.token.segments.signature).toHaveLength(43);
  });

  it("strips a Bearer prefix and surrounding whitespace with a warning", () => {
    const token = getSample("valid").token;
    const result = decodeJwt(`  Bearer ${token}\n`);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.token.raw).toBe(token);
    expect(formatMessage("en", result.token.warnings[0]!)).toMatch(/Bearer/);
    expect(normalizeTokenInput("bearer   abc").token).toBe("abc");
  });

  it.each([
    ["", "EMPTY"],
    ["   ", "EMPTY"],
    ["abc", "WRONG_SEGMENT_COUNT"],
    ["a.b", "WRONG_SEGMENT_COUNT"],
    ["a.b.c.d", "WRONG_SEGMENT_COUNT"],
    ["a.b.c.d.e", "JWE_NOT_SUPPORTED"],
    ["eyJh bGc.e30.sig", "CONTAINS_WHITESPACE"],
    [".e30.sig", "EMPTY_SEGMENT"],
    ["e30..sig", "EMPTY_SEGMENT"],
    ["e30+.e30.sig", "INVALID_BASE64URL"],
    [`${encodeBase64UrlUtf8("not json")}.e30.sig`, "INVALID_JSON"],
    [`${seg([1, 2])}.e30.sig`, "NOT_A_JSON_OBJECT"],
    [`${seg({ alg: "HS256" })}.${seg("str")}.sig`, "NOT_A_JSON_OBJECT"],
    [`${seg({ alg: "HS256" })}.e30.si+g`, "INVALID_BASE64URL"],
  ])("rejects malformed input %j with %s", (input, code) => {
    const result = decodeJwt(input);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe(code);
  });

  it("never echoes token content in error messages", () => {
    const secretLooking = `${encodeBase64UrlUtf8('{"password":"hunter2"')}.e30.sig`;
    const result = decodeJwt(secretLooking);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    for (const text of [
      formatMessage("en", result.error.message),
      formatMessage("km", result.error.message),
      JSON.stringify(result.error),
    ]) {
      expect(text).not.toContain("hunter2");
      expect(text).not.toContain(secretLooking.slice(0, 10));
    }
  });

  it("rejects oversized input", () => {
    const result = decodeJwt("a".repeat(MAX_TOKEN_LENGTH + 1));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("TOO_LARGE");
  });

  it("decodes an unsigned alg:none token but flags it", () => {
    const result = decodeJwt(getSample("alg-none").token);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.token.signatureBytes).toBe(0);
    const checks = getStructureChecks(result.token);
    expect(checks.find((c) => c.id === "alg")?.status).toBe("fail");
    expect(checks.find((c) => c.id === "signature")?.status).toBe("fail");
  });
});

describe("getStructureChecks", () => {
  it("passes for a well-formed HS256 token", () => {
    const result = decodeJwt(getSample("valid").token);
    if (!result.ok) throw new Error("expected ok");
    const checks = getStructureChecks(result.token);
    expect(checks.every((c) => c.status === "pass")).toBe(true);
  });

  it("warns about unsupported algorithms, wrong signature length and remote key URLs", () => {
    const result = decodeJwt(make({ alg: "HS999", jku: "https://evil.test/jwks", jwk: {} }, {}));
    if (!result.ok) throw new Error("expected ok");
    const checks = getStructureChecks(result.token);
    expect(checks.find((c) => c.id === "alg")?.status).toBe("warn");
    expect(checks.find((c) => c.id === "jku")?.status).toBe("warn");
    expect(checks.find((c) => c.id === "jwk")?.status).toBe("warn");

    const wrongLength = decodeJwt(make({ alg: "HS256" }, {}, "c2ln"));
    if (!wrongLength.ok) throw new Error("expected ok");
    expect(getStructureChecks(wrongLength.token).find((c) => c.id === "signature")?.status).toBe(
      "warn",
    );
  });

  it("fails when alg is missing", () => {
    const result = decodeJwt(make({ typ: "JWT" }, {}));
    if (!result.ok) throw new Error("expected ok");
    expect(getStructureChecks(result.token).find((c) => c.id === "alg")?.status).toBe("fail");
  });
});
