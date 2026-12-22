import { describe, expect, it } from "vitest";
import {
  getMissingImportantClaims,
  getTimeWindow,
  parseList,
  validateClaims,
} from "@/lib/jwt/claims";
import { inspectToken } from "@/lib/jwt/inspect";
import { decodeJwt } from "@/lib/jwt/parse";
import { getSample, SAMPLE_AUDIENCE, SAMPLE_ISSUER } from "@/lib/jwt/samples";
import { formatRelative } from "@/lib/i18n/translate";
import { formatDuration, formatUtc, isNumericDate } from "@/lib/jwt/time";

const NOW = Date.UTC(2026, 0, 1, 0, 0, 0); // 2026-01-01T00:00:00Z
const nowSec = NOW / 1000;
const status = (report: ReturnType<typeof validateClaims>, claim: string) =>
  report.results.find((r) => r.claim === claim)?.status;

describe("time helpers", () => {
  it("formats UTC and durations", () => {
    expect(formatUtc(0)).toBe("1970-01-01 00:00:00 UTC");
    expect(formatUtc(1735689600)).toBe("2025-01-01 00:00:00 UTC");
    expect(formatDuration(0)).toBe("0s");
    expect(formatDuration(59)).toBe("59s");
    expect(formatDuration(3661)).toBe("1h 1m 1s");
    expect(formatDuration(-90061)).toBe("1d 1h 1m");
    expect(formatRelative(nowSec + 120, nowSec)).toBe("in 2m");
    expect(formatRelative(nowSec - 30, nowSec)).toBe("30s ago");
    expect(formatRelative(nowSec, nowSec)).toBe("now");
  });

  it("validates NumericDate values", () => {
    expect(isNumericDate(1)).toBe(true);
    expect(isNumericDate(1.5)).toBe(true);
    expect(isNumericDate("1")).toBe(false);
    expect(isNumericDate(-1)).toBe(false);
    expect(isNumericDate(Number.NaN)).toBe(false);
    expect(formatUtc(1e20)).toBe("Out of range");
  });
});

describe("expiration calculation", () => {
  it("detects expired, active, not-yet-valid and no-expiry windows", () => {
    expect(getTimeWindow({ exp: nowSec - 1 }, NOW)).toBe("expired");
    expect(getTimeWindow({ exp: nowSec }, NOW)).toBe("expired");
    expect(getTimeWindow({ exp: nowSec + 1 }, NOW)).toBe("active");
    expect(getTimeWindow({ nbf: nowSec + 60, exp: nowSec + 120 }, NOW)).toBe("not-yet-valid");
    expect(getTimeWindow({}, NOW)).toBe("no-expiry");
    expect(getTimeWindow({ exp: "tomorrow" }, NOW)).toBe("unknown");
  });

  it("honours clock tolerance", () => {
    expect(getTimeWindow({ exp: nowSec - 10 }, NOW, 30)).toBe("active");
    expect(getTimeWindow({ nbf: nowSec + 10 }, NOW, 30)).toBe("no-expiry");
  });

  it("computes the expiry countdown in the inspector", () => {
    const decoded = decodeJwt(getSample("valid").token);
    if (!decoded.ok) throw new Error("expected ok");
    const inspection = inspectToken(decoded.token, NOW);
    expect(inspection.timeWindow).toBe("active");
    expect(inspection.secondsUntilExpiry).toBe(4102444800 - nowSec);
    expect(inspection.lifetimeSec).toBe(4102444800 - 1735689600);
    expect(inspection.times.find((t) => t.claim === "exp")?.utc).toBe("2100-01-01 00:00:00 UTC");
    expect(inspection.algorithm.info?.family).toBe("HMAC");
    expect(inspection.customClaims).toEqual(["name", "scope"]);
  });
});

describe("validateClaims", () => {
  it("accepts the valid sample with expected issuer and audience", () => {
    const decoded = decodeJwt(getSample("valid").token);
    if (!decoded.ok) throw new Error("expected ok");
    const report = validateClaims(decoded.token.payload, {
      now: NOW,
      expectedIssuer: [SAMPLE_ISSUER],
      expectedAudience: [SAMPLE_AUDIENCE],
    });
    expect(report.ok).toBe(true);
    expect(status(report, "iss")).toBe("valid");
    expect(status(report, "aud")).toBe("valid");
    expect(status(report, "exp")).toBe("valid");
    expect(report.counts.invalid).toBe(0);
  });

  it("rejects the expired sample", () => {
    const decoded = decodeJwt(getSample("expired").token);
    if (!decoded.ok) throw new Error("expected ok");
    const report = validateClaims(decoded.token.payload, { now: NOW });
    expect(report.ok).toBe(false);
    expect(report.timeWindow).toBe("expired");
    expect(status(report, "exp")).toBe("invalid");
    expect(report.secondsUntilExpiry).toBeLessThan(0);
  });

  it("treats missing optional claims as 'missing', not as failures", () => {
    const decoded = decodeJwt(getSample("missing-claims").token);
    if (!decoded.ok) throw new Error("expected ok");
    const report = validateClaims(decoded.token.payload, { now: NOW });
    expect(report.ok).toBe(true);
    expect(report.counts.missing).toBe(6);
    expect(getMissingImportantClaims(decoded.token.payload)).toEqual(["exp", "iat", "iss", "aud"]);
  });

  it("fails missing claims that are explicitly required", () => {
    const report = validateClaims({ sub: "x" }, { now: NOW, requiredClaims: ["exp", "jti"] });
    expect(report.ok).toBe(false);
    expect(status(report, "exp")).toBe("invalid");
    expect(status(report, "jti")).toBe("invalid");
  });

  it("checks issuer, audience arrays and subject", () => {
    const payload = { iss: "https://a.test", aud: ["svc-1", "svc-2"], sub: "u1" };
    expect(
      status(validateClaims(payload, { now: NOW, expectedIssuer: ["https://b.test"] }), "iss"),
    ).toBe("invalid");
    expect(status(validateClaims(payload, { now: NOW }), "iss")).toBe("not-checked");
    expect(status(validateClaims(payload, { now: NOW, expectedAudience: ["svc-2"] }), "aud")).toBe(
      "valid",
    );
    expect(status(validateClaims(payload, { now: NOW, expectedAudience: ["svc-3"] }), "aud")).toBe(
      "invalid",
    );
    expect(status(validateClaims(payload, { now: NOW, expectedSubject: "u2" }), "sub")).toBe(
      "invalid",
    );
    expect(status(validateClaims({}, { now: NOW, expectedAudience: ["svc"] }), "aud")).toBe(
      "invalid",
    );
  });

  it("rejects wrongly typed claims", () => {
    const report = validateClaims(
      { exp: "soon", nbf: true, iat: "x", iss: 1, aud: [1], sub: {}, jti: 5 },
      { now: NOW },
    );
    expect(report.ok).toBe(false);
    expect(report.counts.invalid).toBe(7);
  });

  it("handles nbf and future iat", () => {
    expect(status(validateClaims({ nbf: nowSec + 600 }, { now: NOW }), "nbf")).toBe("invalid");
    expect(status(validateClaims({ nbf: nowSec - 600 }, { now: NOW }), "nbf")).toBe("valid");
    expect(status(validateClaims({ iat: nowSec + 600 }, { now: NOW }), "iat")).toBe("warning");
    expect(
      status(validateClaims({ iat: nowSec - 7200 }, { now: NOW, maxTokenAgeSec: 3600 }), "iat"),
    ).toBe("invalid");
  });

  it("parses comma/newline lists", () => {
    expect(parseList(" a, b\nc ,, ")).toEqual(["a", "b", "c"]);
    expect(parseList("")).toEqual([]);
  });
});
