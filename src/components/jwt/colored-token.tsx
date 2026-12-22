"use client";

import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

/** Renders a compact token with header/payload/signature colour coding. */
export function ColoredToken({ token, className }: { token: string; className?: string }) {
  const [header = "", payload = "", signature = ""] = token.split(".");
  return (
    <p
      data-testid="colored-token"
      className={cn(
        "bg-muted/40 token-break rounded-md border p-3 font-mono text-[13px] leading-relaxed",
        className,
      )}
    >
      <span className="text-jwt-header">{header}</span>
      <span className="text-muted-foreground">.</span>
      <span className="text-jwt-payload">{payload}</span>
      <span className="text-muted-foreground">.</span>
      <span className="text-jwt-signature">{signature}</span>
    </p>
  );
}

export function SegmentLegend() {
  const { t } = useI18n();
  return (
    <div className="text-muted-foreground flex flex-wrap gap-3 text-xs">
      {(
        [
          ["Header", "bg-jwt-header"],
          ["Payload", "bg-jwt-payload"],
          ["Signature", "bg-jwt-signature"],
        ] as const
      ).map(([label, color]) => (
        <span key={label} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-full", color)} aria-hidden />
          {t(label)}
        </span>
      ))}
    </div>
  );
}
