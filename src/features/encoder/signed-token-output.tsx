"use client";

import { useRouter } from "next/navigation";
import { Download, ShieldCheck, TriangleAlert } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ColoredToken } from "@/components/jwt/colored-token";
import { CopyButton } from "@/components/jwt/copy-button";
import { OpenInButtons, SaveToHistoryButton } from "@/components/jwt/token-actions";
import type { Message } from "@/lib/i18n/message";
import type { HistorySource } from "@/lib/storage/history";
import { downloadText } from "@/lib/utils";
import { useWorkspace, type VerificationHandoff } from "@/providers/workspace-provider";

export interface SignedOutput {
  token: string;
  alg: string;
  warnings: Message[];
  /** Key material to verify with (HMAC secret or public key), kept in memory only. */
  verification: Omit<VerificationHandoff, "token"> | null;
}

export function SignedTokenOutput({
  output,
  source,
}: {
  output: SignedOutput;
  source: HistorySource;
}) {
  const { t, tm } = useI18n();
  const router = useRouter();
  const { setVerificationHandoff } = useWorkspace();
  return (
    <Card data-testid="signed-output">
      <CardHeader>
        <CardTitle>{t("Signed token")}</CardTitle>
        <CardDescription>
          {t("Signed locally with {alg} using your key. {length} characters.", {
            alg: output.alg,
            length: output.token.length.toLocaleString("en-US"),
          })}
        </CardDescription>
        <CardAction>
          <Badge variant="outline" className="font-mono">
            {output.alg}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ColoredToken token={output.token} />
        <textarea
          readOnly
          value={output.token}
          className="sr-only"
          data-testid="generated-token"
          aria-label={t("Generated token")}
        />
        <div className="flex flex-wrap gap-2">
          <CopyButton
            value={output.token}
            label={t("Copy token")}
            toastLabel={t("Token copied")}
            variant="default"
          />
          <Button
            variant="outline"
            size="sm"
            data-testid="download-token"
            onClick={() =>
              downloadText(`jwt-${output.alg.toLowerCase()}-test-token.txt`, `${output.token}\n`)
            }
          >
            <Download />
            {t("Download .txt")}
          </Button>
          {output.verification ? (
            <Button
              variant="outline"
              size="sm"
              data-testid="open-in-verify"
              onClick={() => {
                setVerificationHandoff({ token: output.token, ...output.verification! });
                router.push("/verify");
              }}
            >
              <ShieldCheck />
              {t("Verify with this key")}
            </Button>
          ) : null}
          <OpenInButtons token={output.token} targets={["decoder", "inspector"]} />
          <SaveToHistoryButton token={output.token} source={source} />
        </div>
        {output.warnings.length > 0 ? (
          <Alert variant="warning" data-testid="sign-warnings">
            <TriangleAlert />
            <AlertTitle>{t("Warnings")}</AlertTitle>
            <AlertDescription>
              <ul className="list-disc pl-4">
                {output.warnings.map((w) => (
                  <li key={w.id}>{tm(w)}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        ) : null}
        <p className="text-muted-foreground text-xs">
          {t(
            "Test token only. Do not use for production authentication without proper key management and a security review. The downloaded file contains only the token – never the key.",
          )}
        </p>
      </CardContent>
    </Card>
  );
}
