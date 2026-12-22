"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useI18n } from "./use-i18n";

/** Copy text to the clipboard with toast feedback. Content is never logged. */
export function useCopy() {
  const { t } = useI18n();
  return useCallback(
    async (text: string, label = t("Copied")) => {
      try {
        await navigator.clipboard.writeText(text);
        toast.success(t("{label} to clipboard", { label }));
        return true;
      } catch {
        toast.error(t("Clipboard access was blocked by the browser."));
        return false;
      }
    },
    [t],
  );
}
