"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Lock, ShieldCheck } from "lucide-react";
import { LocaleReady } from "@/components/i18n/locale-sync";
import { T } from "@/components/i18n/t";
import { useI18n } from "@/hooks/use-i18n";
import { Brand } from "@/components/layout/brand";
import { PrivacyNotice } from "@/components/layout/privacy-notice";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { TOOL_ITEMS } from "@/lib/navigation";

const SAMPLE_PARTS = [
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
  "eyJzdWIiOiJ1c2VyXzEwMDEiLCJuYW1lIjoiQWRhIEV4YW1wbGUifQ",
  "q1Yx…signature",
];

export default function LandingPage() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-dvh flex-col">
      <LocaleReady />
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <nav aria-label={t("Primary")} className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/learn">{t("Learn")}</Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/about">{t("About")}</Link>
            </Button>
            <LanguageToggle />
            <ThemeToggle />
            <Button asChild size="sm">
              <Link href="/dashboard">{t("Open Studio")}</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div className="flex flex-col gap-6">
            <p className="text-muted-foreground flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs">
              <Lock className="text-success size-3.5" aria-hidden />
              {t("100% client-side · no backend · no tracking")}
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              <T id="The professional toolkit for <accent>JSON Web Tokens</accent>" />
            </h1>
            <p className="text-muted-foreground max-w-xl text-lg">
              {t(
                "Decode, inspect, sign, verify, validate and compare JWTs with real cryptography (HS, RS, PS, ES and EdDSA) – with security guardrails that keep decoding, claim validation and signature verification clearly apart.",
              )}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/dashboard" data-testid="cta-dashboard">
                  {t("Open the dashboard")}
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/learn">
                  <BookOpen />
                  {t("Learn how JWTs work")}
                </Link>
              </Button>
            </div>
            <PrivacyNotice className="max-w-xl" />
          </div>

          <div
            className="bg-card flex flex-col gap-3 rounded-xl border p-5 shadow-xs"
            aria-label={t("Example token anatomy")}
          >
            <p className="text-sm font-medium">{t("Anatomy of a JWT")}</p>
            <p className="bg-muted/50 token-break rounded-md p-3 font-mono text-[13px] leading-relaxed">
              <span className="text-jwt-header">{SAMPLE_PARTS[0]}</span>.
              <span className="text-jwt-payload">{SAMPLE_PARTS[1]}</span>.
              <span className="text-jwt-signature">{SAMPLE_PARTS[2]}</span>
            </p>
            <dl className="grid gap-2 text-sm">
              {(
                [
                  ["Header", "bg-jwt-header", "Algorithm and token type"],
                  ["Payload", "bg-jwt-payload", "Claims – readable by anyone"],
                  ["Signature", "bg-jwt-signature", "Proof of integrity – needs a key to check"],
                ] as const
              ).map(([title, color, detail]) => (
                <div key={title} className="flex items-center gap-2">
                  <span className={`size-2.5 rounded-full ${color}`} aria-hidden />
                  <dt className="font-medium">{t(title)}</dt>
                  <dd className="text-muted-foreground">– {t(detail)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="bg-muted/30 border-t">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <h2 className="mb-6 text-2xl font-semibold tracking-tight">
              {t("Everything you need to work with JWTs")}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TOOL_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="bg-card hover:border-primary/50 flex h-full gap-3 rounded-lg border p-4 transition-colors"
                    >
                      <Icon className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
                      <span>
                        <span className="block font-medium">{t(item.label)}</span>
                        <span className="text-muted-foreground text-sm">{t(item.description)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-3">
          {(
            [
              [
                "Local by design",
                "Tokens, secrets and keys never leave your browser. A strict Content-Security-Policy blocks network requests to other origins.",
              ],
              [
                "Safe verification",
                "Explicit algorithm allow-lists, alg:none always rejected, and a public key can never be used as an HMAC secret.",
              ],
              [
                "Honest results",
                "Decoding, claim validation and signature verification are shown as separate steps – never conflated.",
              ],
            ] as const
          ).map(([title, body]) => (
            <div key={title} className="flex flex-col gap-2">
              <ShieldCheck className="text-primary size-5" aria-hidden />
              <h3 className="font-semibold">{t(title)}</h3>
              <p className="text-muted-foreground text-sm">{t(body)}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs sm:flex-row sm:justify-between sm:px-6">
          <span>{t("JWT Studio – for development and testing.")}</span>
          <span>
            <Link href="/about" className="hover:text-foreground">
              {t("About & privacy")}
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
