"use client";

import Link from "next/link";
import { CircleX, ListChecks, ShieldQuestion } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox, Input, Label } from "@/components/ui/form-controls";
import { ClaimsTable } from "@/components/jwt/claims-table";
import { EmptyState } from "@/components/jwt/empty-state";
import { StepHeading, StructureCheckList } from "@/components/jwt/status";
import { TokenInput } from "@/components/jwt/token-input";
import { useSettings } from "@/hooks/use-local-data";
import { useNow } from "@/hooks/use-now";
import { parseList, REGISTERED_CLAIMS, validateClaims } from "@/lib/jwt/claims";
import { decodeJwt, getStructureChecks } from "@/lib/jwt/parse";
import { SAMPLE_AUDIENCE, SAMPLE_ISSUER } from "@/lib/jwt/samples";
import { useWorkspace } from "@/providers/workspace-provider";
import type { RegisteredClaim } from "@/types/jwt";

export function ClaimsView() {
  const { token, setToken } = useWorkspace();
  const now = useNow();
  const [settings] = useSettings();
  const [issuer, setIssuer] = useState("");
  const [audience, setAudience] = useState("");
  const [subject, setSubject] = useState("");
  const [required, setRequired] = useState<RegisteredClaim[]>([]);
  const [tolerance, setTolerance] = useState<string>("");
  const [maxAge, setMaxAge] = useState("");
  const ids = { iss: useId(), aud: useId(), sub: useId(), tol: useId(), age: useId() };

  const decoded = useMemo(() => (token.trim() ? decodeJwt(token) : null), [token]);
  const toleranceSec =
    tolerance === "" ? settings.clockToleranceSec : Math.max(0, Number(tolerance) || 0);

  const report =
    decoded?.ok && now !== null
      ? validateClaims(decoded.token.payload, {
          now,
          clockToleranceSec: toleranceSec,
          expectedIssuer: parseList(issuer),
          expectedAudience: parseList(audience),
          expectedSubject: subject.trim() || undefined,
          requiredClaims: required,
          maxTokenAgeSec: maxAge ? Math.max(0, Number(maxAge) || 0) : undefined,
        })
      : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardContent>
            <TokenInput
              value={token}
              onChange={setToken}
              invalid={decoded?.ok === false}
              rows={6}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Expectations</CardTitle>
            <CardDescription>
              Leave blank to skip a comparison. Separate multiple values with commas.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.iss}>Expected issuer (iss)</Label>
              <Input
                id={ids.iss}
                data-testid="expected-issuer"
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                placeholder={SAMPLE_ISSUER}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.aud}>Expected audience (aud)</Label>
              <Input
                id={ids.aud}
                data-testid="expected-audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder={SAMPLE_AUDIENCE}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.sub}>Expected subject (sub)</Label>
              <Input
                id={ids.sub}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="optional"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={ids.tol}>Clock tolerance (s)</Label>
                <Input
                  id={ids.tol}
                  type="number"
                  min={0}
                  max={3600}
                  value={tolerance}
                  onChange={(e) => setTolerance(e.target.value)}
                  placeholder={String(settings.clockToleranceSec)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={ids.age}>Max token age (s)</Label>
                <Input
                  id={ids.age}
                  type="number"
                  min={0}
                  value={maxAge}
                  onChange={(e) => setMaxAge(e.target.value)}
                  placeholder="optional"
                />
              </div>
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">Required claims</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {REGISTERED_CLAIMS.map(({ claim }) => (
                  <Label key={claim} className="cursor-pointer font-mono text-xs font-normal">
                    <Checkbox
                      checked={required.includes(claim)}
                      onCheckedChange={(c) =>
                        setRequired((prev) =>
                          c === true ? [...prev, claim] : prev.filter((x) => x !== claim),
                        )
                      }
                      aria-label={`Require ${claim}`}
                    />
                    {claim}
                  </Label>
                ))}
              </div>
            </fieldset>
          </CardContent>
        </Card>
      </div>

      {!decoded ? (
        <EmptyState
          icon={ListChecks}
          title="Paste a JWT to validate its claims"
          description="exp, nbf, iat, iss, aud, sub and jti are checked against the current time and your expectations."
        />
      ) : !decoded.ok ? (
        <Alert variant="destructive" role="alert" data-testid="decode-error">
          <CircleX />
          <AlertTitle>Structural check failed</AlertTitle>
          <AlertDescription>{decoded.error.message}</AlertDescription>
        </Alert>
      ) : (
        <div className="flex flex-col gap-6" data-testid="claims-result">
          <section className="flex flex-col gap-3">
            <StepHeading
              step={1}
              title="Structural checks"
              description="Is this a well-formed JWT?"
            />
            <StructureCheckList checks={getStructureChecks(decoded.token)} />
          </section>

          <section className="flex flex-col gap-3">
            <StepHeading
              step={2}
              title="Claim validation"
              description="Do the claims make sense right now and match your expectations?"
            />
            {report ? (
              <>
                <div
                  className="flex flex-wrap items-center gap-2"
                  data-testid="claims-summary"
                  data-ok={report.ok}
                >
                  <Badge variant={report.ok ? "success" : "destructive"} className="text-sm">
                    {report.ok ? "Claims valid" : "Claims invalid"}
                  </Badge>
                  <Badge variant="success">{report.counts.valid} valid</Badge>
                  <Badge variant="destructive">{report.counts.invalid} invalid</Badge>
                  <Badge variant="secondary">{report.counts.missing} missing</Badge>
                  <Badge variant="warning">{report.counts.warning} warnings</Badge>
                  <Badge variant="info">{report.counts["not-checked"]} not checked</Badge>
                </div>
                <ClaimsTable results={report.results} />
              </>
            ) : (
              <p className="text-muted-foreground text-sm">Calculating…</p>
            )}
          </section>

          <section className="flex flex-col gap-3">
            <StepHeading
              step={3}
              title="Signature verification"
              description="Was the token really issued by the expected party?"
            />
            <Alert variant="warning">
              <ShieldQuestion />
              <AlertTitle>Not performed on this page</AlertTitle>
              <AlertDescription>
                <p>
                  Valid claims mean nothing if the signature is forged. Use{" "}
                  <Link
                    href="/verify"
                    className="text-primary font-medium underline underline-offset-2"
                  >
                    Verify Signature
                  </Link>{" "}
                  with the issuer&apos;s key.
                </p>
              </AlertDescription>
            </Alert>
          </section>
        </div>
      )}
    </div>
  );
}
