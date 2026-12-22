import type { Metadata, Viewport } from "next";
import { T } from "@/components/i18n/t";
import { LOCALE_SCRIPT } from "@/lib/i18n/locale";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "JWT Studio – Professional JWT Developer Toolkit",
    template: "%s · JWT Studio",
  },
  description:
    "Decode, inspect, sign, verify, validate and compare JSON Web Tokens. Everything runs locally in your browser.",
  applicationName: "JWT Studio",
  referrer: "no-referrer",
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfd" },
    { media: "(prefers-color-scheme: dark)", color: "#16171d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script>{LOCALE_SCRIPT}</script>
      </head>
      <body className="min-h-dvh">
        <a
          href="#main-content"
          className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-3 focus:py-2"
        >
          <T id="Skip to content" />
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
