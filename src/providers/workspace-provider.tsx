"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { KeyMode, SecretEncoding } from "@/types/jwt";

/**
 * In-memory hand-off between tools (e.g. "Open in Verify").
 *
 * This lives only in React state for the current tab. It is never written to
 * localStorage, sessionStorage, IndexedDB, URLs or files, and disappears on reload.
 */
export interface VerificationHandoff {
  token: string;
  keyMode: KeyMode;
  key: string;
  secretEncoding: SecretEncoding;
}

interface WorkspaceContextValue {
  token: string;
  setToken: (token: string) => void;
  /** Pending verification hand-off (token + key) from the Encoder/Generator. */
  verificationHandoff: VerificationHandoff | null;
  setVerificationHandoff: (handoff: VerificationHandoff) => void;
  clearVerificationHandoff: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState("");
  const [verificationHandoff, setHandoff] = useState<VerificationHandoff | null>(null);

  const setVerificationHandoff = useCallback((value: VerificationHandoff) => {
    setHandoff(value);
    setToken(value.token);
  }, []);

  const clearVerificationHandoff = useCallback(() => setHandoff(null), []);

  const value = useMemo(
    () => ({
      token,
      setToken,
      verificationHandoff,
      setVerificationHandoff,
      clearVerificationHandoff,
    }),
    [token, verificationHandoff, setVerificationHandoff, clearVerificationHandoff],
  );
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}
