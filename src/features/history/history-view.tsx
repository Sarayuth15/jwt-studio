"use client";

import { useRouter } from "next/navigation";
import { History, Power, ShieldAlert, Trash2, Unlock } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/dialog";
import { CopyButton } from "@/components/jwt/copy-button";
import { EmptyState } from "@/components/jwt/empty-state";
import { useHistory } from "@/hooks/use-local-data";
import { useNow } from "@/hooks/use-now";
import { MAX_HISTORY_ENTRIES } from "@/lib/storage/history";
import { formatUtc } from "@/lib/jwt/time";
import { useWorkspace } from "@/providers/workspace-provider";

export function HistoryView() {
  const { t, tData } = useI18n();
  const history = useHistory();
  const now = useNow();
  const router = useRouter();
  const { setToken } = useWorkspace();

  if (!history.ready) {
    return <p className="text-muted-foreground text-sm">{t("Loading history settings…")}</p>;
  }

  if (!history.enabled) {
    return (
      <div className="flex flex-col gap-6" data-testid="history-disabled">
        <EmptyState
          icon={History}
          title={t("Token history is disabled")}
          description={t(
            "History is off by default. When enabled, JWTs you explicitly save are stored in this browser's localStorage so you can reopen them later. Secrets and private keys are never saved.",
          )}
        >
          <ConsentDialog
            onConfirm={() => {
              history.enable();
              toast.success(t("Token history enabled"));
            }}
          />
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" data-testid="history-enabled">
      <Alert variant="warning">
        <ShieldAlert />
        <AlertTitle>{t("History is ON – saved tokens live in this browser")}</AlertTitle>
        <AlertDescription>
          {t(
            "Tokens are stored unencrypted in localStorage on this device (max {max}). Anyone with access to this browser profile can read them. Secrets and keys are never stored.",
            { max: MAX_HISTORY_ENTRIES },
          )}
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>{t("Saved tokens")}</CardTitle>
          <CardDescription>
            {t("{count} saved · use “Save to history” in the Decoder or Generator", {
              count: history.entries.length,
            })}
          </CardDescription>
          <CardAction className="flex flex-wrap gap-2">
            <ConfirmButton
              testId="clear-history"
              label={t("Clear all")}
              icon={<Trash2 />}
              title={t("Delete all saved tokens?")}
              description={t(
                "This removes every saved token from this browser. History stays enabled.",
              )}
              confirmLabel={t("Delete all")}
              disabled={history.entries.length === 0}
              onConfirm={() => {
                history.clear();
                toast.success(t("History cleared"));
              }}
            />
            <ConfirmButton
              testId="disable-history"
              label={t("Disable history")}
              icon={<Power />}
              title={t("Disable token history?")}
              description={t(
                "History will be turned off and all saved tokens will be deleted from this browser.",
              )}
              confirmLabel={t("Disable and delete")}
              onConfirm={() => {
                history.disable();
                toast.success(t("History disabled and deleted"));
              }}
            />
          </CardAction>
        </CardHeader>
        <CardContent>
          {history.entries.length === 0 ? (
            <EmptyState
              icon={History}
              title={t("No saved tokens yet")}
              description={t("Decode or generate a token and press “Save to history”.")}
              className="py-8"
            />
          ) : (
            <ul className="divide-y rounded-md border" data-testid="history-list">
              {history.entries.map((entry) => {
                const expired = entry.exp !== null && now !== null && entry.exp * 1000 <= now;
                return (
                  <li
                    key={entry.id}
                    className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                    data-testid="history-entry"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="font-mono">
                          {entry.alg ?? "?"}
                        </Badge>
                        <span className="truncate text-sm font-medium">
                          {entry.sub ?? t("(no sub)")}
                        </span>
                        {entry.exp === null ? (
                          <Badge variant="secondary">{t("no exp")}</Badge>
                        ) : now === null ? null : expired ? (
                          <Badge variant="destructive">{t("expired")}</Badge>
                        ) : (
                          <Badge variant="success">{t("active")}</Badge>
                        )}
                        <Badge variant="secondary">{tData(entry.source)}</Badge>
                      </div>
                      <p
                        className="text-muted-foreground truncate font-mono text-xs"
                        title={t("Token preview")}
                      >
                        {entry.token.slice(0, 48)}…
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {t("Saved {time}", { time: formatUtc(Math.floor(entry.savedAt / 1000)) })}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setToken(entry.token);
                          router.push("/decoder");
                        }}
                      >
                        <Unlock />
                        {t("Open")}
                      </Button>
                      <CopyButton
                        value={entry.token}
                        label={t("Copy token")}
                        toastLabel={t("Token copied")}
                        iconOnly
                      />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("Delete this saved token")}
                        data-testid="delete-entry"
                        onClick={() => {
                          history.remove(entry.id);
                          toast.success(t("Token deleted from history"));
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ConsentDialog({ onConfirm }: { onConfirm: () => void }) {
  const { t } = useI18n();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button data-testid="enable-history">
          <History />
          {t("Enable history…")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("Store JWTs in this browser?")}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="text-muted-foreground space-y-2 text-sm">
              <p>
                {t(
                  "JWTs often contain personal data and, while valid, act as credentials: anyone holding an unexpired access token may be able to use it.",
                )}
              </p>
              <ul className="list-disc space-y-1 pl-4">
                <li>
                  {t(
                    "Only tokens you explicitly save are stored, unencrypted, in localStorage on this device.",
                  )}
                </li>
                <li>{t("HMAC secrets, private keys and public keys are never saved.")}</li>
                <li>{t("You can delete one token, clear all, or disable history at any time.")}</li>
              </ul>
              <p className="text-foreground font-medium">{t("Do not save production tokens.")}</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
          <AlertDialogAction data-testid="confirm-enable-history" onClick={onConfirm}>
            {t("I understand, enable history")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function ConfirmButton({
  label,
  icon,
  title,
  description,
  confirmLabel,
  onConfirm,
  disabled,
  testId,
}: {
  label: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
  testId: string;
}) {
  const { t } = useI18n();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled} data-testid={testId}>
          {icon}
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            data-testid={`${testId}-confirm`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
