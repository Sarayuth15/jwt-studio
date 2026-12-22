import { Lock } from "lucide-react";
import { T } from "@/components/i18n/t";
import { cn } from "@/lib/utils";

export const PRIVACY_NOTICE =
  "JWT Studio processes tokens locally in your browser. Do not paste production credentials or sensitive tokens into untrusted environments.";

export function PrivacyNotice({ className }: { className?: string }) {
  return (
    <p
      data-testid="privacy-notice"
      className={cn("text-muted-foreground flex items-start gap-2 text-xs", className)}
    >
      <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>
        <T id={PRIVACY_NOTICE} />
      </span>
    </p>
  );
}
