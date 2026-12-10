"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/hooks/use-copy";

export function CopyButton({
  value,
  label = "Copy",
  toastLabel,
  size = "sm",
  variant = "outline",
  iconOnly = false,
  disabled,
}: {
  value: string;
  label?: string;
  toastLabel?: string;
  size?: "sm" | "default" | "icon-sm";
  variant?: "outline" | "ghost" | "secondary" | "default";
  iconOnly?: boolean;
  disabled?: boolean;
}) {
  const copy = useCopy();
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant={variant}
      size={iconOnly ? "icon-sm" : size}
      disabled={disabled || !value}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      onClick={async () => {
        if (await copy(value, toastLabel ?? "Copied")) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }
      }}
    >
      {copied ? <Check /> : <Copy />}
      {iconOnly ? null : label}
    </Button>
  );
}
