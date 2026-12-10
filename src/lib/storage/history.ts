/**
 * Optional, opt-in token history stored in localStorage.
 *
 * Guarantees:
 * - Disabled by default; requires explicit consent.
 * - Only stores JWT strings plus non-sensitive metadata. The API has no way to
 *   store secrets or keys, and anything that is not a decodable JWT is refused.
 * - Disabling history deletes everything that was saved.
 */
import { z } from "zod";
import { decodeJwt } from "@/lib/jwt/parse";

export const HISTORY_KEY = "jwt-studio:history:v1";
export const CONSENT_KEY = "jwt-studio:history-consent:v1";
export const MAX_HISTORY_ENTRIES = 50;
export const HISTORY_EVENT = "jwt-studio:history-changed";

export type HistorySource =
  "decoder" | "inspector" | "generator" | "encoder" | "verify" | "compare" | "claims";

const entrySchema = z.object({
  id: z.string().min(1).max(64),
  token: z.string().min(1).max(100_000),
  savedAt: z.number(),
  source: z.string().max(32),
  alg: z.string().max(32).nullable(),
  sub: z.string().max(200).nullable(),
  exp: z.number().nullable(),
});

export type HistoryEntry = z.infer<typeof entrySchema>;

/** Minimal Storage interface so the logic is unit-testable. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function isHistoryEnabled(storage: KeyValueStorage): boolean {
  return storage.getItem(CONSENT_KEY) === "granted";
}

export function loadHistory(storage: KeyValueStorage): HistoryEntry[] {
  if (!isHistoryEnabled(storage)) return [];
  const raw = storage.getItem(HISTORY_KEY);
  if (!raw) return [];
  try {
    const parsed = z.array(entrySchema).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function enableHistory(storage: KeyValueStorage): void {
  storage.setItem(CONSENT_KEY, "granted");
}

/** Turn history off AND delete every saved token. */
export function disableHistory(storage: KeyValueStorage): void {
  storage.removeItem(HISTORY_KEY);
  storage.removeItem(CONSENT_KEY);
}

export function clearHistory(storage: KeyValueStorage): void {
  storage.removeItem(HISTORY_KEY);
}

export function removeHistoryEntry(storage: KeyValueStorage, id: string): HistoryEntry[] {
  const next = loadHistory(storage).filter((e) => e.id !== id);
  storage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
}

export type AddHistoryResult =
  | { ok: true; entry: HistoryEntry; entries: HistoryEntry[] }
  | { ok: false; reason: "disabled" | "invalid-token" };

export function addHistoryEntry(
  storage: KeyValueStorage,
  token: string,
  source: HistorySource,
  options: { now: number; id: string },
): AddHistoryResult {
  if (!isHistoryEnabled(storage)) return { ok: false, reason: "disabled" };
  const decoded = decodeJwt(token);
  if (!decoded.ok) return { ok: false, reason: "invalid-token" };

  const { header, payload, raw } = decoded.token;
  const entry: HistoryEntry = {
    id: options.id,
    token: raw,
    savedAt: options.now,
    source,
    alg: typeof header.alg === "string" ? header.alg.slice(0, 32) : null,
    sub: typeof payload.sub === "string" ? payload.sub.slice(0, 200) : null,
    exp: typeof payload.exp === "number" && Number.isFinite(payload.exp) ? payload.exp : null,
  };
  const existing = loadHistory(storage).filter((e) => e.token !== raw);
  const entries = [entry, ...existing].slice(0, MAX_HISTORY_ENTRIES);
  storage.setItem(HISTORY_KEY, JSON.stringify(entries));
  return { ok: true, entry, entries };
}
