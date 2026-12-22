"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/hooks/use-copy";

export function CopyButton({
  value,
  label: customLabel,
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
  const { t } = useI18n();
  const label = customLabel ?? t("Copy");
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
        if (await copy(value, toastLabel)) {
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
