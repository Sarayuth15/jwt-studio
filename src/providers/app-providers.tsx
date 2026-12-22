"use client";

import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";
import { LocaleSync } from "@/components/i18n/locale-sync";
import { useI18n } from "@/hooks/use-i18n";
import { WorkspaceProvider } from "./workspace-provider";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  const { t } = useI18n();
  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      richColors
      closeButton
      style={{ fontFamily: "inherit" }}
      duration={3000}
      containerAriaLabel={t("Notifications")}
      toastOptions={{ closeButtonAriaLabel: t("Close notification") }}
    />
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <LocaleSync />
      <WorkspaceProvider>{children}</WorkspaceProvider>
      <ThemedToaster />
    </ThemeProvider>
  );
}
