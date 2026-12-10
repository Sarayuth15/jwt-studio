"use client";

import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/jwt/schemas";
import {
  addHistoryEntry,
  clearHistory,
  disableHistory,
  enableHistory,
  HISTORY_EVENT,
  HISTORY_KEY,
  CONSENT_KEY,
  isHistoryEnabled,
  loadHistory,
  removeHistoryEntry,
  type HistoryEntry,
  type HistorySource,
} from "@/lib/storage/history";
import { loadSettings, saveSettings, SETTINGS_EVENT, SETTINGS_KEY } from "@/lib/storage/settings";
import { randomId } from "@/lib/utils";

function safeStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function subscribeTo(eventName: string, keys: string[]) {
  return (listener: () => void) => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || keys.includes(e.key)) listener();
    };
    window.addEventListener(eventName, listener);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(eventName, listener);
      window.removeEventListener("storage", onStorage);
    };
  };
}

/* -------------------------------- Settings -------------------------------- */

let settingsCache: { raw: string | null; value: Settings } = { raw: null, value: DEFAULT_SETTINGS };

function getSettingsSnapshot(): Settings {
  const storage = safeStorage();
  if (!storage) return DEFAULT_SETTINGS;
  const raw = storage.getItem(SETTINGS_KEY);
  if (raw !== settingsCache.raw) settingsCache = { raw, value: loadSettings(storage) };
  return settingsCache.value;
}

const subscribeSettings = subscribeTo(SETTINGS_EVENT, [SETTINGS_KEY]);

export function useSettings() {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    () => DEFAULT_SETTINGS,
  );
  const update = useCallback((patch: Partial<Settings>) => {
    const storage = safeStorage();
    if (!storage) return;
    saveSettings(storage, patch);
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  }, []);
  return [settings, update] as const;
}

/* --------------------------------- History -------------------------------- */

interface HistoryState {
  enabled: boolean;
  entries: HistoryEntry[];
  ready: boolean;
}

const SERVER_HISTORY: HistoryState = { enabled: false, entries: [], ready: false };
let historyCache: { key: string; value: HistoryState } = { key: "", value: SERVER_HISTORY };

function getHistorySnapshot(): HistoryState {
  const storage = safeStorage();
  if (!storage) return { ...SERVER_HISTORY, ready: true };
  const key = `${storage.getItem(CONSENT_KEY)}|${storage.getItem(HISTORY_KEY)}`;
  if (key !== historyCache.key) {
    historyCache = {
      key,
      value: { enabled: isHistoryEnabled(storage), entries: loadHistory(storage), ready: true },
    };
  }
  return historyCache.value;
}

const subscribeHistory = subscribeTo(HISTORY_EVENT, [HISTORY_KEY, CONSENT_KEY]);

function notifyHistory() {
  window.dispatchEvent(new Event(HISTORY_EVENT));
}

export function useHistory() {
  const state = useSyncExternalStore(subscribeHistory, getHistorySnapshot, () => SERVER_HISTORY);

  const withStorage = useCallback(<T>(fn: (s: Storage) => T): T | undefined => {
    const storage = safeStorage();
    if (!storage) return undefined;
    const result = fn(storage);
    notifyHistory();
    return result;
  }, []);

  return {
    ...state,
    enable: () => withStorage(enableHistory),
    disable: () => withStorage(disableHistory),
    clear: () => withStorage(clearHistory),
    remove: (id: string) => withStorage((s) => removeHistoryEntry(s, id)),
    add: (token: string, source: HistorySource) =>
      withStorage((s) => addHistoryEntry(s, token, source, { now: Date.now(), id: randomId() })),
  };
}
