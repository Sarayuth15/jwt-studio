"use client";

import { CircleX, Unlock } from "lucide-react";
import { useMemo } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ColoredToken, SegmentLegend } from "@/components/jwt/colored-token";
import { CopyButton } from "@/components/jwt/copy-button";
import { EmptyState } from "@/components/jwt/empty-state";
import { JsonView } from "@/components/jwt/json-view";
import { DecodeIsNotVerifyNotice } from "@/components/jwt/notices";
import { StructureCheckList } from "@/components/jwt/status";
import { OpenInButtons, SaveToHistoryButton } from "@/components/jwt/token-actions";
import { TokenInput } from "@/components/jwt/token-input";
import { decodeJwt, getStructureChecks } from "@/lib/jwt/parse";
import { useWorkspace } from "@/providers/workspace-provider";

export function DecoderView() {
  const { t, tm } = useI18n();
  const { token, setToken } = useWorkspace();
  const result = useMemo(() => (token.trim() ? decodeJwt(token) : null), [token]);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-4">
          <TokenInput value={token} onChange={setToken} invalid={result?.ok === false} autoFocus />
          <DecodeIsNotVerifyNotice />
        </CardContent>
      </Card>

      {!result ? (
        <EmptyState
          icon={Unlock}
          title={t("Paste a JWT to decode it")}
          description={t(
            "Decoding happens instantly as you type, entirely in this browser tab. Try a sample from the “Load sample” menu.",
          )}
        />
      ) : !result.ok ? (
        <Alert variant="destructive" data-testid="decode-error" role="alert">
          <CircleX />
          <AlertTitle>{t("Could not decode this token")}</AlertTitle>
          <AlertDescription>
            <p>{tm(result.error.message)}</p>
            <p className="text-xs">{t("Error code: {code}", { code: result.error.code })}</p>
          </AlertDescription>
        </Alert>
      ) : (
        <DecodedResult decoded={result.token} />
      )}
    </div>
  );
}

function DecodedResult({
  decoded,
}: {
  decoded: Extract<ReturnType<typeof decodeJwt>, { ok: true }>["token"];
}) {
  const { t, tm } = useI18n();
  const checks = getStructureChecks(decoded);
  const alg = typeof decoded.header.alg === "string" ? decoded.header.alg : t("unknown");
  const combined = JSON.stringify({ header: decoded.header, payload: decoded.payload }, null, 2);

  return (
    <div className="flex flex-col gap-6" data-testid="decode-result">
      {decoded.warnings.length > 0 ? (
        <Alert variant="info">
          <AlertDescription>{decoded.warnings.map(tm).join(" ")}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{t("Token structure")}</CardTitle>
          <CardDescription>
            {t(
              "{total} characters · header {header} · payload {payload} · signature {signature} chars ({bytes} bytes)",
              {
                total: decoded.raw.length.toLocaleString("en-US"),
                header: decoded.segments.header.length,
                payload: decoded.segments.payload.length,
                signature: decoded.segments.signature.length,
                bytes: decoded.signatureBytes,
              },
            )}
          </CardDescription>
          <CardAction className="flex flex-wrap gap-2">
            <Badge variant="outline" className="font-mono" data-testid="decoded-alg">
              {alg}
            </Badge>
            <Badge variant="secondary">{t("Not verified")}</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <ColoredToken token={decoded.raw} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentLegend />
            <div className="flex flex-wrap gap-2">
              <CopyButton
                value={combined}
                label={t("Copy decoded JSON")}
                toastLabel={t("Decoded JSON copied")}
              />
              <CopyButton
                value={decoded.raw}
                label={t("Copy token")}
                toastLabel={t("Token copied")}
              />
              <SaveToHistoryButton token={decoded.raw} source="decoder" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="bg-jwt-header size-2.5 rounded-full" aria-hidden />
              {t("Header")}
            </CardTitle>
            <CardDescription>{t("Algorithm & token type")}</CardDescription>
            <CardAction>
              <CopyButton
                value={decoded.headerJson}
                label={t("Copy header")}
                toastLabel={t("Header copied")}
                iconOnly
                variant="ghost"
              />
            </CardAction>
          </CardHeader>
          <CardContent>
            <JsonView
              value={decoded.headerJson}
              label={t("Decoded header JSON")}
              testId="decoded-header"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="bg-jwt-payload size-2.5 rounded-full" aria-hidden />
              {t("Payload")}
            </CardTitle>
            <CardDescription>{t("Claims (unverified)")}</CardDescription>
            <CardAction>
              <CopyButton
                value={decoded.payloadJson}
                label={t("Copy payload")}
                toastLabel={t("Payload copied")}
                iconOnly
                variant="ghost"
              />
            </CardAction>
          </CardHeader>
          <CardContent>
            <JsonView
              value={decoded.payloadJson}
              label={t("Decoded payload JSON")}
              testId="decoded-payload"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-jwt-signature size-2.5 rounded-full" aria-hidden />
            {t("Signature")}
          </CardTitle>
          <CardDescription>
            {t(
              "Raw Base64URL signature. It can only be checked with the correct key on the Verify page.",
            )}
          </CardDescription>
          <CardAction>
            <CopyButton
              value={decoded.segments.signature}
              label={t("Copy signature")}
              toastLabel={t("Signature copied")}
              iconOnly
              variant="ghost"
            />
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p
            className="bg-muted/40 text-jwt-signature token-break rounded-md border p-3 font-mono text-[13px]"
            data-testid="decoded-signature"
          >
            {decoded.segments.signature || t("(empty – unsigned token)")}
          </p>
          <div className="flex flex-wrap gap-2">
            <OpenInButtons token={decoded.raw} targets={["verify", "inspector", "claims"]} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("Structural checks")}</CardTitle>
          <CardDescription>
            {t("Format checks only – not claim validation and not signature verification.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StructureCheckList checks={checks} />
        </CardContent>
      </Card>
    </div>
  );
}
