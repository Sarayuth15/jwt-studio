"use client";

import { useRouter } from "next/navigation";
import { FileSearch, History, ListChecks, ShieldCheck, Unlock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useHistory } from "@/hooks/use-local-data";
import type { HistorySource } from "@/lib/storage/history";
import { useWorkspace } from "@/providers/workspace-provider";

type Target = "decoder" | "inspector" | "verify" | "claims";

const TARGETS: Record<Target, { label: string; href: string; icon: typeof Unlock }> = {
  decoder: { label: "Decode", href: "/decoder", icon: Unlock },
  inspector: { label: "Inspect", href: "/inspector", icon: FileSearch },
  verify: { label: "Verify", href: "/verify", icon: ShieldCheck },
  claims: { label: "Validate claims", href: "/claims", icon: ListChecks },
};

/** Navigate to another tool with the token kept in memory (never in the URL). */
export function OpenInButtons({ token, targets }: { token: string; targets: Target[] }) {
  const router = useRouter();
  const { setToken } = useWorkspace();
  return (
    <>
      {targets.map((t) => {
        const { label, href, icon: Icon } = TARGETS[t];
        return (
          <Button
            key={t}
            variant="outline"
            size="sm"
            onClick={() => {
              setToken(token);
              router.push(href);
            }}
          >
            <Icon />
            {label}
          </Button>
        );
      })}
    </>
  );
}

export function SaveToHistoryButton({ token, source }: { token: string; source: HistorySource }) {
  const history = useHistory();
  const router = useRouter();
  return (
    <Button
      variant="outline"
      size="sm"
      data-testid="save-to-history"
      onClick={() => {
        if (!history.enabled) {
          toast.info("Token history is off", {
            description: "History is disabled by default. Enable it on the History page first.",
            action: { label: "Open History", onClick: () => router.push("/history") },
          });
          return;
        }
        const result = history.add(token, source);
        if (result?.ok) toast.success("Token saved to local history");
        else toast.error("Only valid JWTs can be saved to history.");
      }}
    >
      <History />
      Save to history
    </Button>
  );
}
