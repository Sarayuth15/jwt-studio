import type { LucideIcon } from "lucide-react";
import { LocaleReady } from "@/components/i18n/locale-sync";
import { T } from "@/components/i18n/t";
import type { MessageId } from "@/lib/i18n/km";

export function PageHeader({
  icon: Icon,
  title,
  description,
  actions,
}: {
  icon?: LucideIcon;
  title: MessageId;
  description: MessageId;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <LocaleReady />
      <div className="flex items-start gap-3">
        {Icon ? (
          <span className="bg-card text-primary mt-0.5 hidden size-9 shrink-0 items-center justify-center rounded-lg border sm:flex">
            <Icon className="size-5" aria-hidden />
          </span>
        ) : null}
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            <T id={title} />
          </h1>
          <p className="text-muted-foreground max-w-3xl text-sm">
            <T id={description} />
          </p>
        </div>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
