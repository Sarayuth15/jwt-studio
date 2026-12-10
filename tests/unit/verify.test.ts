import { exportJWK, exportPKCS8, generateKeyPair } from "jose";
import { describe, expect, it } from "vitest";
import {
  SUPPORTED_ALGORITHMS,
  HMAC_ALGORITHMS,
  type AsymmetricAlgorithm,
} from "@/lib/jwt/algorithms";
import { encodeBase64UrlUtf8 } from "@/lib/jwt/base64url";
import { signJwt } from "@/lib/jwt/encode";
import { generateTestKeyPair } from "@/lib/jwt/keys";
import { SAMPLE_SECRET, getSample } from "@/lib/jwt/samples";
import { resolveAlgorithm, verifyJwt, type VerifyJwtInput } from "@/lib/jwt/verify";

const NOW = Date.UTC(2026, 0, 1);
const ASYMMETRIC: AsymmetricAlgorithm[] = [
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
];

const hmac = (token: string, overrides: Partial<VerifyJwtInput> = {}): VerifyJwtInput => ({
  token,
  keyMode: "secret",
  key: SAMPLE_SECRET,
  allowedAlgorithms: [...HMAC_ALGORITHMS],
  claims: { now: NOW },
  ...overrides,
});

describe("HMAC signature verification", () => {
  it("verifies the valid sample", async () => {
    const report = await verifyJwt(hmac(getSample("valid").token));
    expect(report.signature.status).toBe("valid");
    expect(report.claims?.ok).toBe(true);
    expect(report.valid).toBe(true);
    expect(report.algorithm).toBe("HS256");
  });

  it("rejects the tampered sample", async () => {
    const report = await verifyJwt(hmac(getSample("invalid-signature").token));
    expect(report.signature.status).toBe("invalid");
    expect(report.signature.code).toBe("SIGNATURE_INVALID");
    expect(report.valid).toBe(false);
    expect(report.claims).toBeNull();
  });

  it("rejects a wrong secret", async () => {
    const report = await verifyJwt(
      hmac(getSample("valid").token, { key: "another-secret-that-is-long-enough-123456" }),
    );
    expect(report.signature.status).toBe("invalid");
  });

  it("separates a valid signature from expired claims", async () => {
    const report = await verifyJwt(hmac(getSample("expired").token));
    expect(report.signature.status).toBe("valid");
    expect(report.claims?.timeWindow).toBe("expired");
    expect(report.valid).toBe(false);
  });

  it("validates issuer and audience when configured", async () => {
    const report = await verifyJwt(
      hmac(getSample("valid").token, {
        claims: {
          now: NOW,
          expectedIssuer: ["https://other.test"],
          expectedAudience: ["jwt-studio-demo-api"],
        },
      }),
    );
    expect(report.signature.status).toBe("valid");
    expect(report.claims?.results.find((r) => r.claim === "iss")?.status).toBe("invalid");
    expect(report.claims?.results.find((r) => r.claim === "aud")?.status).toBe("valid");
    expect(report.valid).toBe(false);
  });

  it("reports structure errors and skips signature checks for malformed tokens", async () => {
    const report = await verifyJwt(hmac("definitely.not.a-jwt"));
    expect(report.structure.ok).toBe(false);
    expect(report.signature.status).toBe("skipped");
  });
});

describe("algorithm enforcement", () => {
  it("never accepts alg none", async () => {
    const report = await verifyJwt(
      hmac(getSample("alg-none").token, { allowedAlgorithms: [...SUPPORTED_ALGORITHMS, "none"] }),
    );
    expect(report.signature.status).toBe("error");
    expect(report.signature.code).toBe("ALG_NONE");
    expect(() => resolveAlgorithm("NoNe", ["none"], "secret")).toThrow(/none/);
  });

  it("rejects algorithms outside the allow-list", async () => {
    const report = await verifyJwt(
      hmac(getSample("valid").token, { allowedAlgorithms: ["HS512"] }),
    );
    expect(report.signature.code).toBe("ALG_NOT_ALLOWED");
  });

  it("requires a non-empty allow-list", async () => {
    const report = await verifyJwt(hmac(getSample("valid").token, { allowedAlgorithms: [] }));
    expect(report.signature.code).toBe("NO_ALLOWED_ALGORITHMS");
  });

  it("rejects unsupported algorithms", () => {
    expect(() => resolveAlgorithm("HS1", ["HS256"], "secret")).toThrow(/not supported/);
    expect(() => resolveAlgorithm("RSA-OAEP", ["HS256"], "secret")).toThrow(/not supported/);
    expect(() => resolveAlgorithm(undefined, ["HS256"], "secret")).toThrow(/no 'alg'/);
  });

  it("refuses to treat a public key as an HMAC secret (alg confusion)", async () => {
    const pair = await generateTestKeyPair("RS256");
    // Attacker forges an HS256 token "signed" with the public key.
    const { token: forged } = await signJwt({
      alg: "HS256",
      header: {},
      payload: { sub: "admin" },
      key: "placeholder-secret-placeholder-secret",
    });
    const viaPublicMode = await verifyJwt({
      ...hmac(forged),
      keyMode: "public",
      key: pair.publicKeyPem,
      allowedAlgorithms: ["HS256", "RS256"],
    });
    expect(viaPublicMode.signature.code).toBe("KEY_MISMATCH");
    const viaSecretMode = await verifyJwt({
      ...hmac(forged),
      key: pair.publicKeyPem,
      allowedAlgorithms: ["HS256"],
    });
    expect(viaSecretMode.signature.code).toBe("KEY_MISMATCH");
  });

  it("rejects an HMAC secret for asymmetric tokens", async () => {
    const pair = await generateTestKeyPair("ES256");
    const { token } = await signJwt({
      alg: "ES256",
      header: {},
      payload: {},
      key: pair.privateKeyPem,
    });
    const report = await verifyJwt({ ...hmac(token), allowedAlgorithms: ["ES256"] });
    expect(report.signature.code).toBe("KEY_MISMATCH");
  });
});

describe("asymmetric signature verification", () => {
  it.each(ASYMMETRIC)(
    "verifies %s with an SPKI public key and rejects a different key",
    async (alg) => {
      const pair = await generateTestKeyPair(alg);
      const other = await generateTestKeyPair(alg);
      const { token } = await signJwt({
        alg,
        header: { typ: "JWT" },
        payload: { sub: "u", exp: NOW / 1000 + 60 },
        key: pair.privateKeyPem,
      });

      const ok = await verifyJwt({
        token,
        keyMode: "public",
        key: pair.publicKeyPem,
        allowedAlgorithms: [alg],
        claims: { now: NOW },
      });
      expect(ok.signature.status).toBe("valid");
      expect(ok.valid).toBe(true);

      const bad = await verifyJwt({
        token,
        keyMode: "public",
        key: other.publicKeyPem,
        allowedAlgorithms: [alg],
        claims: { now: NOW },
      });
      expect(bad.signature.status).toBe("invalid");
    },
  );

  it("verifies with a public JWK and a JWKS selected by kid", async () => {
    const pair = await generateTestKeyPair("ES384");
    const { token } = await signJwt({
      alg: "ES384",
      header: { kid: "key-2" },
      payload: { sub: "u" },
      key: pair.privateKeyPem,
    });
    const jwk = await verifyJwt({
      token,
      keyMode: "public",
      key: JSON.stringify(pair.publicJwk),
      allowedAlgorithms: ["ES384"],
      claims: { now: NOW },
    });
    expect(jwk.signature.status).toBe("valid");

    const decoy = await generateTestKeyPair("ES384");
    const jwks = JSON.stringify({
      keys: [
        { ...decoy.publicJwk, kid: "key-1" },
        { ...pair.publicJwk, kid: "key-2" },
      ],
    });
    const set = await verifyJwt({
      token,
      keyMode: "public",
      key: jwks,
      allowedAlgorithms: ["ES384"],
      claims: { now: NOW },
    });
    expect(set.signature.status).toBe("valid");
  });

  it("signs with a private JWK", async () => {
    const { privateKey } = await generateKeyPair("PS256", { extractable: true });
    const jwk = await exportJWK(privateKey);
    const { token } = await signJwt({
      alg: "PS256",
      header: {},
      payload: {},
      key: JSON.stringify(jwk),
    });
    expect(token.split(".")).toHaveLength(3);
  });

  it("rejects private keys for verification", async () => {
    const { privateKey } = await generateKeyPair("RS256", { extractable: true });
    const pem = await exportPKCS8(privateKey);
    const pair = await generateTestKeyPair("RS256");
    const { token } = await signJwt({
      alg: "RS256",
      header: {},
      payload: {},
      key: pair.privateKeyPem,
    });
    const report = await verifyJwt({
      token,
      keyMode: "public",
      key: pem,
      allowedAlgorithms: ["RS256"],
      claims: { now: NOW },
    });
    expect(report.signature.code).toBe("KEY_IS_PRIVATE");
    const jwkReport = await verifyJwt({
      token,
      keyMode: "public",
      key: JSON.stringify(await exportJWK(privateKey)),
      allowedAlgorithms: ["RS256"],
      claims: { now: NOW },
    });
    expect(jwkReport.signature.code).toBe("KEY_IS_PRIVATE");
  });

  it("detects key type / algorithm mismatches", async () => {
    const rsa = await generateTestKeyPair("RS256");
    const ec = await generateTestKeyPair("ES256");
    const { token } = await signJwt({
      alg: "RS256",
      header: {},
      payload: {},
      key: rsa.privateKeyPem,
    });
    const report = await verifyJwt({
      token,
      keyMode: "public",
      key: ec.publicKeyPem,
      allowedAlgorithms: ["RS256"],
      claims: { now: NOW },
    });
    expect(report.signature.code).toBe("KEY_MISMATCH");
  });

  it("rejects unsupported PEM formats with a hint", async () => {
    const pair = await generateTestKeyPair("RS256");
    const { token } = await signJwt({
      alg: "RS256",
      header: {},
      payload: {},
      key: pair.privateKeyPem,
    });
    const pkcs1 = "-----BEGIN RSA PUBLIC KEY-----\nMIIB\n-----END RSA PUBLIC KEY-----";
    const report = await verifyJwt({
      token,
      keyMode: "public",
      key: pkcs1,
      allowedAlgorithms: ["RS256"],
      claims: { now: NOW },
    });
    expect(report.signature.code).toBe("KEY_UNSUPPORTED_FORMAT");
  });

  it("detects an RS256 token whose signature segment was swapped", async () => {
    const pair = await generateTestKeyPair("RS256");
    const { token } = await signJwt({
      alg: "RS256",
      header: {},
      payload: { sub: "a" },
      key: pair.privateKeyPem,
    });
    const [h, , s] = token.split(".");
    const tampered = `${h}.${encodeBase64UrlUtf8('{"sub":"admin"}')}.${s}`;
    const report = await verifyJwt({
      token: tampered,
      keyMode: "public",
      key: pair.publicKeyPem,
      allowedAlgorithms: ["RS256"],
      claims: { now: NOW },
    });
    expect(report.signature.status).toBe("invalid");
  });
});
