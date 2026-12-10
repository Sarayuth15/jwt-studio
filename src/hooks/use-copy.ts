"use client";

import { useCallback } from "react";
import { toast } from "sonner";

/** Copy text to the clipboard with toast feedback. Content is never logged. */
export function useCopy() {
  return useCallback(async (text: string, label = "Copied") => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} to clipboard`);
      return true;
    } catch {
      toast.error("Clipboard access was blocked by the browser.");
      return false;
    }
  }, []);
}
