"use client";

import { ArrowLeftRight, CircleX, GitCompareArrows, ShieldQuestion } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/jwt/empty-state";
import { TokenInput } from "@/components/jwt/token-input";
import { duration } from "@/lib/i18n/message";
import { compareTokens, type JwtComparison } from "@/lib/jwt/compare";
import { formatUtc } from "@/lib/jwt/time";
import type { MessageId } from "@/lib/i18n/km";
import { cn } from "@/lib/utils";
import type { DiffEntry, DiffStatus } from "@/types/jwt";

const STATUS_STYLE: Record<
  DiffStatus,
  { label: MessageId; row: string; badge: "success" | "destructive" | "warning" | "secondary" }
> = {
  added: { label: "Added", row: "bg-success/5", badge: "success" },
  removed: { label: "Removed", row: "bg-destructive/5", badge: "destructive" },
  changed: { label: "Changed", row: "bg-warning/10", badge: "warning" },
  unchanged: { label: "Same", row: "", badge: "secondary" },
};

const show = (v: unknown) =>
  v === undefined ? "—" : typeof v === "string" ? v : JSON.stringify(v);

export function CompareView() {
  const { t, tm } = useI18n();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [hideUnchanged, setHideUnchanged] = useState(false);
  const result = a.trim() && b.trim() ? compareTokens(a, b) : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <Card>
          <CardContent>
            <TokenInput
              value={a}
              onChange={setA}
              label={t("Token A")}
              testId="token-a"
              rows={5}
              invalid={result?.ok === false && !!result.errors.a}
            />
          </CardContent>
        </Card>
        <div className="flex justify-center lg:pt-16">
          <Button
            variant="outline"
            size="icon"
            aria-label={t("Swap tokens A and B")}
            onClick={() => {
              setA(b);
              setB(a);
            }}
          >
            <ArrowLeftRight />
          </Button>
        </div>
        <Card>
          <CardContent>
            <TokenInput
              value={b}
              onChange={setB}
              label={t("Token B")}
              testId="token-b"
              rows={5}
              invalid={result?.ok === false && !!result.errors.b}
            />
          </CardContent>
        </Card>
      </div>

      <Alert variant="info">
        <ShieldQuestion />
        <AlertTitle>{t("Comparison is about decoded content only")}</AlertTitle>
        <AlertDescription>
          {t(
            "Matching headers or payloads do not mean two tokens are equally trustworthy, and they do not make the signatures equivalent. Verify each token separately.",
          )}
        </AlertDescription>
      </Alert>

      {!result ? (
        <EmptyState
          icon={GitCompareArrows}
          title={t("Paste two tokens to compare")}
          description={t(
            "Added, removed and changed claims are highlighted, along with algorithm, expiration and signature differences.",
          )}
        />
      ) : !result.ok ? (
        <Alert variant="destructive" role="alert" data-testid="compare-error">
          <CircleX />
          <AlertTitle>{t("Cannot compare")}</AlertTitle>
          <AlertDescription>
            {result.errors.a ? <p>{`${t("Token A")}: ${tm(result.errors.a)}`}</p> : null}
            {result.errors.b ? <p>{`${t("Token B")}: ${tm(result.errors.b)}`}</p> : null}
          </AlertDescription>
        </Alert>
      ) : (
        <ComparisonResult
          comparison={result.comparison}
          hideUnchanged={hideUnchanged}
          onToggle={() => setHideUnchanged((v) => !v)}
        />
      )}
    </div>
  );
}

function ComparisonResult({
  comparison: c,
  hideUnchanged,
  onToggle,
}: {
  comparison: JwtComparison;
  hideUnchanged: boolean;
  onToggle: () => void;
}) {
  const { t, tm } = useI18n();
  return (
    <div className="flex flex-col gap-6" data-testid="compare-result">
      <div className="flex flex-wrap items-center gap-2" data-testid="compare-summary">
        {c.identicalTokens ? <Badge variant="info">{t("Tokens are byte-identical")}</Badge> : null}
        <Badge variant="success">{t("{count} added", { count: c.summary.added })}</Badge>
        <Badge variant="destructive">{t("{count} removed", { count: c.summary.removed })}</Badge>
        <Badge variant="warning">{t("{count} changed", { count: c.summary.changed })}</Badge>
        <Badge variant="secondary">{t("{count} unchanged", { count: c.summary.unchanged })}</Badge>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={onToggle}
          aria-pressed={hideUnchanged}
        >
          {hideUnchanged ? t("Show unchanged") : t("Hide unchanged")}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t("Algorithm")}</CardTitle>
          </CardHeader>
          <CardContent
            className="flex items-center gap-2 font-mono text-sm"
            data-testid="compare-alg"
          >
            <span>{c.algorithm.a ?? "—"}</span>
            <span className="text-muted-foreground">→</span>
            <span>{c.algorithm.b ?? "—"}</span>
            <Badge variant={c.algorithm.same ? "secondary" : "warning"} className="ml-auto">
              {c.algorithm.same ? t("Same") : t("Different")}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t("Expiration")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-xs" data-testid="compare-exp">
            <p>
              A:{" "}
              <span className="font-mono">
                {c.expiration.a !== null ? formatUtc(c.expiration.a) : t("no exp")}
              </span>
            </p>
            <p>
              B:{" "}
              <span className="font-mono">
                {c.expiration.b !== null ? formatUtc(c.expiration.b) : t("no exp")}
              </span>
            </p>
            {c.expiration.deltaSec !== null && c.expiration.deltaSec !== 0 ? (
              <p className="text-muted-foreground">
                {t(
                  c.expiration.deltaSec > 0
                    ? "B expires {duration} later than A."
                    : "B expires {duration} earlier than A.",
                  { duration: duration(c.expiration.deltaSec) },
                )}
              </p>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t("Signature section")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-xs" data-testid="compare-signature">
            <Badge variant={c.signature.identical ? "secondary" : "warning"}>
              {c.signature.identical ? t("Identical bytes") : t("Different")}
            </Badge>
            <p className="text-muted-foreground">
              {t("{a} bytes vs {b} bytes", { a: c.signature.aBytes, b: c.signature.bBytes })}
            </p>
          </CardContent>
        </Card>
      </div>

      <Alert variant="warning">
        <ShieldQuestion />
        <AlertDescription data-testid="signature-note">{tm(c.signature.note)}</AlertDescription>
      </Alert>

      <DiffTable
        title={t("Header")}
        entries={c.header}
        hideUnchanged={hideUnchanged}
        testId="diff-header"
      />
      <DiffTable
        title={t("Payload claims")}
        entries={c.payload}
        hideUnchanged={hideUnchanged}
        testId="diff-payload"
      />
    </div>
  );
}

function DiffTable({
  title,
  entries,
  hideUnchanged,
  testId,
}: {
  title: string;
  entries: DiffEntry[];
  hideUnchanged: boolean;
  testId: string;
}) {
  const { t } = useI18n();
  const visible = hideUnchanged ? entries.filter((e) => e.status !== "unchanged") : entries;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {t("{count} keys compared (key order is ignored)", { count: entries.length })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {visible.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("No differences.")}</p>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm" data-testid={testId}>
              <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t("Key")}
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t("Change")}
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t("Token A")}
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t("Token B")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visible.map((e) => (
                  <tr
                    key={e.key}
                    className={cn(STATUS_STYLE[e.status].row)}
                    data-key={e.key}
                    data-status={e.status}
                  >
                    <td className="px-3 py-2 align-top font-mono text-xs font-semibold">{e.key}</td>
                    <td className="px-3 py-2 align-top">
                      <Badge variant={STATUS_STYLE[e.status].badge}>
                        {t(STATUS_STYLE[e.status].label)}
                      </Badge>
                    </td>
                    <td
                      className={cn(
                        "token-break max-w-64 px-3 py-2 align-top font-mono text-xs",
                        e.status === "removed" || e.status === "changed" ? "text-destructive" : "",
                      )}
                    >
                      {show(e.a)}
                    </td>
                    <td
                      className={cn(
                        "token-break max-w-64 px-3 py-2 align-top font-mono text-xs",
                        e.status === "added" || e.status === "changed" ? "text-success" : "",
                      )}
                    >
                      {show(e.b)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
