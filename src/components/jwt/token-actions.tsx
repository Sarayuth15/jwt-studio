"use client";

import { useRouter } from "next/navigation";
import { FileSearch, History, ListChecks, ShieldCheck, Unlock } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import { Button } from "@/components/ui/button";
import { useHistory } from "@/hooks/use-local-data";
import type { MessageId } from "@/lib/i18n/km";
import type { HistorySource } from "@/lib/storage/history";
import { useWorkspace } from "@/providers/workspace-provider";

type Target = "decoder" | "inspector" | "verify" | "claims";

const TARGETS: Record<Target, { label: MessageId; href: string; icon: typeof Unlock }> = {
  decoder: { label: "Decode", href: "/decoder", icon: Unlock },
  inspector: { label: "Inspect", href: "/inspector", icon: FileSearch },
  verify: { label: "Verify", href: "/verify", icon: ShieldCheck },
  claims: { label: "Validate claims", href: "/claims", icon: ListChecks },
};

/** Navigate to another tool with the token kept in memory (never in the URL). */
export function OpenInButtons({ token, targets }: { token: string; targets: Target[] }) {
  const { t } = useI18n();
  const router = useRouter();
  const { setToken } = useWorkspace();
  return (
    <>
      {targets.map((target) => {
        const { label, href, icon: Icon } = TARGETS[target];
        return (
          <Button
            key={target}
            variant="outline"
            size="sm"
            onClick={() => {
              setToken(token);
              router.push(href);
            }}
          >
            <Icon />
            {t(label)}
          </Button>
        );
      })}
    </>
  );
}

export function SaveToHistoryButton({ token, source }: { token: string; source: HistorySource }) {
  const { t } = useI18n();
  const history = useHistory();
  const router = useRouter();
  return (
    <Button
      variant="outline"
      size="sm"
      data-testid="save-to-history"
      onClick={() => {
        if (!history.enabled) {
          toast.info(t("Token history is off"), {
            description: t("History is disabled by default. Enable it on the History page first."),
            action: { label: t("Open History"), onClick: () => router.push("/history") },
          });
          return;
        }
        const result = history.add(token, source);
        if (result?.ok) toast.success(t("Token saved to local history"));
        else toast.error(t("Only valid JWTs can be saved to history."));
      }}
    >
      <History />
      {t("Save to history")}
    </Button>
  );
}
