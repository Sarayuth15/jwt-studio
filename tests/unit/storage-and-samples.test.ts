import { describe, expect, it } from "vitest";
import { HMAC_ALGORITHMS } from "@/lib/jwt/algorithms";
import { SAMPLE_SECRET, SAMPLE_TOKENS } from "@/lib/jwt/samples";
import { verifyJwt } from "@/lib/jwt/verify";
import {
  addHistoryEntry,
  clearHistory,
  disableHistory,
  enableHistory,
  HISTORY_KEY,
  isHistoryEnabled,
  loadHistory,
  MAX_HISTORY_ENTRIES,
  removeHistoryEntry,
  type KeyValueStorage,
} from "@/lib/storage/history";
import { loadSettings, saveSettings, SETTINGS_KEY } from "@/lib/storage/settings";

function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const token = SAMPLE_TOKENS[0]!.token;

describe("token history", () => {
  it("is disabled by default and refuses to save without consent", () => {
    const storage = memoryStorage();
    expect(isHistoryEnabled(storage)).toBe(false);
    expect(addHistoryEntry(storage, token, "decoder", { now: 1, id: "1" })).toEqual({
      ok: false,
      reason: "disabled",
    });
    expect(storage.data.has(HISTORY_KEY)).toBe(false);
  });

  it("saves, de-duplicates, deletes one and clears all", () => {
    const storage = memoryStorage();
    enableHistory(storage);
    addHistoryEntry(storage, token, "decoder", { now: 1, id: "1" });
    addHistoryEntry(storage, SAMPLE_TOKENS[1]!.token, "decoder", { now: 2, id: "2" });
    addHistoryEntry(storage, token, "generator", { now: 3, id: "3" });
    const entries = loadHistory(storage);
    expect(entries.map((e) => e.id)).toEqual(["3", "2"]);
    expect(entries[0]).toMatchObject({ alg: "HS256", sub: "user_1001", source: "generator" });

    expect(removeHistoryEntry(storage, "3").map((e) => e.id)).toEqual(["2"]);
    clearHistory(storage);
    expect(loadHistory(storage)).toEqual([]);
    expect(isHistoryEnabled(storage)).toBe(true);
  });

  it("only stores decodable JWTs (never secrets or arbitrary text)", () => {
    const storage = memoryStorage();
    enableHistory(storage);
    expect(addHistoryEntry(storage, SAMPLE_SECRET, "decoder", { now: 1, id: "x" })).toEqual({
      ok: false,
      reason: "invalid-token",
    });
    expect(
      addHistoryEntry(storage, "-----BEGIN PRIVATE KEY-----", "decoder", { now: 1, id: "y" }).ok,
    ).toBe(false);
    const stored = JSON.stringify([...storage.data.values()]);
    expect(stored).not.toContain(SAMPLE_SECRET);
  });

  it("caps the number of entries", () => {
    const storage = memoryStorage();
    enableHistory(storage);
    for (let i = 0; i < MAX_HISTORY_ENTRIES + 5; i++) {
      const [h, p] = token.split(".");
      addHistoryEntry(
        storage,
        `${h}.${p}.${"A".repeat(40)}${String(i).padStart(3, "0")}`,
        "decoder",
        { now: i, id: String(i) },
      );
    }
    expect(loadHistory(storage)).toHaveLength(MAX_HISTORY_ENTRIES);
  });

  it("disabling deletes saved tokens and consent", () => {
    const storage = memoryStorage();
    enableHistory(storage);
    addHistoryEntry(storage, token, "decoder", { now: 1, id: "1" });
    disableHistory(storage);
    expect(storage.data.size).toBe(0);
    expect(loadHistory(storage)).toEqual([]);
  });

  it("ignores corrupted storage", () => {
    const storage = memoryStorage();
    enableHistory(storage);
    storage.setItem(HISTORY_KEY, "{not json");
    expect(loadHistory(storage)).toEqual([]);
    storage.setItem(HISTORY_KEY, JSON.stringify([{ id: 1 }]));
    expect(loadHistory(storage)).toEqual([]);
  });
});

describe("settings", () => {
  it("falls back to defaults and sanitises invalid values", () => {
    const storage = memoryStorage();
    expect(loadSettings(storage).clockToleranceSec).toBe(0);
    storage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ clockToleranceSec: -5, defaultAllowedAlgorithms: ["none", "HS256"] }),
    );
    const settings = loadSettings(storage);
    expect(settings.clockToleranceSec).toBe(0);
    expect(settings.defaultAllowedAlgorithms).toEqual([]);
    expect(saveSettings(storage, { clockToleranceSec: 30 }).clockToleranceSec).toBe(30);
  });
});

describe("sample tokens", () => {
  const NOW = Date.UTC(2026, 0, 1);
  it.each(SAMPLE_TOKENS.map((s) => [s.id, s] as const))(
    "%s behaves as documented",
    async (_id, sample) => {
      const report = await verifyJwt({
        token: sample.token,
        keyMode: "secret",
        key: SAMPLE_SECRET,
        allowedAlgorithms: [...HMAC_ALGORITHMS],
        claims: { now: NOW },
      });
      switch (sample.expected.signature) {
        case "valid":
          expect(report.signature.status).toBe("valid");
          break;
        case "invalid":
          expect(report.signature.status).toBe("invalid");
          break;
        case "rejected":
          expect(report.signature.code).toBe("ALG_NONE");
          break;
      }
      if (sample.expected.claims === "expired") expect(report.claims?.timeWindow).toBe("expired");
      if (sample.expected.claims === "valid" && report.claims) expect(report.claims.ok).toBe(true);
    },
  );

  it("contain only fictional, test-only data", () => {
    for (const s of SAMPLE_TOKENS) {
      const payload = JSON.parse(Buffer.from(s.token.split(".")[1]!, "base64url").toString());
      const json = JSON.stringify(payload);
      expect(json).not.toMatch(/@(gmail|yahoo|outlook)\./);
      if (payload.iss) expect(payload.iss).toMatch(/\.test$/);
    }
    expect(SAMPLE_SECRET).toMatch(/NOT-for-production/);
  });
});
