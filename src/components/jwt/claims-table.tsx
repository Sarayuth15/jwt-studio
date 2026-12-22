"use client";

import { useI18n } from "@/hooks/use-i18n";
import type { ClaimResult } from "@/types/jwt";
import { ClaimStatusBadge } from "./status";

function display(value: unknown): string {
  if (value === undefined) return "—";
  return typeof value === "string" ? value : JSON.stringify(value);
}

export function ClaimsTable({ results }: { results: ClaimResult[] }) {
  const { t, tm } = useI18n();
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-sm" data-testid="claims-table">
        <caption className="sr-only">{t("Registered claim validation results")}</caption>
        <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">
              {t("Claim")}
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              {t("Status")}
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              {t("Value")}
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              {t("Explanation")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {results.map((r) => (
            <tr key={r.claim} data-claim={r.claim} data-status={r.status}>
              <td className="px-3 py-2 align-top">
                <code className="font-semibold">{r.claim}</code>
                <p className="text-muted-foreground text-xs">
                  {t(r.label)}
                  {r.required ? ` · ${t("required")}` : ""}
                </p>
              </td>
              <td className="px-3 py-2 align-top">
                <ClaimStatusBadge status={r.status} />
              </td>
              <td className="token-break max-w-56 px-3 py-2 align-top font-mono text-xs">
                {display(r.value)}
              </td>
              <td className="text-muted-foreground px-3 py-2 align-top text-xs">{tm(r.message)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
