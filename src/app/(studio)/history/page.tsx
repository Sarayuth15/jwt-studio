import type { Metadata } from "next";
import { History } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { HistoryView } from "@/features/history/history-view";

export const metadata: Metadata = {
  title: "Token History",
  description:
    "Optional and off by default. Saved tokens stay in this browser; secrets and keys are never saved.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={History}
        title="Token History"
        description="Optional and off by default. Saved tokens stay in this browser; secrets and keys are never saved."
      />
      <HistoryView />
    </>
  );
}
