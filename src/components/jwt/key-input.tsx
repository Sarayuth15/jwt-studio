"use client";

import { Eye, EyeOff, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import { Button } from "@/components/ui/button";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import {
  isHmacAlgorithm,
  type AsymmetricAlgorithm,
  type SupportedAlgorithm,
} from "@/lib/jwt/algorithms";
import { msg } from "@/lib/i18n/message";
import { toSafeMessage } from "@/lib/jwt/errors";
import { generateTestKeyPair, generateTestSecret, type TestKeyPair } from "@/lib/jwt/keys";
import type { SecretEncoding } from "@/types/jwt";
import { CopyButton } from "./copy-button";

/** Attributes that ask password managers not to capture secrets. */
const NO_CAPTURE = {
  autoComplete: "off",
  spellCheck: false,
  autoCapitalize: "off",
  "data-1p-ignore": true,
  "data-lpignore": "true",
  "data-bwignore": true,
  "data-form-type": "other",
} as const;

export function SecretInput({
  value,
  onChange,
  encoding,
  onEncodingChange,
  label,
  testId = "secret-input",
  allowGenerate = false,
}: {
  value: string;
  onChange: (v: string) => void;
  encoding: SecretEncoding;
  onEncodingChange: (e: SecretEncoding) => void;
  label?: string;
  testId?: string;
  allowGenerate?: boolean;
}) {
  const { t } = useI18n();
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label ?? t("HMAC secret")}</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Input
            id={id}
            data-testid={testId}
            type={visible ? "text" : "password"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t("Test secret (memory only)")}
            className="pr-10 font-mono"
            {...NO_CAPTURE}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            className="absolute top-0.5 right-0.5"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? t("Hide secret") : t("Show secret")}
            aria-pressed={visible}
          >
            {visible ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        <NativeSelect
          aria-label={t("Secret encoding")}
          value={encoding}
          onChange={(e) => onEncodingChange(e.target.value as SecretEncoding)}
          className="sm:w-36"
        >
          <option value="utf8">{t("UTF-8 text")}</option>
          <option value="base64">Base64</option>
          <option value="base64url">Base64URL</option>
          <option value="hex">Hex</option>
        </NativeSelect>
      </div>
      {allowGenerate ? (
        <div>
          <Button
            variant="outline"
            size="sm"
            data-testid="generate-secret"
            onClick={() => {
              onChange(generateTestSecret(64));
              onEncodingChange("utf8");
              toast.success(t("Generated a random 512-bit test secret (in memory only)"));
            }}
          >
            <RefreshCw />
            {t("Generate random test secret")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function PemInput({
  value,
  onChange,
  label,
  placeholder,
  testId,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder: string;
  testId?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={5}
        className="max-h-56 font-mono text-xs"
        {...NO_CAPTURE}
      />
    </div>
  );
}

/**
 * Signing key input: an HMAC secret or a private key. Includes a generator for
 * throw-away test keys. The generated private key exists only in React state.
 */
export function SigningKeyInput({
  alg,
  value,
  onChange,
  encoding,
  onEncodingChange,
  onKeyPairGenerated,
  publicKey,
}: {
  alg: SupportedAlgorithm;
  value: string;
  onChange: (v: string) => void;
  encoding: SecretEncoding;
  onEncodingChange: (e: SecretEncoding) => void;
  onKeyPairGenerated?: (pair: TestKeyPair) => void;
  publicKey?: string;
}) {
  const { t, tm } = useI18n();
  const [busy, setBusy] = useState(false);

  if (isHmacAlgorithm(alg)) {
    return (
      <SecretInput
        value={value}
        onChange={onChange}
        encoding={encoding}
        onEncodingChange={onEncodingChange}
        allowGenerate
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <PemInput
        value={value}
        onChange={onChange}
        testId="private-key-input"
        label={t("Private key for {alg} (PKCS#8 PEM or private JWK)", { alg })}
        placeholder={"-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----"}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          data-testid="generate-keypair"
          onClick={async () => {
            setBusy(true);
            try {
              const pair = await generateTestKeyPair(alg as AsymmetricAlgorithm);
              onChange(pair.privateKeyPem);
              onKeyPairGenerated?.(pair);
              toast.success(t("Generated a {alg} test key pair (in memory only)", { alg }));
            } catch (error) {
              toast.error(
                tm(toSafeMessage(error, msg("This browser cannot generate {alg} keys.", { alg }))),
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? <Loader2 className="animate-spin" /> : <KeyRound />}
          {t("Generate test key pair")}
        </Button>
        <span className="text-muted-foreground text-xs">
          {t("Keys are generated with Web Crypto and never leave this tab.")}
        </span>
      </div>
      {publicKey ? (
        <div className="bg-muted/30 flex flex-col gap-2 rounded-md border p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">{t("Matching public key (share this to verify)")}</p>
            <CopyButton
              value={publicKey}
              label={t("Copy public key")}
              toastLabel={t("Public key copied")}
            />
          </div>
          <pre className="token-break text-muted-foreground max-h-32 overflow-auto font-mono text-[11px] whitespace-pre-wrap">
            {publicKey}
          </pre>
        </div>
      ) : null}
    </div>
  );
}
