"use client";

import { CircleX, Dices, Loader2, PenLine, Plus } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox, Input, Label } from "@/components/ui/form-controls";
import { AlgorithmSelect } from "@/components/jwt/algorithm-select";
import { FormatJsonButton, JsonEditor } from "@/components/jwt/json-editor";
import { SigningKeyInput } from "@/components/jwt/key-input";
import { ProductionSecretWarning } from "@/components/jwt/notices";
import { isHmacAlgorithm, type SupportedAlgorithm } from "@/lib/jwt/algorithms";
import { buildClaims, signJwt } from "@/lib/jwt/encode";
import { toSafeMessage } from "@/lib/jwt/errors";
import { formatZodIssues, jsonObjectText } from "@/lib/jwt/schemas";
import type { SecretEncoding } from "@/types/jwt";
import { SignedTokenOutput, type SignedOutput } from "./signed-token-output";

const INITIAL_HEADER = JSON.stringify({ alg: "HS256", typ: "JWT" }, null, 2);
const INITIAL_PAYLOAD = JSON.stringify(
  { sub: "user_1001", name: "Ada Example", role: "developer" },
  null,
  2,
);

/** Update the `alg` field inside header JSON text when it parses. */
function withAlg(headerText: string, alg: SupportedAlgorithm): string {
  try {
    const header = JSON.parse(headerText);
    if (header && typeof header === "object" && !Array.isArray(header)) {
      return JSON.stringify({ ...header, alg }, null, 2);
    }
  } catch {
    /* keep user text untouched */
  }
  return headerText;
}

export function EncoderView() {
  const [alg, setAlg] = useState<SupportedAlgorithm>("HS256");
  const [headerText, setHeaderText] = useState(INITIAL_HEADER);
  const [payloadText, setPayloadText] = useState(INITIAL_PAYLOAD);
  const [key, setKey] = useState("");
  const [encoding, setEncoding] = useState<SecretEncoding>("utf8");
  const [publicKey, setPublicKey] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState<SignedOutput | null>(null);

  const changeAlg = (next: SupportedAlgorithm) => {
    const familyChanged = isHmacAlgorithm(next) !== isHmacAlgorithm(alg) || !isHmacAlgorithm(next);
    setAlg(next);
    setHeaderText((h) => withAlg(h, next));
    if (familyChanged) {
      setKey("");
      setPublicKey("");
    }
    setOutput(null);
  };

  const sign = async () => {
    setErrors([]);
    setOutput(null);
    const header = jsonObjectText("Header").safeParse(headerText);
    const payload = jsonObjectText("Payload").safeParse(payloadText);
    const problems = [
      ...(header.success ? [] : formatZodIssues(header.error)),
      ...(payload.success ? [] : formatZodIssues(payload.error)),
    ];
    if (!header.success || !payload.success) {
      setErrors(problems);
      return;
    }
    setBusy(true);
    try {
      const result = await signJwt({
        alg,
        header: header.data,
        payload: payload.data,
        key,
        secretEncoding: encoding,
      });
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
      toast.success("Token signed locally");
    } catch (error) {
      setErrors([toSafeMessage(error, "Signing failed.")]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ProductionSecretWarning />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="bg-jwt-header size-2.5 rounded-full" aria-hidden />
                Header
              </CardTitle>
              <CardDescription>
                <code>alg</code> follows the algorithm selector. <code>none</code>,{" "}
                <code>crit</code> and <code>b64</code> are rejected.
              </CardDescription>
              <CardAction>
                <FormatJsonButton value={headerText} onChange={setHeaderText} />
              </CardAction>
            </CardHeader>
            <CardContent>
              <JsonEditor
                value={headerText}
                onChange={setHeaderText}
                label="JWT header JSON"
                height={140}
                testId="header-editor"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="bg-jwt-payload size-2.5 rounded-full" aria-hidden />
                Payload
              </CardTitle>
              <CardDescription>
                Any JSON object. Registered claims are type-checked before signing.
              </CardDescription>
              <CardAction>
                <FormatJsonButton value={payloadText} onChange={setPayloadText} />
              </CardAction>
            </CardHeader>
            <CardContent>
              <JsonEditor
                value={payloadText}
                onChange={setPayloadText}
                label="JWT payload JSON"
                height={280}
                testId="payload-editor"
              />
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <ClaimsHelper
            onApply={(claims) => {
              const parsed = jsonObjectText("Payload").safeParse(payloadText);
              if (!parsed.success) {
                toast.error("Fix the payload JSON before applying claims.");
                return;
              }
              setPayloadText(JSON.stringify({ ...parsed.data, ...claims }, null, 2));
              toast.success("Claims applied to payload");
            }}
          />
          <Card>
            <CardHeader>
              <CardTitle>Signing</CardTitle>
              <CardDescription>Choose the algorithm and provide a test key.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <AlgorithmSelect value={alg} onChange={changeAlg} />
              <SigningKeyInput
                alg={alg}
                value={key}
                onChange={setKey}
                encoding={encoding}
                onEncodingChange={setEncoding}
                publicKey={publicKey}
                onKeyPairGenerated={(pair) => setPublicKey(pair.publicKeyPem)}
              />
              <Button onClick={sign} disabled={busy || !key} data-testid="sign-button">
                {busy ? <Loader2 className="animate-spin" /> : <PenLine />}
                {busy ? "Signing…" : "Sign token"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {errors.length > 0 ? (
        <Alert variant="destructive" role="alert" data-testid="encode-error">
          <CircleX />
          <AlertTitle>Cannot sign this token</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}

      {output ? <SignedTokenOutput output={output} source="encoder" /> : null}
    </div>
  );
}

function ClaimsHelper({ onApply }: { onApply: (claims: Record<string, unknown>) => void }) {
  const [iss, setIss] = useState("");
  const [sub, setSub] = useState("");
  const [aud, setAud] = useState("");
  const [jti, setJti] = useState("");
  const [expMinutes, setExpMinutes] = useState("60");
  const [nbfMinutes, setNbfMinutes] = useState("");
  const [iat, setIat] = useState(true);
  const id = useId();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registered claims</CardTitle>
        <CardDescription>
          Fill in and apply to merge into the payload. Times are relative to now.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        <Field
          id={`${id}-iss`}
          label="Issuer (iss)"
          value={iss}
          onChange={setIss}
          placeholder="https://auth.example.test"
        />
        <Field
          id={`${id}-sub`}
          label="Subject (sub)"
          value={sub}
          onChange={setSub}
          placeholder="user_1001"
        />
        <Field
          id={`${id}-aud`}
          label="Audience (aud)"
          value={aud}
          onChange={setAud}
          placeholder="api-1, api-2"
        />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-jti`}>JWT ID (jti)</Label>
          <div className="flex gap-1.5">
            <Input
              id={`${id}-jti`}
              value={jti}
              onChange={(e) => setJti(e.target.value)}
              placeholder="unique id"
            />
            <Button
              variant="outline"
              size="icon"
              aria-label="Generate random jti"
              onClick={() => setJti(crypto.randomUUID())}
            >
              <Dices />
            </Button>
          </div>
        </div>
        <Field
          id={`${id}-exp`}
          label="Expires in (minutes)"
          value={expMinutes}
          onChange={setExpMinutes}
          placeholder="blank = no exp"
          type="number"
        />
        <Field
          id={`${id}-nbf`}
          label="Not before in (minutes)"
          value={nbfMinutes}
          onChange={setNbfMinutes}
          placeholder="blank = omit"
          type="number"
        />
        <Label className="cursor-pointer font-normal sm:col-span-2">
          <Checkbox checked={iat} onCheckedChange={(c) => setIat(c === true)} />
          Include issued-at (iat) = now
        </Label>
        <Button
          variant="secondary"
          className="sm:col-span-2"
          onClick={() =>
            onApply(
              buildClaims(
                {
                  iss,
                  sub,
                  aud,
                  jti,
                  includeIat: iat,
                  expiresInSec: expMinutes.trim() === "" ? null : Number(expMinutes) * 60,
                  notBeforeInSec: nbfMinutes.trim() === "" ? null : Number(nbfMinutes) * 60,
                },
                Date.now(),
              ),
            )
          }
        >
          <Plus />
          Apply claims to payload
        </Button>
      </CardContent>
    </Card>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
