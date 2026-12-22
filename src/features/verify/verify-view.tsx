"use client";

import {
  CircleCheck,
  CircleX,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  ShieldX,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AllowedAlgorithms } from "@/components/jwt/algorithm-select";
import { ClaimsTable } from "@/components/jwt/claims-table";
import { PemInput, SecretInput } from "@/components/jwt/key-input";
import {
  ProductionSecretWarning,
  SignatureIsNotAuthorizationNotice,
} from "@/components/jwt/notices";
import { StepHeading } from "@/components/jwt/status";
import { TokenInput } from "@/components/jwt/token-input";
import { useSettings } from "@/hooks/use-local-data";
import {
  HMAC_ALGORITHMS,
  SUPPORTED_ALGORITHMS,
  isHmacAlgorithm,
  type SupportedAlgorithm,
} from "@/lib/jwt/algorithms";
import { parseList } from "@/lib/jwt/claims";
import { msg } from "@/lib/i18n/message";
import { toSafeMessage } from "@/lib/jwt/errors";
import { decodeJwt } from "@/lib/jwt/parse";
import { SAMPLE_SECRET } from "@/lib/jwt/samples";
import { verifyJwt, type VerifyJwtReport } from "@/lib/jwt/verify";
import { useWorkspace } from "@/providers/workspace-provider";
import type { KeyMode, SecretEncoding } from "@/types/jwt";

const ASYMMETRIC = SUPPORTED_ALGORITHMS.filter((a) => !isHmacAlgorithm(a));

function familyFor(mode: KeyMode): readonly SupportedAlgorithm[] {
  return mode === "secret" ? HMAC_ALGORITHMS : ASYMMETRIC;
}

export function VerifyView() {
  const { t, tm } = useI18n();
  const { token, setToken, verificationHandoff, clearVerificationHandoff } = useWorkspace();
  const [settings] = useSettings();

  const defaultsFor = (mode: KeyMode) => {
    const family = familyFor(mode);
    const preferred = settings.defaultAllowedAlgorithms.filter((a) => family.includes(a));
    return preferred.length ? preferred : [...family];
  };

  const [keyMode, setKeyMode] = useState<KeyMode>(verificationHandoff?.keyMode ?? "secret");
  const [secret, setSecret] = useState(
    verificationHandoff?.keyMode === "secret" ? verificationHandoff.key : "",
  );
  const [encoding, setEncoding] = useState<SecretEncoding>(
    verificationHandoff?.secretEncoding ?? "utf8",
  );
  const [publicKey, setPublicKey] = useState(
    verificationHandoff?.keyMode === "public" ? verificationHandoff.key : "",
  );
  const [allowed, setAllowed] = useState<SupportedAlgorithm[]>(() =>
    defaultsFor(verificationHandoff?.keyMode ?? "secret"),
  );
  const [issuer, setIssuer] = useState("");
  const [audience, setAudience] = useState("");
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<VerifyJwtReport | null>(null);
  const ids = { iss: useId(), aud: useId() };

  // The hand-off has been copied into local state; drop it from the shared store.
  useEffect(() => {
    if (verificationHandoff) clearVerificationHandoff();
  }, [verificationHandoff, clearVerificationHandoff]);

  const decoded = useMemo(() => (token.trim() ? decodeJwt(token) : null), [token]);
  const detectedAlg =
    decoded?.ok && typeof decoded.token.header.alg === "string" ? decoded.token.header.alg : null;

  const changeMode = (mode: KeyMode) => {
    setKeyMode(mode);
    setAllowed(defaultsFor(mode));
    setReport(null);
  };

  const run = async () => {
    setBusy(true);
    setReport(null);
    try {
      const result = await verifyJwt({
        token,
        keyMode,
        key: keyMode === "secret" ? secret : publicKey,
        secretEncoding: encoding,
        allowedAlgorithms: allowed,
        claims: {
          now: Date.now(),
          clockToleranceSec: settings.clockToleranceSec,
          expectedIssuer: parseList(issuer),
          expectedAudience: parseList(audience),
        },
      });
      setReport(result);
    } catch (error) {
      toast.error(tm(toSafeMessage(error, msg("Verification failed unexpectedly."))));
    } finally {
      setBusy(false);
    }
  };

  const keyMissing = keyMode === "secret" ? !secret : !publicKey.trim();

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("Token")}</CardTitle>
            <CardDescription>
              {t("Detected algorithm:")}{" "}
              <Badge variant="outline" className="font-mono" data-testid="detected-alg">
                {detectedAlg ?? "—"}
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <TokenInput
              value={token}
              onChange={(v) => {
                setToken(v);
                setReport(null);
              }}
              invalid={decoded?.ok === false}
              rows={6}
              onSample={() => {
                changeMode("secret");
                setSecret(SAMPLE_SECRET);
                setEncoding("utf8");
                toast.info(t("Loaded the public sample test secret for this sample token."));
              }}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={ids.iss}>{t("Expected issuer (optional)")}</Label>
                <Input
                  id={ids.iss}
                  value={issuer}
                  onChange={(e) => setIssuer(e.target.value)}
                  placeholder="https://issuer.example"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={ids.aud}>{t("Expected audience (optional)")}</Label>
                <Input
                  id={ids.aud}
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="my-api"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Key")}</CardTitle>
            <CardDescription>
              {t("The key type decides which algorithm family can be accepted.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Tabs value={keyMode} onValueChange={(v) => changeMode(v as KeyMode)}>
              <TabsList className="w-full">
                <TabsTrigger value="secret" data-testid="mode-secret">
                  <Lock />
                  {t("HMAC secret")}
                </TabsTrigger>
                <TabsTrigger value="public" data-testid="mode-public">
                  <KeyRound />
                  {t("Public key")}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            {keyMode === "secret" ? (
              <SecretInput
                value={secret}
                onChange={setSecret}
                encoding={encoding}
                onEncodingChange={setEncoding}
              />
            ) : (
              <PemInput
                value={publicKey}
                onChange={setPublicKey}
                testId="public-key-input"
                label={t("Public key (SPKI PEM, X.509 certificate, public JWK or JWKS)")}
                placeholder={"-----BEGIN PUBLIC KEY-----\n…\n-----END PUBLIC KEY-----"}
              />
            )}
            <AllowedAlgorithms
              value={allowed}
              onChange={setAllowed}
              available={familyFor(keyMode)}
            />
            <Button
              onClick={run}
              disabled={busy || !token.trim() || keyMissing}
              data-testid="verify-button"
            >
              {busy ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
              {busy ? t("Verifying…") : t("Verify signature")}
            </Button>
          </CardContent>
        </Card>
      </div>

      <ProductionSecretWarning />

      {report ? <VerifyReportView report={report} /> : null}
    </div>
  );
}

function VerifyReportView({ report }: { report: VerifyJwtReport }) {
  const { t, tm } = useI18n();
  const sig = report.signature;
  const verdict = report.valid
    ? {
        title: t("Signature verified and claims valid"),
        variant: "success" as const,
        icon: ShieldCheck,
      }
    : sig.status === "valid"
      ? {
          title: t("Signature verified, but claim validation failed"),
          variant: "warning" as const,
          icon: TriangleAlert,
        }
      : sig.status === "invalid"
        ? { title: t("Invalid signature"), variant: "destructive" as const, icon: ShieldX }
        : { title: t("Not verified"), variant: "destructive" as const, icon: ShieldX };
  const Icon = verdict.icon;

  return (
    <div
      className="flex flex-col gap-6"
      data-testid="verify-result"
      data-signature={sig.status}
      data-valid={report.valid}
    >
      <Alert variant={verdict.variant} role="status">
        <Icon />
        <AlertTitle data-testid="verify-verdict">{verdict.title}</AlertTitle>
        <AlertDescription>
          <p>{tm(sig.message)}</p>
        </AlertDescription>
      </Alert>

      {report.warnings.length > 0 ? (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>{t("Warnings")}</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {report.warnings.map((w) => (
                <li key={w.id}>{tm(w)}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}

      <section className="flex flex-col gap-3">
        <StepHeading step={1} title={t("Structure")} />
        <ResultLine ok={report.structure.ok} text={tm(report.structure.message)} />
      </section>

      <section className="flex flex-col gap-3">
        <StepHeading
          step={2}
          title={t("Cryptographic signature")}
          description={
            report.algorithm
              ? t("Algorithm from header: {alg}", { alg: report.algorithm })
              : undefined
          }
        />
        <ResultLine
          ok={sig.status === "valid"}
          text={`${tm(sig.message)}${sig.code && sig.status !== "valid" ? ` (${sig.code})` : ""}`}
          skipped={sig.status === "skipped"}
        />
      </section>

      <section className="flex flex-col gap-3">
        <StepHeading
          step={3}
          title={t("Claims")}
          description={t("Only evaluated after the signature is verified.")}
        />
        {report.claims ? (
          <ClaimsTable results={report.claims.results} />
        ) : (
          <ResultLine
            ok={false}
            skipped
            text={t("Skipped – claims from an unverified token cannot be trusted.")}
          />
        )}
      </section>

      <SignatureIsNotAuthorizationNotice />
    </div>
  );
}

function ResultLine({ ok, text, skipped }: { ok: boolean; text: string; skipped?: boolean }) {
  const { t } = useI18n();
  return (
    <p className="flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm">
      {skipped ? (
        <span
          className="border-muted-foreground mt-0.5 size-4 shrink-0 rounded-full border-2 border-dashed"
          aria-label={t("Skipped")}
        />
      ) : ok ? (
        <CircleCheck className="text-success mt-0.5 size-4 shrink-0" aria-label={t("Passed")} />
      ) : (
        <CircleX className="text-destructive mt-0.5 size-4 shrink-0" aria-label={t("Failed")} />
      )}
      <span>{text}</span>
    </p>
  );
}
