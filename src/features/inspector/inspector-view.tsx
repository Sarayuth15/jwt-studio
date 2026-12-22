"use client";

import {
  CircleX,
  Clock,
  FileSearch,
  Hourglass,
  Infinity as InfinityIcon,
  OctagonAlert,
  TimerOff,
} from "lucide-react";
import { useMemo } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/jwt/empty-state";
import { DecodeIsNotVerifyNotice } from "@/components/jwt/notices";
import { OpenInButtons } from "@/components/jwt/token-actions";
import { TokenInput } from "@/components/jwt/token-input";
import { TimeValue } from "@/components/jwt/time-value";
import { useSettings } from "@/hooks/use-local-data";
import { useNow } from "@/hooks/use-now";
import type { MessageId } from "@/lib/i18n/km";
import { inspectToken, type InspectedField, type TokenInspection } from "@/lib/jwt/inspect";
import { duration } from "@/lib/i18n/message";
import { decodeJwt, getStructureChecks } from "@/lib/jwt/parse";
import { useWorkspace } from "@/providers/workspace-provider";
import type { DecodedJwt, TimeWindow } from "@/types/jwt";

export function InspectorView() {
  const { t, tm } = useI18n();
  const { token, setToken } = useWorkspace();
  const result = useMemo(() => (token.trim() ? decodeJwt(token) : null), [token]);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-4">
          <TokenInput value={token} onChange={setToken} invalid={result?.ok === false} />
          <DecodeIsNotVerifyNotice />
        </CardContent>
      </Card>
      {!result ? (
        <EmptyState
          icon={FileSearch}
          title={t("Paste a JWT to inspect it")}
          description={t(
            "See the algorithm, key id, registered claims and whether the token is currently within its validity window.",
          )}
        />
      ) : !result.ok ? (
        <Alert variant="destructive" role="alert" data-testid="decode-error">
          <CircleX />
          <AlertTitle>{t("Could not decode this token")}</AlertTitle>
          <AlertDescription>{tm(result.error.message)}</AlertDescription>
        </Alert>
      ) : (
        <Inspection decoded={result.token} />
      )}
    </div>
  );
}

const WINDOW: Record<
  TimeWindow,
  { title: MessageId; variant: "success" | "destructive" | "warning" | "info"; icon: typeof Clock }
> = {
  active: { title: "Within its time validity window", variant: "success", icon: Clock },
  expired: { title: "Expired", variant: "destructive", icon: TimerOff },
  "not-yet-valid": { title: "Not yet valid", variant: "warning", icon: Hourglass },
  "no-expiry": {
    title: "No expiration (exp) – never expires on its own",
    variant: "warning",
    icon: InfinityIcon,
  },
  unknown: { title: "Time claims are malformed", variant: "destructive", icon: OctagonAlert },
};

function Inspection({ decoded }: { decoded: DecodedJwt }) {
  const { t, tm } = useI18n();
  const now = useNow();
  const [settings] = useSettings();
  const inspection: TokenInspection | null =
    now === null ? null : inspectToken(decoded, now, settings.clockToleranceSec);
  const warnings = getStructureChecks(decoded).filter(
    (c) => c.status === "warn" || c.status === "fail",
  );

  return (
    <div className="flex flex-col gap-6" data-testid="inspection">
      {inspection ? (
        <TimeWindowBanner inspection={inspection} />
      ) : (
        <p className="text-muted-foreground text-sm">{t("Calculating…")}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("Header")}</CardTitle>
            <CardDescription>
              {inspection?.algorithm.info
                ? t("{description} · {kind} · key: {keyType}", {
                    description: t(inspection.algorithm.info.description),
                    kind: t(inspection.algorithm.info.symmetric ? "symmetric" : "asymmetric"),
                    keyType: t(inspection.algorithm.info.keyType),
                  })
                : inspection?.algorithm.isNone
                  ? t("Unsecured token (alg: none) – must never be accepted.")
                  : t("Algorithm not supported by JWT Studio.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldList fields={inspection?.header ?? []} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("Identity claims")}</CardTitle>
            <CardDescription>{t("Issuer, subject, audience and token id")}</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldList fields={inspection?.identity ?? []} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("Time claims")}</CardTitle>
          <CardDescription>
            {t("Shown as Unix timestamp, UTC and your local time.")}
            {settings.clockToleranceSec
              ? ` ${t("Clock tolerance: {duration}.", { duration: duration(settings.clockToleranceSec) })}`
              : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {(inspection?.times ?? []).map((time) => (
            <div
              key={time.claim}
              className="flex flex-col gap-2 rounded-md border p-3"
              data-testid={`time-${time.claim}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">
                  <code>{time.claim}</code> · {t(time.label)}
                </p>
                {!time.present ? (
                  <Badge variant="secondary">{t("Missing")}</Badge>
                ) : !time.valid ? (
                  <Badge variant="destructive">{t("Invalid")}</Badge>
                ) : null}
              </div>
              {time.valid && time.unix !== undefined ? (
                <TimeValue seconds={time.unix} nowMs={now} />
              ) : (
                <p className="text-muted-foreground text-xs">
                  {time.present ? t("Not a valid NumericDate.") : t("Not present (optional).")}
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("Missing important claims")}</CardTitle>
            <CardDescription>
              {t("Informational – missing optional claims are not a verification failure.")}
            </CardDescription>
          </CardHeader>
          <CardContent data-testid="missing-claims">
            {inspection && inspection.missingImportant.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {inspection.missingImportant.map((c) => (
                  <Badge key={c} variant="warning" className="font-mono">
                    {c}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                {t("exp, iat, iss, aud and sub are all present.")}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("Custom claims")}</CardTitle>
            <CardDescription>{t("Claims that are not RFC 7519 registered claims")}</CardDescription>
          </CardHeader>
          <CardContent>
            {inspection && inspection.customClaims.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {inspection.customClaims.map((c) => (
                  <Badge key={c} variant="outline" className="font-mono">
                    {c}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">{t("None.")}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {warnings.length > 0 ? (
        <Alert variant="warning">
          <OctagonAlert />
          <AlertTitle>{t("Header and structure warnings")}</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {warnings.map((w) => (
                <li key={w.id}>
                  <span className="font-medium">{tm(w.label)}:</span> {tm(w.detail)}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <OpenInButtons token={decoded.raw} targets={["verify", "claims", "decoder"]} />
      </div>
    </div>
  );
}

function TimeWindowBanner({ inspection }: { inspection: TokenInspection }) {
  const { t } = useI18n();
  const w = WINDOW[inspection.timeWindow];
  const Icon = w.icon;
  const expiry = inspection.secondsUntilExpiry;
  let detail = "";
  if (inspection.timeWindow === "active" && expiry !== null)
    detail = t("Expires in {duration}.", { duration: duration(expiry) });
  if (inspection.timeWindow === "expired" && expiry !== null)
    detail = t("Expired {duration} ago.", { duration: duration(expiry) });
  if (inspection.timeWindow === "not-yet-valid") {
    const nbf = inspection.times.find((t) => t.claim === "nbf");
    if (nbf?.relativeSec !== undefined)
      detail = t("Becomes valid in {duration}.", { duration: duration(nbf.relativeSec) });
  }
  if (inspection.lifetimeSec !== null)
    detail += ` ${t("Total lifetime: {duration}.", { duration: duration(inspection.lifetimeSec) })}`;

  return (
    <Alert
      variant={w.variant}
      data-testid="time-window"
      data-window={inspection.timeWindow}
      aria-live="polite"
    >
      <Icon />
      <AlertTitle>{t(w.title)}</AlertTitle>
      <AlertDescription>
        <p>
          {detail.trim() || t("No time-based restrictions found.")}{" "}
          {t("This reflects the token's claims only; the signature has not been verified.")}
        </p>
      </AlertDescription>
    </Alert>
  );
}

function FieldList({ fields }: { fields: InspectedField[] }) {
  const { t } = useI18n();
  return (
    <dl className="divide-y rounded-md border">
      {fields.map((f) => (
        <div
          key={f.key}
          className="grid grid-cols-[7.5rem_1fr] gap-2 px-3 py-2 text-sm"
          data-field={f.key}
        >
          <dt className="text-muted-foreground">
            {t(f.label)} <code className="text-xs">({f.key})</code>
          </dt>
          <dd className="token-break font-mono text-xs">
            {f.present ? (
              typeof f.value === "string" ? (
                f.value
              ) : (
                JSON.stringify(f.value)
              )
            ) : (
              <span className="text-muted-foreground">{t("not present")}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
