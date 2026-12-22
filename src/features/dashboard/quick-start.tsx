"use client";

import { useRouter } from "next/navigation";
import { FileSearch, ShieldCheck, Unlock } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TokenInput } from "@/components/jwt/token-input";
import { decodeJwt } from "@/lib/jwt/parse";
import { useWorkspace } from "@/providers/workspace-provider";

export function QuickStart() {
  const { t, tm } = useI18n();
  const router = useRouter();
  const { token, setToken } = useWorkspace();
  const [value, setValue] = useState(token);
  const decoded = value.trim() ? decodeJwt(value) : null;

  const go = (href: string) => {
    setToken(value);
    router.push(href);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Quick start")}</CardTitle>
        <CardDescription>
          {t(
            "Paste a token once – it is shared in memory with every tool until you reload the page.",
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <TokenInput
          value={value}
          onChange={setValue}
          testId="quick-token"
          rows={3}
          invalid={decoded?.ok === false}
        />
        {decoded && !decoded.ok ? (
          <p className="text-destructive text-sm">{tm(decoded.error.message)}</p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => go("/decoder")}
            disabled={!value.trim()}
            data-testid="quick-decode"
          >
            <Unlock />
            {t("Decode")}
          </Button>
          <Button variant="outline" onClick={() => go("/inspector")} disabled={!value.trim()}>
            <FileSearch />
            {t("Inspect")}
          </Button>
          <Button variant="outline" onClick={() => go("/verify")} disabled={!value.trim()}>
            <ShieldCheck />
            {t("Verify")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
