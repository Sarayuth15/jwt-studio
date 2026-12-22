"use client";

import {
  CircleAlert,
  CircleCheck,
  CircleDashed,
  CircleMinus,
  CircleX,
  Info,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { Badge } from "@/components/ui/badge";
import type { MessageId } from "@/lib/i18n/km";
import { cn } from "@/lib/utils";
import type { CheckStatus, ClaimStatus, StructureCheck } from "@/types/jwt";

type Variant = "success" | "warning" | "destructive" | "info" | "secondary" | "outline";

const CLAIM_STATUS: Record<ClaimStatus, { label: MessageId; variant: Variant; icon: LucideIcon }> =
  {
    valid: { label: "Valid", variant: "success", icon: CircleCheck },
    invalid: { label: "Invalid", variant: "destructive", icon: CircleX },
    missing: { label: "Missing", variant: "secondary", icon: CircleMinus },
    "not-checked": { label: "Not checked", variant: "info", icon: CircleDashed },
    warning: { label: "Warning", variant: "warning", icon: CircleAlert },
  };

const CHECK_STATUS: Record<CheckStatus, { label: MessageId; variant: Variant; icon: LucideIcon }> =
  {
    pass: { label: "Pass", variant: "success", icon: CircleCheck },
    warn: { label: "Warning", variant: "warning", icon: CircleAlert },
    fail: { label: "Fail", variant: "destructive", icon: CircleX },
    info: { label: "Info", variant: "info", icon: Info },
  };

export function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  const { t } = useI18n();
  const s = CLAIM_STATUS[status];
  const Icon = s.icon;
  return (
    <Badge variant={s.variant} data-status={status}>
      <Icon aria-hidden />
      {t(s.label)}
    </Badge>
  );
}

export function CheckStatusBadge({ status }: { status: CheckStatus }) {
  const { t } = useI18n();
  const s = CHECK_STATUS[status];
  const Icon = s.icon;
  return (
    <Badge variant={s.variant}>
      <Icon aria-hidden />
      {t(s.label)}
    </Badge>
  );
}

export function StructureCheckList({
  checks,
  className,
}: {
  checks: StructureCheck[];
  className?: string;
}) {
  const { tm } = useI18n();
  return (
    <ul className={cn("divide-y rounded-md border", className)} data-testid="structure-checks">
      {checks.map((check) => (
        <li
          key={check.id}
          className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3"
        >
          <div className="w-24 shrink-0">
            <CheckStatusBadge status={check.status} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium">{tm(check.label)}</p>
            <p className="text-muted-foreground token-break text-xs">{tm(check.detail)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Small "step" heading used to separate structure / claims / signature checks. */
export function StepHeading({
  step,
  title,
  description,
}: {
  step: number;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="bg-primary/10 text-primary flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
        {step}
      </span>
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {description ? <p className="text-muted-foreground text-sm">{description}</p> : null}
      </div>
    </div>
  );
}
