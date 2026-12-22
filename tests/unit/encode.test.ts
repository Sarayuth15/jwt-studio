import { compactVerify, decodeJwt as joseDecode, decodeProtectedHeader } from "jose";
import { describe, expect, it } from "vitest";
import { formatMessage } from "@/lib/i18n/translate";
import { buildClaims, parseClaimValue, signJwt, validateForSigning } from "@/lib/jwt/encode";
import { JwtStudioError } from "@/lib/jwt/errors";
import { generateTestKeyPair, generateTestSecret, secretToBytes } from "@/lib/jwt/keys";

const SECRET = "unit-test-secret-that-is-at-least-64-bytes-long-for-hs512-signing!!";
const NOW = Date.UTC(2026, 0, 1);

describe("JWT encoding", () => {
  it("signs an HS256 token that jose verifies", async () => {
    const { token, warnings } = await signJwt({
      alg: "HS256",
      header: { typ: "JWT" },
      payload: { sub: "user_1", exp: NOW / 1000 + 60, roles: ["a"] },
      key: SECRET,
    });
    expect(warnings).toEqual([]);
    const { payload } = await compactVerify(token, new TextEncoder().encode(SECRET));
    expect(JSON.parse(new TextDecoder().decode(payload))).toMatchObject({
      sub: "user_1",
      roles: ["a"],
    });
    expect(decodeProtectedHeader(token)).toEqual({ typ: "JWT", alg: "HS256" });
  });

  it.each(["HS384", "HS512"] as const)("signs %s", async (alg) => {
    const { token } = await signJwt({ alg, header: {}, payload: { sub: "x" }, key: SECRET });
    await expect(compactVerify(token, new TextEncoder().encode(SECRET))).resolves.toBeDefined();
  });

  it("supports base64 and hex secret encodings", async () => {
    const bytes = secretToBytes("00ff10", "hex");
    expect(Array.from(bytes)).toEqual([0, 255, 16]);
    expect(Array.from(secretToBytes("AP8Q", "base64"))).toEqual([0, 255, 16]);
    expect(() => secretToBytes("zz", "hex")).toThrow(JwtStudioError);
  });

  it("warns about short HMAC secrets and missing exp", async () => {
    const { warnings } = await signJwt({ alg: "HS256", header: {}, payload: {}, key: "short" });
    const text = warnings.map((w) => formatMessage("en", w)).join(" ");
    expect(text).toMatch(/at least 32 bytes/);
    expect(text).toMatch(/never expires/);
  });

  it.each([
    "RS256",
    "RS384",
    "RS512",
    "PS256",
    "PS384",
    "PS512",
    "ES256",
    "ES384",
    "ES512",
    "EdDSA",
  ] as const)("signs %s with a generated test key pair", async (alg) => {
    const pair = await generateTestKeyPair(alg);
    expect(pair.privateKeyPem).toContain("BEGIN PRIVATE KEY");
    expect(pair.publicKeyPem).toContain("BEGIN PUBLIC KEY");
    const { token } = await signJwt({
      alg,
      header: { kid: "k1" },
      payload: { sub: "x" },
      key: pair.privateKeyPem,
    });
    expect(decodeProtectedHeader(token)).toMatchObject({ alg, kid: "k1" });
    expect(joseDecode(token)).toEqual({ sub: "x" });
  });

  it("rejects alg none, mismatched alg and invalid claims", () => {
    expect(() => validateForSigning("HS256", { alg: "none" }, {})).toThrow(/none/);
    expect(() => validateForSigning("HS256", { alg: "RS256" }, {})).toThrow(/does not match/);
    expect(() => validateForSigning("HS256", {}, { exp: "tomorrow" })).toThrow(/exp/);
    expect(() => validateForSigning("HS256", {}, { aud: [1] })).toThrow(/aud/);
    expect(() => validateForSigning("HS256", { crit: ["x"] }, {})).toThrow(/crit/);
    expect(() => validateForSigning("HS256", { kid: 5 }, {})).toThrow(/kid/);
  });

  it("refuses to use asymmetric key material as an HMAC secret", async () => {
    const pair = await generateTestKeyPair("RS256");
    await expect(
      signJwt({ alg: "HS256", header: {}, payload: {}, key: pair.publicKeyPem }),
    ).rejects.toMatchObject({
      code: "KEY_MISMATCH",
    });
  });

  it("refuses public keys and mismatched key types for asymmetric signing", async () => {
    const rsa = await generateTestKeyPair("RS256");
    const ec = await generateTestKeyPair("ES256");
    await expect(
      signJwt({ alg: "RS256", header: {}, payload: {}, key: rsa.publicKeyPem }),
    ).rejects.toMatchObject({
      code: "KEY_MISMATCH",
    });
    await expect(
      signJwt({ alg: "RS256", header: {}, payload: {}, key: ec.privateKeyPem }),
    ).rejects.toMatchObject({
      code: "KEY_MISMATCH",
    });
    await expect(signJwt({ alg: "RS256", header: {}, payload: {}, key: "" })).rejects.toMatchObject(
      {
        code: "KEY_MISSING",
      },
    );
  });

  it("builds claims from form fields", () => {
    const claims = buildClaims(
      {
        iss: " iss ",
        sub: "u",
        aud: "a, b",
        jti: "id",
        expiresInSec: 3600,
        notBeforeInSec: 0,
        includeIat: true,
      },
      NOW,
    );
    const now = NOW / 1000;
    expect(claims).toEqual({
      iss: "iss",
      sub: "u",
      aud: ["a", "b"],
      iat: now,
      nbf: now,
      exp: now + 3600,
      jti: "id",
    });
    expect(buildClaims({ aud: "single" }, NOW)).toEqual({ aud: "single" });
  });

  it("parses custom claim values", () => {
    expect(parseClaimValue("42")).toBe(42);
    expect(parseClaimValue("true")).toBe(true);
    expect(parseClaimValue('["a"]')).toEqual(["a"]);
    expect(parseClaimValue("hello world")).toBe("hello world");
  });

  it("generates random secrets of the requested size", () => {
    const a = generateTestSecret(48);
    expect(a).toHaveLength(64);
    expect(a).not.toBe(generateTestSecret(48));
  });
});
