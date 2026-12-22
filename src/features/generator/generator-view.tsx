"use client";

import { CircleX, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox, Input, Label, NativeSelect } from "@/components/ui/form-controls";
import { AlgorithmSelect } from "@/components/jwt/algorithm-select";
import { JsonView } from "@/components/jwt/json-view";
import { SigningKeyInput } from "@/components/jwt/key-input";
import { ProductionSecretWarning } from "@/components/jwt/notices";
import { useSettings } from "@/hooks/use-local-data";
import { isHmacAlgorithm, type SupportedAlgorithm } from "@/lib/jwt/algorithms";
import { buildClaims, parseClaimValue, signJwt } from "@/lib/jwt/encode";
import type { MessageId } from "@/lib/i18n/km";
import { msg, type Message } from "@/lib/i18n/message";
import { toSafeMessage } from "@/lib/jwt/errors";
import type { JsonObject, SecretEncoding } from "@/types/jwt";
import { SignedTokenOutput, type SignedOutput } from "../encoder/signed-token-output";

interface Row {
  id: number;
  key: string;
  value: string;
}

const PRESETS = {
  access: {
    label: "Access token",
    typ: "at+jwt",
    lifetime: "900",
    claims: [["scope", "profile:read orders:read"]],
  },
  refresh: {
    label: "Refresh token",
    typ: "JWT",
    lifetime: "2592000",
    claims: [["token_use", "refresh"]],
  },
  id: {
    label: "ID token (OIDC-style)",
    typ: "JWT",
    lifetime: "3600",
    claims: [
      ["email", "ada@example.test"],
      ["email_verified", "true"],
      ["name", "Ada Example"],
    ],
  },
  service: {
    label: "Service-to-service",
    typ: "JWT",
    lifetime: "300",
    claims: [
      ["client_id", "billing-worker"],
      ["scope", "invoices:write"],
    ],
  },
  custom: { label: "Custom", typ: "JWT", lifetime: "3600", claims: [] },
} as const;

type PresetKey = keyof typeof PRESETS;

const LIFETIMES: [string, MessageId][] = [
  ["300", "5 minutes"],
  ["900", "15 minutes"],
  ["3600", "1 hour"],
  ["86400", "24 hours"],
  ["604800", "7 days"],
  ["2592000", "30 days"],
  ["custom", "Custom (minutes)…"],
  ["none", "No expiration (not recommended)"],
];

let rowId = 0;
const toRows = (claims: readonly (readonly [string, string])[]): Row[] =>
  claims.map(([key, value]) => ({ id: ++rowId, key, value }));

export function GeneratorView() {
  const { t, tm } = useI18n();
  const [settings] = useSettings();
  const ids = {
    preset: useId(),
    iss: useId(),
    sub: useId(),
    aud: useId(),
    life: useId(),
    custom: useId(),
    kid: useId(),
    typ: useId(),
    nbf: useId(),
  };

  const [preset, setPreset] = useState<PresetKey>("access");
  const [alg, setAlg] = useState<SupportedAlgorithm>("HS256");
  const [iss, setIss] = useState("https://auth.example.test");
  const [sub, setSub] = useState("user_1001");
  const [aud, setAud] = useState("example-api");
  const [lifetime, setLifetime] = useState<string>(PRESETS.access.lifetime);
  const [customMinutes, setCustomMinutes] = useState(String(settings.defaultLifetimeMinutes));
  const [nbfDelay, setNbfDelay] = useState("");
  const [includeIat, setIncludeIat] = useState(true);
  const [includeJti, setIncludeJti] = useState(true);
  const [kid, setKid] = useState("test-key-1");
  const [typ, setTyp] = useState<string>(PRESETS.access.typ);
  const [rows, setRows] = useState<Row[]>(() => toRows(PRESETS.access.claims));
  const [key, setKey] = useState("");
  const [encoding, setEncoding] = useState<SecretEncoding>("utf8");
  const [publicKey, setPublicKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Message | null>(null);
  const [output, setOutput] = useState<SignedOutput | null>(null);
  const [preview, setPreview] = useState<{ header: JsonObject; payload: JsonObject } | null>(null);

  const applyPreset = (next: PresetKey) => {
    setPreset(next);
    setTyp(PRESETS[next].typ);
    setLifetime(PRESETS[next].lifetime);
    setRows(toRows(PRESETS[next].claims));
  };

  const changeAlg = (next: SupportedAlgorithm) => {
    if (!(isHmacAlgorithm(next) && isHmacAlgorithm(alg))) {
      setKey("");
      setPublicKey("");
    }
    setAlg(next);
    setOutput(null);
  };

  const expiresInSec = (): number | null => {
    if (lifetime === "none") return null;
    if (lifetime === "custom") return Math.max(1, Number(customMinutes) || 0) * 60;
    return Number(lifetime);
  };

  const generate = async () => {
    setError(null);
    setOutput(null);
    const keys = rows.map((r) => r.key.trim()).filter(Boolean);
    if (new Set(keys).size !== keys.length) {
      setError(msg("Custom claim names must be unique."));
      return;
    }
    const payload: Record<string, unknown> = buildClaims(
      {
        iss,
        sub,
        aud,
        includeIat,
        expiresInSec: expiresInSec(),
        notBeforeInSec: nbfDelay.trim() === "" ? null : Number(nbfDelay) * 60,
        jti: includeJti ? crypto.randomUUID() : undefined,
      },
      Date.now(),
    );
    for (const row of rows) {
      if (row.key.trim()) payload[row.key.trim()] = parseClaimValue(row.value);
    }
    const header: Record<string, unknown> = {
      alg,
      typ: typ.trim() || undefined,
      kid: kid.trim() || undefined,
    };
    Object.keys(header).forEach((k) => header[k] === undefined && delete header[k]);

    setBusy(true);
    try {
      const result = await signJwt({ alg, header, payload, key, secretEncoding: encoding });
      setPreview({ header: result.header, payload: result.payload });
      setOutput({
        token: result.token,
        alg,
        warnings: result.warnings,
        verification: isHmacAlgorithm(alg)
          ? { keyMode: "secret", key, secretEncoding: encoding }
          : publicKey
            ? { keyMode: "public", key: publicKey, secretEncoding: "utf8" }
            : null,
      });
      toast.success(t("Test token generated"));
    } catch (e) {
      setError(toSafeMessage(e, msg("Could not generate the token.")));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ProductionSecretWarning />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("Claims")}</CardTitle>
            <CardDescription>
              {t("Start from a template, then adjust. Empty fields are omitted.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor={ids.preset}>{t("Template")}</Label>
              <NativeSelect
                id={ids.preset}
                value={preset}
                onChange={(e) => applyPreset(e.target.value as PresetKey)}
                data-testid="preset-select"
              >
                {Object.entries(PRESETS).map(([k, p]) => (
                  <option key={k} value={k}>
                    {t(p.label)}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <TextField
              id={ids.iss}
              label={t("Issuer (iss)")}
              value={iss}
              onChange={setIss}
              testId="gen-iss"
            />
            <TextField
              id={ids.sub}
              label={t("Subject (sub)")}
              value={sub}
              onChange={setSub}
              testId="gen-sub"
            />
            <TextField
              id={ids.aud}
              label={t("Audience (aud, comma-separated)")}
              value={aud}
              onChange={setAud}
              testId="gen-aud"
            />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.life}>{t("Expiration")}</Label>
              <NativeSelect
                id={ids.life}
                value={lifetime}
                onChange={(e) => setLifetime(e.target.value)}
                data-testid="gen-lifetime"
              >
                {LIFETIMES.map(([v, l]) => (
                  <option key={v} value={v}>
                    {t(l)}
                  </option>
                ))}
              </NativeSelect>
            </div>
            {lifetime === "custom" ? (
              <TextField
                id={ids.custom}
                label={t("Lifetime (minutes)")}
                value={customMinutes}
                onChange={setCustomMinutes}
                type="number"
              />
            ) : null}
            <TextField
              id={ids.nbf}
              label={t("Not before in (minutes, optional)")}
              value={nbfDelay}
              onChange={setNbfDelay}
              type="number"
            />
            <div className="flex flex-col justify-end gap-2 sm:col-span-2 sm:flex-row sm:gap-6">
              <Label className="cursor-pointer font-normal">
                <Checkbox checked={includeIat} onCheckedChange={(c) => setIncludeIat(c === true)} />
                {t("Include iat")}
              </Label>
              <Label className="cursor-pointer font-normal">
                <Checkbox checked={includeJti} onCheckedChange={(c) => setIncludeJti(c === true)} />
                {t("Random jti (UUID)")}
              </Label>
            </div>

            <fieldset className="flex flex-col gap-2 sm:col-span-2" data-testid="custom-claims">
              <legend className="mb-1 text-sm font-medium">{t("Custom claims")}</legend>
              <p className="text-muted-foreground text-xs">
                {t(
                  "Values that are valid JSON (numbers, true/false, arrays, objects) keep their type; anything else is a string.",
                )}
              </p>
              {rows.map((row, index) => (
                <div key={row.id} className="flex gap-2">
                  <Input
                    aria-label={t("Custom claim {index} name", { index: index + 1 })}
                    value={row.key}
                    placeholder={t("name")}
                    className="w-2/5 font-mono text-xs"
                    onChange={(e) =>
                      setRows((rs) =>
                        rs.map((r) => (r.id === row.id ? { ...r, key: e.target.value } : r)),
                      )
                    }
                  />
                  <Input
                    aria-label={t("Custom claim {index} value", { index: index + 1 })}
                    value={row.value}
                    placeholder={t("value")}
                    className="font-mono text-xs"
                    onChange={(e) =>
                      setRows((rs) =>
                        rs.map((r) => (r.id === row.id ? { ...r, value: e.target.value } : r)),
                      )
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("Remove custom claim {index}", { index: index + 1 })}
                    onClick={() => setRows((rs) => rs.filter((r) => r.id !== row.id))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  data-testid="add-claim"
                  onClick={() => setRows((rs) => [...rs, { id: ++rowId, key: "", value: "" }])}
                >
                  <Plus />
                  {t("Add claim")}
                </Button>
              </div>
            </fieldset>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Header & key")}</CardTitle>
            <CardDescription>
              {t("Only keys you provide or generate here are used.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <AlgorithmSelect value={alg} onChange={changeAlg} testId="gen-algorithm" />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField id={ids.typ} label={t("Type (typ)")} value={typ} onChange={setTyp} />
              <TextField id={ids.kid} label={t("Key ID (kid)")} value={kid} onChange={setKid} />
            </div>
            <SigningKeyInput
              alg={alg}
              value={key}
              onChange={setKey}
              encoding={encoding}
              onEncodingChange={setEncoding}
              publicKey={publicKey}
              onKeyPairGenerated={(pair) => setPublicKey(pair.publicKeyPem)}
            />
            <Button onClick={generate} disabled={busy || !key} data-testid="generate-button">
              {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {busy ? t("Generating…") : t("Generate test JWT")}
            </Button>
          </CardContent>
        </Card>
      </div>

      {error ? (
        <Alert variant="destructive" role="alert" data-testid="generate-error">
          <CircleX />
          <AlertTitle>{t("Cannot generate token")}</AlertTitle>
          <AlertDescription>{tm(error)}</AlertDescription>
        </Alert>
      ) : null}

      {output ? (
        <>
          <SignedTokenOutput output={output} source="generator" />
          {preview ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>{t("Header")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <JsonView value={preview.header} label={t("Generated header")} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>{t("Payload")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <JsonView
                    value={preview.payload}
                    label={t("Generated payload")}
                    testId="generated-payload"
                  />
                </CardContent>
              </Card>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  testId,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  testId?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid={testId}
      />
    </div>
  );
}
