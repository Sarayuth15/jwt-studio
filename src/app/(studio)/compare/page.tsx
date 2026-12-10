import type { Metadata } from "next";
import { GitCompareArrows } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { CompareView } from "@/features/compare/compare-view";

export const metadata: Metadata = {
  title: "JWT Compare",
  description:
    "Paste two tokens to see added, removed and changed claims, plus algorithm, expiration and signature differences.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={GitCompareArrows}
        title="JWT Compare"
        description="Paste two tokens to see added, removed and changed claims, plus algorithm, expiration and signature differences."
      />
      <CompareView />
    </>
  );
}
