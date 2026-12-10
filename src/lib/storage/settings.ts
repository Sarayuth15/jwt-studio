/**
 * Non-sensitive UI preferences in localStorage. Never contains tokens, secrets
 * or keys (the schema has no field that could hold them).
 */
import { DEFAULT_SETTINGS, settingsSchema, type Settings } from "@/lib/jwt/schemas";
import type { KeyValueStorage } from "./history";

export const SETTINGS_KEY = "jwt-studio:settings:v1";
export const SETTINGS_EVENT = "jwt-studio:settings-changed";

export function loadSettings(storage: KeyValueStorage): Settings {
  const raw = storage.getItem(SETTINGS_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const parsed = settingsSchema.safeParse({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
    return parsed.success ? parsed.data : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(storage: KeyValueStorage, settings: Partial<Settings>): Settings {
  const next = settingsSchema.parse({ ...loadSettings(storage), ...settings });
  storage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}

export function resetSettings(storage: KeyValueStorage): void {
  storage.removeItem(SETTINGS_KEY);
}

/** Remove every key JWT Studio has written (settings, history, consent, theme). */
export function clearAllLocalData(storage: Storage): void {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && (key.startsWith("jwt-studio:") || key === "theme")) keys.push(key);
  }
  keys.forEach((k) => storage.removeItem(k));
}
