#!/usr/bin/env node
/**
 * Regenerates the sample JWTs shipped with JWT Studio.
 *
 *   npm run samples:generate
 *
 * All samples are HS256 tokens signed with a PUBLIC, TEST-ONLY secret and contain
 * fictional data. Timestamps are fixed so the output is deterministic.
 */
import { CompactSign } from "jose";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export const SAMPLE_SECRET = "jwt-studio-public-test-secret-NOT-for-production-use";
const key = new TextEncoder().encode(SAMPLE_SECRET);

const ISSUED = 1735689600; // 2025-01-01T00:00:00Z
const FAR_FUTURE = 4102444800; // 2100-01-01T00:00:00Z
const EXPIRED = 1735693200; // 2025-01-01T01:00:00Z

const header = { alg: "HS256", typ: "JWT", kid: "jwt-studio-sample-hs256" };

const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

async function sign(payload, h = header) {
  return new CompactSign(new TextEncoder().encode(JSON.stringify(payload)))
    .setProtectedHeader(h)
    .sign(key);
}

const basePayload = {
  iss: "https://auth.jwt-studio.test",
  sub: "user_1001",
  aud: "jwt-studio-demo-api",
  iat: ISSUED,
  nbf: ISSUED,
  exp: FAR_FUTURE,
  jti: "sample-valid-0001",
  name: "Ada Example",
  scope: "profile:read orders:read",
};

const valid = await sign(basePayload);

const expired = await sign({
  ...basePayload,
  exp: EXPIRED,
  jti: "sample-expired-0002",
});

const custom = await sign({
  iss: "https://auth.jwt-studio.test",
  sub: "user_2002",
  aud: ["jwt-studio-demo-api", "jwt-studio-reports"],
  iat: ISSUED,
  exp: FAR_FUTURE,
  jti: "sample-custom-0003",
  email: "grace@example.test",
  email_verified: true,
  roles: ["editor", "billing:viewer"],
  tenant: { id: "tenant_42", name: "Example Labs", plan: "team" },
  feature_flags: { newDashboard: true, betaExports: false },
});

// Sign one payload, then swap in a tampered payload: the signature no longer matches.
const original = await sign({ ...basePayload, jti: "sample-tampered-0004", role: "user" });
const [h, , s] = original.split(".");
const invalidSignature = `${h}.${b64url({ ...basePayload, jti: "sample-tampered-0004", role: "admin" })}.${s}`;

const minimal = await sign(
  { sub: "user_3003", name: "Minimal Example" },
  { alg: "HS256", typ: "JWT" },
);

const unsecured = `${b64url({ alg: "none", typ: "JWT" })}.${b64url({ sub: "user_4004", role: "admin" })}.`;

const samples = [
  {
    id: "valid",
    title: "Valid test JWT",
    description: "HS256, all registered claims, expires in 2100. Verifies with the sample secret.",
    token: valid,
    expected: { signature: "valid", claims: "valid" },
  },
  {
    id: "expired",
    title: "Expired test JWT",
    description: "Correct signature, but 'exp' is 2025-01-01 01:00 UTC.",
    token: expired,
    expected: { signature: "valid", claims: "expired" },
  },
  {
    id: "custom-claims",
    title: "JWT with custom claims",
    description: "Multiple audiences plus roles, tenant object and feature flags.",
    token: custom,
    expected: { signature: "valid", claims: "valid" },
  },
  {
    id: "invalid-signature",
    title: "JWT with invalid signature",
    description:
      "Payload was changed from role 'user' to 'admin' after signing. Decodes fine, fails verification.",
    token: invalidSignature,
    expected: { signature: "invalid", claims: "valid" },
  },
  {
    id: "missing-claims",
    title: "JWT with missing optional claims",
    description: "Only 'sub' and a custom claim – no exp, iat, iss, aud or jti.",
    token: minimal,
    expected: { signature: "valid", claims: "missing-optional" },
  },
  {
    id: "alg-none",
    title: "Unsecured JWT (alg: none)",
    description: "No signature at all. Shown for learning – verification always rejects it.",
    token: unsecured,
    expected: { signature: "rejected", claims: "n/a" },
  },
];

const data = {
  notice:
    "TEST DATA ONLY. Fictional identities. The secret below is public and must never be used in production.",
  secret: SAMPLE_SECRET,
  secretEncoding: "utf8",
  algorithm: "HS256",
  samples,
};

const json = `${JSON.stringify(data, null, 2)}\n`;
for (const file of ["src/lib/jwt/samples.data.json", "samples/sample-tokens.json"]) {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), json);
  console.log(`[samples] wrote ${file}`);
}
