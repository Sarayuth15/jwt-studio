"use client";

import { useRouter } from "next/navigation";
import { Download, ShieldCheck, TriangleAlert } from "lucide-react";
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
import type { HistorySource } from "@/lib/storage/history";
import { downloadText } from "@/lib/utils";
import { useWorkspace, type VerificationHandoff } from "@/providers/workspace-provider";

export interface SignedOutput {
  token: string;
  alg: string;
  warnings: string[];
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
  const router = useRouter();
  const { setVerificationHandoff } = useWorkspace();
  return (
    <Card data-testid="signed-output">
      <CardHeader>
        <CardTitle>Signed token</CardTitle>
        <CardDescription>
          Signed locally with {output.alg} using your key.{" "}
          {output.token.length.toLocaleString("en-US")} characters.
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
          aria-label="Generated token"
        />
        <div className="flex flex-wrap gap-2">
          <CopyButton
            value={output.token}
            label="Copy token"
            toastLabel="Token copied"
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
            Download .txt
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
              Verify with this key
            </Button>
          ) : null}
          <OpenInButtons token={output.token} targets={["decoder", "inspector"]} />
          <SaveToHistoryButton token={output.token} source={source} />
        </div>
        {output.warnings.length > 0 ? (
          <Alert variant="warning" data-testid="sign-warnings">
            <TriangleAlert />
            <AlertTitle>Warnings</AlertTitle>
            <AlertDescription>
              <ul className="list-disc pl-4">
                {output.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        ) : null}
        <p className="text-muted-foreground text-xs">
          Test token only. Do not use for production authentication without proper key management
          and a security review. The downloaded file contains only the token – never the key.
        </p>
      </CardContent>
    </Card>
  );
}
