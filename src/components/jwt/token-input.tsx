"use client";

import { ClipboardPaste, Eraser } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { SAMPLE_TOKENS, type SampleToken } from "@/lib/jwt/samples";
import { cn } from "@/lib/utils";

export function SampleSelect({
  onSelect,
  label = "Load sample",
  testId,
  className,
}: {
  onSelect: (sample: SampleToken) => void;
  label?: string;
  testId?: string;
  className?: string;
}) {
  return (
    <NativeSelect
      aria-label={label}
      data-testid={testId}
      value=""
      className={cn("h-8 w-44 text-xs", className)}
      onChange={(e) => {
        const sample = SAMPLE_TOKENS.find((s) => s.id === e.target.value);
        if (sample) onSelect(sample);
      }}
    >
      <option value="">{label}…</option>
      {SAMPLE_TOKENS.map((s) => (
        <option key={s.id} value={s.id}>
          {s.title}
        </option>
      ))}
    </NativeSelect>
  );
}

/** Multi-line JWT input with sample loader, paste and clear actions. */
export function TokenInput({
  value,
  onChange,
  label = "JWT",
  testId = "token-input",
  invalid,
  onSample,
  showSamples = true,
  rows = 4,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  testId?: string;
  invalid?: boolean;
  onSample?: (sample: SampleToken) => void;
  showSamples?: boolean;
  rows?: number;
  autoFocus?: boolean;
}) {
  const id = useId();
  const trimmed = value.trim();
  const segments = trimmed ? trimmed.split(".").length : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <div className="flex flex-wrap items-center gap-1.5">
          {showSamples ? (
            <SampleSelect
              testId={`${testId}-sample`}
              onSelect={(sample) => {
                onChange(sample.token);
                onSample?.(sample);
              }}
            />
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              try {
                const text = await navigator.clipboard.readText();
                onChange(text.trim());
              } catch {
                toast.error("Clipboard read was blocked. Paste with Ctrl/⌘+V instead.");
              }
            }}
          >
            <ClipboardPaste />
            Paste
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onChange("")} disabled={!value}>
            <Eraser />
            Clear
          </Button>
        </div>
      </div>
      <Textarea
        id={id}
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="eyJhbGciOi…  (paste a JWT – a 'Bearer ' prefix is removed automatically)"
        rows={rows}
        autoFocus={autoFocus}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        aria-invalid={invalid || undefined}
        className="token-break max-h-60 font-mono text-[13px]"
      />
      <p className="text-muted-foreground text-xs" aria-live="polite">
        {trimmed
          ? `${trimmed.length.toLocaleString("en-US")} characters · ${segments} segment${segments === 1 ? "" : "s"}`
          : "No token yet"}
      </p>
    </div>
  );
}
