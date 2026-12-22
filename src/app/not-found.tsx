import Link from "next/link";
import { LocaleReady } from "@/components/i18n/locale-sync";
import { T } from "@/components/i18n/t";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <LocaleReady />
      <p className="text-muted-foreground font-mono text-sm">404</p>
      <h1 className="text-2xl font-semibold">
        <T id="This page could not be found" />
      </h1>
      <p className="text-muted-foreground max-w-md text-sm">
        <T id="The token you are looking for might be in another segment." />
      </p>
      <Button asChild>
        <Link href="/dashboard">
          <T id="Back to the dashboard" />
        </Link>
      </Button>
    </main>
  );
}
