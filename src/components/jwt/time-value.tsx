"use client";

import { useI18n } from "@/hooks/use-i18n";
import { formatUtc } from "@/lib/jwt/time";

/** Unix / UTC / local rendering of a NumericDate. Local time is client-only. */
export function TimeValue({ seconds, nowMs }: { seconds: number; nowMs: number | null }) {
  const { t, tData, formatLocal, formatRelative } = useI18n();
  return (
    <dl className="grid grid-cols-[4.5rem_1fr] gap-x-2 gap-y-0.5 text-xs">
      <dt className="text-muted-foreground">Unix</dt>
      <dd className="font-mono">{seconds}</dd>
      <dt className="text-muted-foreground">UTC</dt>
      <dd className="font-mono">{tData(formatUtc(seconds))}</dd>
      <dt className="text-muted-foreground">{t("Local")}</dt>
      <dd className="font-mono">{nowMs === null ? "…" : formatLocal(seconds)}</dd>
      <dt className="text-muted-foreground">{t("Relative")}</dt>
      <dd className="font-mono">
        {nowMs === null ? "…" : formatRelative(seconds, Math.floor(nowMs / 1000))}
      </dd>
    </dl>
  );
}
